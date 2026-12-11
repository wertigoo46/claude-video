-- Phase 4: workout planner and tracking.
-- 1. Sessions remember their exercise order (so exercises added mid-workout survive a restart).
-- 2. Sets may only use exercises the user can see (built-in or their own).
-- 3. Functions that save, copy and run plans in one transaction each.
-- 4. The built-in exercise library and plan templates.

-- ---------------------------------------------------------------------------
-- 1. Session exercise order
-- ---------------------------------------------------------------------------
alter table public.workout_sessions
  add column exercise_ids uuid[] not null default '{}',
  add constraint workout_sessions_exercise_count check (cardinality(exercise_ids) <= 40);

-- ---------------------------------------------------------------------------
-- 2. Sets: owner of the session AND an exercise visible to that user
-- ---------------------------------------------------------------------------
create or replace function public.workout_sets_check_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.workout_sessions s where s.id = new.session_id and s.user_id = new.user_id
  ) then
    raise exception 'workout set user does not own the session' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.exercises e where e.id = new.exercise_id and (e.owner_id is null or e.owner_id = new.user_id)
  ) then
    raise exception 'unknown exercise' using errcode = '42501';
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Functions (SECURITY INVOKER: Row Level Security applies as usual)
-- ---------------------------------------------------------------------------

-- Creates (p_plan_id null) or replaces one of the user's plans, with its exercises in order.
-- p_items: [{ "exercise_id", "target_sets", "rep_min", "rep_max", "rest_seconds", "target_weight_kg", "notes" }]
create or replace function public.save_workout_plan(
  p_plan_id     uuid,
  p_name        text,
  p_description text,
  p_split_type  public.split_type,
  p_items       jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  v_id uuid;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'a plan needs 1 to 30 exercises' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) i
    where not exists (
      select 1 from public.exercises e
      where e.id = (i ->> 'exercise_id')::uuid and (e.owner_id is null or e.owner_id = uid)
    )
  ) then
    raise exception 'unknown exercise' using errcode = '22023';
  end if;

  if p_plan_id is null then
    insert into public.workout_plans (user_id, name, description, split_type, source)
    values (uid, trim(p_name), nullif(trim(p_description), ''), coalesce(p_split_type, 'custom'), 'user')
    returning id into v_id;
  else
    update public.workout_plans
    set name = trim(p_name), description = nullif(trim(p_description), ''), split_type = coalesce(p_split_type, 'custom')
    where id = p_plan_id and user_id = uid
    returning id into v_id;
    if v_id is null then
      raise exception 'plan not found' using errcode = '42501';
    end if;
    delete from public.workout_plan_exercises where plan_id = v_id;
  end if;

  insert into public.workout_plan_exercises
    (plan_id, exercise_id, position, target_sets, rep_min, rep_max, rest_seconds, target_weight_kg, notes)
  select
    v_id,
    (i ->> 'exercise_id')::uuid,
    (ord - 1)::smallint,
    coalesce((i ->> 'target_sets')::smallint, 3),
    coalesce((i ->> 'rep_min')::smallint, 8),
    coalesce((i ->> 'rep_max')::smallint, 12),
    coalesce((i ->> 'rest_seconds')::smallint, 90),
    (i ->> 'target_weight_kg')::numeric,
    nullif(trim(i ->> 'notes'), '')
  from jsonb_array_elements(p_items) with ordinality as t(i, ord);

  return v_id;
end;
$$;

