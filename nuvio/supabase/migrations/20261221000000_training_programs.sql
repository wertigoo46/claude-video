-- Phase 7.2: Premium personalised training programmes.
--
-- The app builds a programme (2 to 6 workout days) from the built-in exercise library, the
-- user's goal and experience, training days, session length and equipment (rule-based, no AI).
-- save_training_program() stores it:
--   * needs Premium (require_premium), and the insert policy on training_programs checks
--     Premium again, so the table can't be written around the function;
--   * runs as the user (security invoker): RLS limits it to exercises the user can see
--     (built-in or their own) and to the user's own rows;
--   * each day becomes an ordinary workout plan (workout_plans.program_id), so it can be
--     started, edited and tracked like any plan, and stays usable when Premium ends;
--   * writes the programme and every day in one transaction (no half-saved programmes).
--
-- Deleting a programme deletes its workout plans (cascade). Workouts already done stay in the
-- history (workout_sessions.plan_id is set null, as for any deleted plan).

create table public.training_programs (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  name             text not null check (char_length(name) between 1 and 80),
  goal_type        public.goal_type not null,
  experience_level public.experience_level not null,
  days_per_week    smallint not null check (days_per_week between 2 and 6),
  session_minutes  smallint not null check (session_minutes in (30, 45, 60, 75)),
  equipment        text not null check (equipment in ('gym', 'dumbbells', 'bodyweight')),
  created_at       timestamptz not null default now()
);
create index training_programs_user on public.training_programs (user_id, created_at desc);

alter table public.training_programs enable row level security;
create policy "training_programs: read own" on public.training_programs
  for select to authenticated using (user_id = (select auth.uid()));
create policy "training_programs: add own with Premium" on public.training_programs
  for insert to authenticated with check (user_id = (select auth.uid()) and (select public.has_premium()));
create policy "training_programs: delete own" on public.training_programs
  for delete to authenticated using (user_id = (select auth.uid()));
grant select, insert, delete on public.training_programs to authenticated;

alter table public.workout_plans
  add column program_id  uuid references public.training_programs (id) on delete cascade,
  add column program_day smallint check (program_day between 0 and 5),
  add constraint workout_plans_program_day check ((program_id is null) = (program_day is null));
create index workout_plans_program on public.workout_plans (program_id) where program_id is not null;

-- A plan can only belong to a programme of the same user.
create or replace function public.workout_plans_check_program()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.program_id is not null and not exists (
    select 1 from public.training_programs p where p.id = new.program_id and p.user_id = new.user_id
  ) then
    raise exception 'programme not found' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger workout_plans_check_program
  before insert or update of program_id, user_id on public.workout_plans
  for each row execute function public.workout_plans_check_program();

-- p_settings: { "session_minutes": 30|45|60|75, "equipment": "gym"|"dumbbells"|"bodyweight" }
-- p_days: [{ "name", "split_type", "items": [{ "exercise_id", "target_sets", "rep_min", "rep_max",
--            "rest_seconds" }] }], 2 to 6 days of 1 to 12 exercises each.
create or replace function public.save_training_program(p_name text, p_settings jsonb, p_days jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user    uuid := (select auth.uid());
  v_goal    public.fitness_goals%rowtype;
  v_program uuid;
  v_plan    uuid;
  v_day     jsonb;
  v_index   integer := 0;
  v_name    text := trim(p_name);
begin
  if v_user is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  perform public.require_premium();

  if p_days is null or jsonb_typeof(p_days) <> 'array' or jsonb_array_length(p_days) not between 2 and 6 then
    raise exception 'a programme needs 2 to 6 workout days' using errcode = '22023';
  end if;
  select * into v_goal from public.fitness_goals where user_id = v_user and is_active;
  if not found then
    raise exception 'set a goal first' using errcode = '22023';
  end if;

  insert into public.training_programs (user_id, name, goal_type, experience_level, days_per_week, session_minutes, equipment)
  values (
    v_user, v_name, v_goal.goal_type, v_goal.experience_level, jsonb_array_length(p_days),
    (p_settings ->> 'session_minutes')::smallint, p_settings ->> 'equipment'
  )
  returning id into v_program;

  for v_day in select value from jsonb_array_elements(p_days) loop
    if jsonb_typeof(v_day -> 'items') is distinct from 'array' or jsonb_array_length(v_day -> 'items') not between 1 and 12 then
      raise exception 'each day needs 1 to 12 exercises' using errcode = '22023';
    end if;
    if exists (
      select 1 from jsonb_array_elements(v_day -> 'items') i
      where not exists (
        select 1 from public.exercises e
        where e.id = (i ->> 'exercise_id')::uuid and (e.owner_id is null or e.owner_id = v_user)
      )
    ) then
      raise exception 'unknown exercise' using errcode = '22023';
    end if;

    insert into public.workout_plans (user_id, name, description, split_type, source, program_id, program_day)
    values (
      v_user,
      trim(v_day ->> 'name'),
      'Day ' || (v_index + 1) || ' of ' || v_name,
      coalesce((v_day ->> 'split_type')::public.split_type, 'custom'),
      'user',
      v_program,
      v_index
    )
    returning id into v_plan;

    insert into public.workout_plan_exercises (plan_id, exercise_id, position, target_sets, rep_min, rep_max, rest_seconds)
    select
      v_plan,
      (i ->> 'exercise_id')::uuid,
      (ord - 1)::smallint,
      (i ->> 'target_sets')::smallint,
      (i ->> 'rep_min')::smallint,
      (i ->> 'rep_max')::smallint,
      (i ->> 'rest_seconds')::smallint
    from jsonb_array_elements(v_day -> 'items') with ordinality as t(i, ord);

    v_index := v_index + 1;
  end loop;

  return v_program;
end;
$$;

revoke execute on function public.save_training_program(text, jsonb, jsonb) from public, anon;
grant execute on function public.save_training_program(text, jsonb, jsonb) to authenticated;
