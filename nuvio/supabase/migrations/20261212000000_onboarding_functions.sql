-- Onboarding and goal changes touch several tables. These functions do it in one transaction,
-- so a dropped connection can never leave a half-finished profile.
-- SECURITY INVOKER: they run as the signed-in user, so every Row Level Security policy still applies.

-- Replaces the active goal with a new one (old goals are kept as history).
create or replace function public.set_fitness_goal(
  p_goal_type        public.goal_type,
  p_activity_level   public.activity_level,
  p_experience_level public.experience_level,
  p_start_weight_kg  numeric,
  p_target_weight_kg numeric,
  p_calorie_target   integer,
  p_protein_g        integer,
  p_carbs_g          integer,
  p_fat_g            integer,
  p_targets_source   public.targets_source default 'calculated'
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  new_id uuid;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;

  update public.fitness_goals set is_active = false where user_id = uid and is_active;

  insert into public.fitness_goals (
    user_id, goal_type, activity_level, experience_level, start_weight_kg, target_weight_kg,
    calorie_target, protein_g, carbs_g, fat_g, targets_source, is_active
  ) values (
    uid, p_goal_type, p_activity_level, p_experience_level, p_start_weight_kg, p_target_weight_kg,
    p_calorie_target, p_protein_g, p_carbs_g, p_fat_g, p_targets_source, true
  )
  returning id into new_id;

  return new_id;
end;
$$;

-- Saves everything collected during onboarding: profile, first goal and first weigh-in.
create or replace function public.complete_onboarding(
  p_display_name     text,
  p_date_of_birth    date,
  p_gender           public.gender,
  p_height_cm        numeric,
  p_unit_system      public.unit_system,
  p_timezone         text,
  p_today            date,
  p_weight_kg        numeric,
  p_target_weight_kg numeric,
  p_goal_type        public.goal_type,
  p_activity_level   public.activity_level,
  p_experience_level public.experience_level,
  p_calorie_target   integer,
  p_protein_g        integer,
  p_carbs_g          integer,
  p_fat_g            integer,
  p_targets_source   public.targets_source default 'calculated'
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  goal_id uuid;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  -- The client's local date may differ from the server's by up to a day either side.
  if p_today not between current_date - 1 and current_date + 1 then
    raise exception 'invalid date' using errcode = '22023';
  end if;
  if p_date_of_birth > (p_today - interval '13 years')::date then
    raise exception 'NUVIO is for people aged 13 and over' using errcode = '22023';
  end if;

  update public.profiles
  set display_name = p_display_name,
      date_of_birth = p_date_of_birth,
      gender = p_gender,
      height_cm = p_height_cm,
      unit_system = p_unit_system,
      timezone = coalesce(nullif(p_timezone, ''), 'UTC'),
      onboarding_completed_at = coalesce(onboarding_completed_at, now())
  where id = uid;

  goal_id := public.set_fitness_goal(
    p_goal_type, p_activity_level, p_experience_level, p_weight_kg, p_target_weight_kg,
    p_calorie_target, p_protein_g, p_carbs_g, p_fat_g, p_targets_source
  );

  insert into public.weight_logs (user_id, measured_on, weight_kg)
  values (uid, p_today, p_weight_kg)
  on conflict (user_id, measured_on) do update set weight_kg = excluded.weight_kg;

  return goal_id;
end;
$$;

revoke execute on function public.set_fitness_goal from public, anon;
revoke execute on function public.complete_onboarding from public, anon;
grant execute on function public.set_fitness_goal to authenticated;
grant execute on function public.complete_onboarding to authenticated;
