-- Tests for complete_onboarding() and set_fitness_goal(). Run with scripts/test-db.sh.
\set ON_ERROR_STOP on
\set QUIET on
\o /dev/null

create schema tests;
grant usage on schema tests to anon, authenticated, service_role;
create function tests.ok(condition boolean, label text) returns void language plpgsql as $$
begin
  if condition is distinct from true then raise exception 'FAIL: %', label; end if;
  raise notice 'ok - %', label;
end;
$$;
create function tests.rejects(stmt text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'FAIL (statement was allowed): %', label;
exception
  when insufficient_privilege or check_violation or invalid_parameter_value or undefined_function then
    raise notice 'ok - %', label;
end;
$$;
grant execute on all functions in schema tests to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'aina@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com');

set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111"}', false);

select tests.ok((select onboarding_completed_at is null from public.profiles), 'new profile is not onboarded');

select public.complete_onboarding(
  'Aina', '1996-08-14', 'female', 163.5, 'metric', 'Asia/Kuala_Lumpur', current_date,
  68.2, 60, 'lose_fat', 'moderate', 'beginner', 1700, 132, 162, 47);

select tests.ok((select onboarding_completed_at is not null from public.profiles), 'onboarding marks the profile complete');
select tests.ok((select display_name = 'Aina' and height_cm = 163.5 and gender = 'female' and timezone = 'Asia/Kuala_Lumpur'
                 from public.profiles), 'profile fields saved');
select tests.ok((select count(*) = 1 from public.fitness_goals where is_active), 'one active goal created');
select tests.ok((select calorie_target = 1700 and protein_g = 132 and start_weight_kg = 68.2 and target_weight_kg = 60
                 from public.fitness_goals where is_active), 'goal targets saved');
select tests.ok((select weight_kg = 68.2 from public.weight_logs where measured_on = current_date), 'first weigh-in saved');

-- Running onboarding again (e.g. after a retry) must not duplicate anything.
select public.complete_onboarding(
  'Aina', '1996-08-14', 'female', 163.5, 'metric', 'Asia/Kuala_Lumpur', current_date,
  68.0, 60, 'lose_fat', 'moderate', 'beginner', 1700, 132, 162, 47);
select tests.ok((select count(*) = 1 from public.fitness_goals where is_active), 'repeat onboarding keeps one active goal');
select tests.ok((select count(*) = 1 and max(weight_kg) = 68.0 from public.weight_logs), 'repeat onboarding updates today''s weight');

-- Goal change keeps history.
select public.set_fitness_goal('build_muscle', 'active', 'intermediate', 68.0, 72, 2600, 136, 330, 72);
select tests.ok((select goal_type = 'build_muscle' from public.fitness_goals where is_active), 'new goal is active');
select tests.ok((select count(*) = 3 from public.fitness_goals), 'previous goals kept as history');

-- Custom targets: the user edits their own active goal directly.
update public.fitness_goals set calorie_target = 2500, protein_g = 160, targets_source = 'custom' where is_active;
select tests.ok((select calorie_target = 2500 and targets_source = 'custom' from public.fitness_goals where is_active),
                'user can override targets on the active goal');

-- Validation
select tests.rejects($$select public.complete_onboarding('Kid', current_date - interval '10 years', null, 140, 'metric', 'UTC',
                       current_date, 35, null, 'maintain', 'light', 'beginner', 1800, 60, 250, 50)$$,
                     'users under 13 are rejected');
select tests.rejects($$select public.complete_onboarding('Aina', '1996-08-14', null, 163, 'metric', 'UTC',
                       current_date - 5, 68, null, 'maintain', 'light', 'beginner', 1800, 60, 250, 50)$$,
                     'a weigh-in date far from today is rejected');
select tests.rejects($$select public.set_fitness_goal('maintain', 'light', 'beginner', 68, null, 300, 60, 10, 10)$$,
                     'calorie target below 800 is rejected');
select tests.rejects($$select public.complete_onboarding('Aina', '1996-08-14', null, 400, 'metric', 'UTC',
                       current_date, 68, null, 'maintain', 'light', 'beginner', 1800, 60, 250, 50)$$,
                     'impossible height is rejected');

-- Isolation: Ben's calls only ever touch Ben's rows.
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222"}', false);
select tests.ok((select count(*) = 0 from public.fitness_goals), 'Ben sees none of Aina''s goals');
select public.set_fitness_goal('maintain', 'light', 'beginner', 80, null, 2400, 144, 300, 67);
set role postgres;
select tests.ok((select count(*) = 1 from public.fitness_goals where user_id = '11111111-1111-1111-1111-111111111111' and is_active),
                'Ben''s goal change did not deactivate Aina''s goal');
select tests.ok((select count(*) = 1 from public.fitness_goals where user_id = '22222222-2222-2222-2222-222222222222'),
                'Ben''s goal belongs to Ben');

-- Signed-out callers can't run the functions at all.
set role anon;
select set_config('request.jwt.claims', '', false);
select tests.rejects($$select public.set_fitness_goal('maintain', 'light', 'beginner', 80, null, 2400, 144, 300, 67)$$,
                     'signed-out visitors cannot call set_fitness_goal');

\echo 'All onboarding tests passed.'