-- Copies a template (or one of the user's own plans) into the user's plans.
create or replace function public.copy_workout_plan(p_source_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  src public.workout_plans;
  v_id uuid;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  select * into src from public.workout_plans where id = p_source_id and (user_id is null or user_id = uid);
  if not found then
    raise exception 'plan not found' using errcode = '42501';
  end if;

  insert into public.workout_plans (user_id, name, description, split_type, source)
  values (
    uid,
    case when src.user_id is null then src.name else left(src.name, 73) || ' (copy)' end,
    src.description,
    src.split_type,
    'user'
  )
  returning id into v_id;

  insert into public.workout_plan_exercises
    (plan_id, exercise_id, position, target_sets, rep_min, rep_max, rest_seconds, target_weight_kg, notes)
  select v_id, exercise_id, position, target_sets, rep_min, rep_max, rest_seconds, target_weight_kg, notes
  from public.workout_plan_exercises where plan_id = p_source_id;

  return v_id;
end;
$$;

-- Starts a workout, empty or from a plan (the user's own or a template). Only one may be in
-- progress at a time (unique index), so a second start fails with unique_violation.
create or replace function public.start_workout_session(p_plan_id uuid, p_name text default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  v_name text;
  v_ids uuid[] := '{}';
  v_id uuid;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if p_plan_id is not null then
    select name into v_name from public.workout_plans where id = p_plan_id and (user_id is null or user_id = uid);
    if not found then
      raise exception 'plan not found' using errcode = '42501';
    end if;
    select coalesce(array_agg(exercise_id order by position), '{}') into v_ids
    from public.workout_plan_exercises where plan_id = p_plan_id;
  end if;

  insert into public.workout_sessions (user_id, plan_id, name, exercise_ids)
  values (uid, p_plan_id, coalesce(nullif(trim(p_name), ''), v_name, 'Workout'), v_ids)
  returning id into v_id;
  return v_id;
end;
$$;

-- Finishes the user's workout. Uses the server clock, so a phone with a wrong clock can't
-- produce a finish time before the start.
create or replace function public.finish_workout_session(p_session_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  update public.workout_sessions
  set status = 'completed', completed_at = greatest(now(), started_at)
  where id = p_session_id and user_id = uid and status = 'in_progress';
  if not found then
    raise exception 'workout not found or already finished' using errcode = '22023';
  end if;
end;
$$;

revoke execute on function public.save_workout_plan from public, anon;
revoke execute on function public.copy_workout_plan from public, anon;
revoke execute on function public.start_workout_session from public, anon;
revoke execute on function public.finish_workout_session from public, anon;
grant execute on function public.save_workout_plan to authenticated;
grant execute on function public.copy_workout_plan to authenticated;
grant execute on function public.start_workout_session to authenticated;
grant execute on function public.finish_workout_session to authenticated;

-- ---------------------------------------------------------------------------
-- 4a. Built-in exercise library (owner_id null: visible to everyone signed in, editable by no one)
-- ---------------------------------------------------------------------------
insert into public.exercises (name, primary_muscle, secondary_muscles, equipment, is_unilateral, instructions, tips) values
-- Chest
('Barbell Bench Press', 'chest', '{triceps,shoulders}', 'barbell', false,
  '{"Lie on the bench with your eyes under the bar and feet flat on the floor.","Grip the bar slightly wider than shoulder width and lower it to your mid chest.","Press the bar back up until your arms are straight, keeping your shoulder blades pulled together."}',
  '{"Use a spotter or safety bars when you train close to failure."}'),
('Dumbbell Bench Press', 'chest', '{triceps,shoulders}', 'dumbbell', false,
  '{"Lie on a flat bench holding a dumbbell over each shoulder.","Lower the dumbbells to the sides of your chest with elbows at about 45 degrees.","Press them back up until your arms are straight."}',
  '{"Dumbbells allow a deeper stretch than a barbell; control the bottom of each rep."}'),
('Incline Dumbbell Press', 'chest', '{shoulders,triceps}', 'dumbbell', false,
  '{"Set the bench to about 30 degrees and hold the dumbbells at shoulder height.","Press the dumbbells up and slightly together over your upper chest.","Lower them slowly back to the start."}',
  '{"A low incline works the upper chest without turning it into a shoulder press."}'),
('Push-up', 'chest', '{triceps,shoulders,core}', 'bodyweight', false,
  '{"Start in a high plank with hands slightly wider than your shoulders.","Lower your chest towards the floor, keeping your body in a straight line.","Push back up until your arms are straight."}',
  '{"Too hard? Put your hands on a bench. Too easy? Put your feet on one."}'),
('Cable Fly', 'chest', '{shoulders}', 'cable', false,
  '{"Set both pulleys at chest height and take a handle in each hand.","With a slight bend in the elbows, bring your hands together in front of your chest.","Return slowly until you feel a stretch across your chest."}',
  '{"Keep the elbow angle fixed; the movement comes from the shoulders."}'),
('Chest Press Machine', 'chest', '{triceps,shoulders}', 'machine', false,
  '{"Adjust the seat so the handles line up with your mid chest.","Press the handles forward until your arms are straight.","Return under control without letting the weights touch."}',
  '{"A good choice for beginners or for safe sets close to failure."}'),
-- Back
('Deadlift', 'back', '{glutes,hamstrings,forearms}', 'barbell', false,
  '{"Stand with the bar over your mid foot and grip it just outside your knees.","Brace your core, flatten your back and push the floor away to stand up.","Lower the bar by pushing your hips back, keeping it close to your legs."}',
  '{"Keep your back neutral throughout; stop the set if it starts to round."}'),
('Barbell Row', 'back', '{biceps,forearms}', 'barbell', false,
  '{"Hinge forward to about 45 degrees with a flat back, holding the bar with straight arms.","Pull the bar to your lower ribs, driving your elbows back.","Lower it under control."}',
  '{"If you have to swing your body to move the bar, the weight is too heavy."}'),
('Pull-up', 'back', '{biceps}', 'bodyweight', false,
  '{"Hang from the bar with hands slightly wider than your shoulders.","Pull yourself up until your chin is above the bar.","Lower yourself all the way down under control."}',
  '{"Use a band or the assisted machine until you can do several full reps."}'),
('Lat Pulldown', 'back', '{biceps}', 'cable', false,
  '{"Sit with your thighs under the pads and grip the bar wider than your shoulders.","Pull the bar to your upper chest, leading with your elbows.","Let the bar rise slowly until your arms are straight."}',
  '{"Lean back only slightly; think about pulling your elbows to your hips."}'),
('Seated Cable Row', 'back', '{biceps}', 'cable', false,
  '{"Sit tall with your feet on the platform and a slight bend in your knees.","Pull the handle to your stomach while squeezing your shoulder blades together.","Return slowly until your arms are straight."}',
  '{"Keep your torso still; the arms and back do the work."}'),
('One-Arm Dumbbell Row', 'back', '{biceps}', 'dumbbell', true,
  '{"Put one knee and hand on a bench, with the dumbbell in the other hand.","Pull the dumbbell towards your hip, keeping your back flat.","Lower it until your arm is straight, then switch sides after the set."}',
  '{"Log the weight of one dumbbell and the reps for one side."}'),
('Inverted Row', 'back', '{biceps}', 'bodyweight', false,
  '{"Lie under a bar or sturdy table edge and grip it with straight arms.","Keep your body straight and pull your chest up to the bar.","Lower yourself under control."}',
  '{"The more upright your body, the easier the exercise."}'),
-- Shoulders
('Overhead Press', 'shoulders', '{triceps}', 'barbell', false,
  '{"Stand with the bar on your upper chest and hands just outside your shoulders.","Brace your core and press the bar straight up overhead.","Lower it back to your upper chest."}',
  '{"Squeeze your glutes so your lower back does not arch."}'),
('Dumbbell Shoulder Press', 'shoulders', '{triceps}', 'dumbbell', false,
  '{"Sit or stand holding the dumbbells at shoulder height, palms forward.","Press them overhead until your arms are straight.","Lower them back to shoulder height."}',
  '{"A seat with back support keeps your torso still."}'),
('Lateral Raise', 'shoulders', '{}', 'dumbbell', false,
  '{"Stand holding light dumbbells at your sides.","Raise your arms out to the sides to shoulder height with a slight bend in the elbows.","Lower them slowly."}',
  '{"Light weights and strict form work better than heavy swinging."}'),
('Face Pull', 'shoulders', '{back}', 'cable', false,
  '{"Set a rope on a cable at face height.","Pull the rope towards your face, spreading the ends and turning your hands back.","Return slowly."}',
  '{"Good for shoulder health; keep the weight moderate and the reps high."}'),
('Rear Delt Fly', 'shoulders', '{back}', 'dumbbell', false,
  '{"Hinge forward with a flat back, holding light dumbbells under your chest.","Raise your arms out to the sides, squeezing your shoulder blades.","Lower them under control."}',
  '{"Lead with your elbows and keep your neck relaxed."}'),
-- Arms
('Barbell Curl', 'biceps', '{forearms}', 'barbell', false,
  '{"Stand holding the bar with an underhand grip at shoulder width.","Curl the bar up while keeping your elbows by your sides.","Lower it all the way down."}',
  '{"Do not swing your hips to move the bar."}'),
('Dumbbell Curl', 'biceps', '{forearms}', 'dumbbell', false,
  '{"Stand holding dumbbells at your sides, palms forward.","Curl the dumbbells up while keeping your elbows still.","Lower them slowly."}',
  '{"Curl both arms together or alternate; log the weight of one dumbbell."}'),
('Hammer Curl', 'biceps', '{forearms}', 'dumbbell', false,
  '{"Stand holding dumbbells at your sides with palms facing each other.","Curl them up without turning your wrists.","Lower them slowly."}',
  '{"Works the forearms and the outer part of the upper arm."}'),
('Triceps Pushdown', 'triceps', '{}', 'cable', false,
  '{"Stand at a high cable with a bar or rope, elbows by your sides.","Push down until your arms are straight.","Let the handle rise until your forearms are just above parallel to the floor."}',
  '{"Only your forearms should move."}'),
('Overhead Triceps Extension', 'triceps', '{}', 'dumbbell', false,
  '{"Hold one dumbbell with both hands above your head.","Lower it behind your head by bending your elbows.","Straighten your arms to lift it back up."}',
  '{"Keep your elbows pointing forward, not out to the sides."}'),
('Dips', 'triceps', '{chest,shoulders}', 'bodyweight', false,
  '{"Support yourself on parallel bars with straight arms.","Lower your body until your upper arms are about parallel to the floor.","Push back up until your arms are straight."}',
  '{"Stay more upright for triceps; lean forward for more chest."}'),
-- Legs
('Back Squat', 'quads', '{glutes,hamstrings,core}', 'barbell', false,
  '{"Rest the bar on your upper back and stand with feet about shoulder width apart.","Brace your core and sit down between your heels until your thighs are at least parallel.","Drive back up through your whole foot."}',
  '{"Let your knees travel forward over your toes; keep your heels down."}'),
('Goblet Squat', 'quads', '{glutes,core}', 'dumbbell', false,
  '{"Hold one dumbbell vertically against your chest.","Squat down between your knees, keeping your chest up.","Stand back up through your whole foot."}',
  '{"A great way to learn the squat before using a barbell."}'),
('Bodyweight Squat', 'quads', '{glutes}', 'bodyweight', false,
  '{"Stand with feet about shoulder width apart and arms in front of you.","Sit down as deep as you comfortably can while keeping your heels down.","Stand back up."}',
  '{"Slow the lowering down to three seconds to make it harder."}'),
('Leg Press', 'quads', '{glutes}', 'machine', false,
  '{"Sit in the machine with your feet shoulder width apart on the platform.","Lower the platform until your knees are bent to about 90 degrees.","Push it back up without locking your knees."}',
  '{"Keep your lower back against the seat during the whole rep."}'),
('Leg Extension', 'quads', '{}', 'machine', false,
  '{"Sit with the pad on the front of your ankles and knees in line with the pivot.","Straighten your legs to lift the pad.","Lower it under control."}',
  '{"Pause for a second at the top of each rep."}'),
('Walking Lunge', 'quads', '{glutes,hamstrings}', 'dumbbell', true,
  '{"Stand holding dumbbells at your sides.","Step forward and lower your back knee towards the floor.","Push through your front foot and step into the next lunge."}',
  '{"Count the reps for one leg."}'),
('Reverse Lunge', 'quads', '{glutes,hamstrings}', 'bodyweight', true,
  '{"Stand tall with your hands on your hips.","Step one foot back and lower your back knee towards the floor.","Push through your front foot to return to standing."}',
  '{"Easier on the knees than a forward lunge. Count the reps for one leg."}'),
('Bulgarian Split Squat', 'quads', '{glutes}', 'dumbbell', true,
  '{"Stand in front of a bench and rest the top of your back foot on it.","Lower your back knee towards the floor while holding the dumbbells.","Push through your front foot to stand up."}',
  '{"Count the reps for one leg; start with bodyweight to find your balance."}'),
('Romanian Deadlift', 'hamstrings', '{glutes,back}', 'barbell', false,
  '{"Stand holding the bar at your thighs with a slight bend in your knees.","Push your hips back and lower the bar along your legs until you feel a stretch.","Drive your hips forward to stand up."}',
  '{"Your back stays flat; the movement comes from the hips."}'),
('Dumbbell Romanian Deadlift', 'hamstrings', '{glutes}', 'dumbbell', false,
  '{"Stand holding dumbbells in front of your thighs.","Push your hips back and lower the dumbbells along your legs.","Stand up by driving your hips forward."}',
  '{"Keep the dumbbells close to your legs."}'),
('Leg Curl', 'hamstrings', '{}', 'machine', false,
  '{"Set up the machine so the pad sits just above your heels.","Curl the pad towards your glutes.","Return slowly until your legs are almost straight."}',
  '{"Do not lift your hips off the seat or bench."}'),
('Hip Thrust', 'glutes', '{hamstrings}', 'barbell', false,
  '{"Sit with your upper back against a bench and the bar over your hips.","Drive through your heels to lift your hips until your body is straight from shoulders to knees.","Lower your hips under control."}',
  '{"Use a pad on the bar and pause briefly at the top."}'),
('Glute Bridge', 'glutes', '{hamstrings}', 'bodyweight', false,
  '{"Lie on your back with knees bent and feet flat on the floor.","Push through your heels to lift your hips.","Lower them slowly."}',
  '{"Squeeze your glutes at the top for a second."}'),
('Kettlebell Swing', 'glutes', '{hamstrings,back,core}', 'kettlebell', false,
  '{"Stand with the kettlebell slightly in front of you and hinge to grip it.","Hike it back between your legs, then snap your hips forward to swing it to chest height.","Let it swing back and repeat."}',
  '{"The power comes from your hips, not your arms."}'),
('Standing Calf Raise', 'calves', '{}', 'machine', false,
  '{"Stand with the balls of your feet on the platform and your heels hanging off.","Rise up onto your toes as high as you can.","Lower your heels below the platform for a full stretch."}',
  '{"Pause at the top and bottom of each rep."}'),
-- Core
('Hanging Leg Raise', 'core', '{}', 'bodyweight', false,
  '{"Hang from a bar with straight arms.","Raise your legs, bending the knees if needed, until your thighs are at least parallel to the floor.","Lower them without swinging."}',
  '{"Start with bent knees and straighten them as you get stronger."}'),
('Cable Crunch', 'core', '{}', 'cable', false,
  '{"Kneel facing a high cable, holding a rope beside your head.","Crunch down by curling your chest towards your hips.","Return slowly."}',
  '{"Your hips stay still; only your spine bends."}'),
('Ab Wheel Rollout', 'core', '{shoulders}', 'other', false,
  '{"Kneel holding the ab wheel on the floor under your shoulders.","Roll forward as far as you can while keeping your back flat.","Pull back to the start using your core."}',
  '{"Only roll out as far as you can control."}'),
('Dead Bug', 'core', '{}', 'bodyweight', false,
  '{"Lie on your back with arms pointing up and knees bent at 90 degrees.","Lower one arm and the opposite leg towards the floor while pressing your lower back down.","Return and switch sides."}',
  '{"Count each side as one rep. Move slowly."}');

-- ---------------------------------------------------------------------------
-- 4b. Built-in plan templates (user_id null, source system)
-- ---------------------------------------------------------------------------
do $$
declare
  t record;
  v_id uuid;
begin
  for t in
    select * from (values
      ('Push day', 'push', 'Chest, shoulders and triceps.',
        '[["Barbell Bench Press",4,6,8,150],["Overhead Press",3,8,10,120],["Incline Dumbbell Press",3,8,12,90],["Lateral Raise",3,12,15,60],["Triceps Pushdown",3,10,12,60],["Overhead Triceps Extension",2,12,15,60]]'),
      ('Pull day', 'pull', 'Back, rear shoulders and biceps.',
        '[["Barbell Row",4,6,10,120],["Pull-up",3,6,10,120],["Lat Pulldown",3,10,12,90],["Seated Cable Row",3,10,12,90],["Face Pull",3,12,15,60],["Barbell Curl",3,8,12,60],["Hammer Curl",2,10,12,60]]'),
      ('Leg day', 'legs', 'Quads, hamstrings, glutes and calves.',
        '[["Back Squat",4,5,8,180],["Romanian Deadlift",3,8,10,120],["Leg Press",3,10,12,90],["Leg Curl",3,10,12,60],["Walking Lunge",2,10,12,90],["Standing Calf Raise",3,12,15,60]]'),
      ('Upper body', 'upper', 'Chest, back, shoulders and arms in one session.',
        '[["Barbell Bench Press",4,6,8,150],["Barbell Row",4,6,10,120],["Dumbbell Shoulder Press",3,8,12,90],["Lat Pulldown",3,10,12,90],["Dumbbell Curl",2,10,12,60],["Triceps Pushdown",2,10,12,60]]'),
      ('Lower body', 'lower', 'Legs, glutes and core.',
        '[["Back Squat",4,5,8,180],["Romanian Deadlift",3,8,10,120],["Bulgarian Split Squat",3,8,12,90],["Leg Curl",3,10,12,60],["Standing Calf Raise",3,12,15,60],["Hanging Leg Raise",3,10,15,60]]'),
      ('Full body (gym)', 'full_body', 'Every major muscle group, good for 2 to 3 sessions a week.',
        '[["Goblet Squat",3,8,12,90],["Dumbbell Bench Press",3,8,12,90],["Lat Pulldown",3,10,12,90],["Dumbbell Romanian Deadlift",3,10,12,90],["Dumbbell Shoulder Press",2,10,12,60],["Cable Crunch",2,12,15,60]]'),
      ('Full body (home, no equipment)', 'full_body', 'Bodyweight only. Use a sturdy table for inverted rows.',
        '[["Bodyweight Squat",3,12,20,60],["Push-up",3,8,15,60],["Inverted Row",3,8,12,60],["Reverse Lunge",3,8,12,60],["Glute Bridge",3,12,20,60],["Dead Bug",3,8,12,45]]')
    ) as x(name, split, description, items)
  loop
    insert into public.workout_plans (user_id, name, description, split_type, source)
    values (null, t.name, t.description, t.split::public.split_type, 'system')
    returning id into v_id;

    insert into public.workout_plan_exercises (plan_id, exercise_id, position, target_sets, rep_min, rep_max, rest_seconds)
    select v_id, e.id, (ord - 1)::smallint, (i ->> 1)::smallint, (i ->> 2)::smallint, (i ->> 3)::smallint, (i ->> 4)::smallint
    from jsonb_array_elements(t.items::jsonb) with ordinality as j(i, ord)
    join public.exercises e on e.owner_id is null and e.name = i ->> 0;

    if (select count(*) from public.workout_plan_exercises where plan_id = v_id) <> jsonb_array_length(t.items::jsonb) then
      raise exception 'template % refers to an exercise that is not in the library', t.name;
    end if;
  end loop;
end;
$$;
