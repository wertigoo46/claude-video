-- Tests for Premium analytics (analytics_series, analytics_lifts). Run with scripts/test-db.sh.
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
-- Passes only if the statement fails with the given SQLSTATE.
create function tests.fails(stmt text, state text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'FAIL (statement was allowed): %', label;
exception when others then
  if sqlerrm like 'FAIL (statement was allowed)%' then raise; end if;
  if sqlstate <> state then raise exception 'FAIL: % (got % %, wanted %)', label, sqlstate, sqlerrm, state; end if;
  raise notice 'ok - %', label;
end;
$$;
create function tests.as_user(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid)::text, false);
$$;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'aina@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com');
update public.profiles set timezone = 'Asia/Kuala_Lumpur' where id = '11111111-1111-1111-1111-111111111111';
insert into public.fitness_goals (user_id, goal_type, activity_level, experience_level, calorie_target, protein_g, carbs_g, fat_g) values
  ('11111111-1111-1111-1111-111111111111', 'build_muscle', 'moderate', 'intermediate', 2400, 140, 290, 67);

-- Aina's history (times in UTC; Kuala Lumpur is UTC+8)
insert into public.workout_sessions (id, user_id, name, status, started_at, completed_at) values
  ('aaaaaaaa-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'Before', 'completed', '2026-10-05 10:00Z', '2026-10-05 11:00Z'),
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Push', 'completed', '2026-11-02 10:00Z', '2026-11-02 11:00Z'),
  -- 30 Nov 17:00 UTC is 1 Dec 01:00 in Kuala Lumpur: counts in December
  ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Late', 'completed', '2026-11-30 17:00Z', '2026-11-30 17:45Z'),
  ('aaaaaaaa-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Now', 'in_progress', '2026-12-07 10:00Z', null);
create function tests.set(sid text, ex text, idx int, kg numeric, reps int, warm boolean default false) returns void language sql as $$
  insert into public.workout_sets (session_id, user_id, exercise_id, set_index, weight_kg, reps, is_warmup)
  values (sid::uuid, '11111111-1111-1111-1111-111111111111', (select id from public.exercises where owner_id is null and name = ex), idx, kg, reps, warm)
$$;
select tests.set('aaaaaaaa-0000-0000-0000-000000000004', 'Barbell Bench Press', 0, 55, 10);
select tests.set('aaaaaaaa-0000-0000-0000-000000000001', 'Barbell Bench Press', 0, 20, 10, true);
select tests.set('aaaaaaaa-0000-0000-0000-000000000001', 'Barbell Bench Press', 1, 60, 8);
select tests.set('aaaaaaaa-0000-0000-0000-000000000001', 'Barbell Bench Press', 2, 60, 8);
select tests.set('aaaaaaaa-0000-0000-0000-000000000001', 'Back Squat', 0, 100, 5);
select tests.set('aaaaaaaa-0000-0000-0000-000000000002', 'Barbell Bench Press', 0, 62.5, 8);
select tests.set('aaaaaaaa-0000-0000-0000-000000000002', 'Barbell Bench Press', 1, 62.5, 6);
select tests.set('aaaaaaaa-0000-0000-0000-000000000003', 'Barbell Bench Press', 0, 100, 1);
insert into public.food_diary_entries (user_id, logged_on, meal_type, name, calories, protein_g) values
  ('11111111-1111-1111-1111-111111111111', '2026-11-03', 'lunch', 'A', 1200, 70),
  ('11111111-1111-1111-1111-111111111111', '2026-11-03', 'dinner', 'B', 1100, 65),
  ('11111111-1111-1111-1111-111111111111', '2026-11-20', 'lunch', 'C', 1500, 60),
  ('11111111-1111-1111-1111-111111111111', '2026-12-02', 'lunch', 'D', 2600, 150);
insert into public.weight_logs (user_id, measured_on, weight_kg) values
  ('11111111-1111-1111-1111-111111111111', '2026-11-01', 72.0),
  ('11111111-1111-1111-1111-111111111111', '2026-11-15', 71.4),
  ('11111111-1111-1111-1111-111111111111', '2026-12-01', 71.0);

-- ---------------------------------------------------------------------------
-- Free accounts: locked
-- ---------------------------------------------------------------------------
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.fails($$select * from public.analytics_series('month', '2026-11-01', '2026-12-31')$$, 'NV403', 'a Free account cannot read long-range trends');
select tests.fails($$select * from public.analytics_lifts('2026-11-01', '2026-12-31')$$, 'NV403', 'a Free account cannot read strength trends');

-- ---------------------------------------------------------------------------
-- Premium
-- ---------------------------------------------------------------------------
reset role;
select nuvio_admin.grant_premium('aina@example.com', 30);
select nuvio_admin.grant_premium('ben@example.com', 30);
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
create temp table m as select * from public.analytics_series('month', '2026-11-01', '2026-12-31');
select tests.ok((select count(*) = 2 from m), 'one row per month');
select tests.ok((select workouts = 1 and active_days = 1 and sets = 3 and volume_kg = 1460 and minutes = 60 from m where period_start = '2026-11-01'),
                'November training: 1 workout, 3 working sets (warm-up left out), 1,460 kg, 60 min');
select tests.ok((select workouts = 1 and sets = 2 and volume_kg = 875 and minutes = 45 from m where period_start = '2026-12-01'),
                'a workout at 1 am Kuala Lumpur time counts on that local day (December)');
select tests.ok((select nutrition_days = 2 and avg_calories = 1900 and avg_protein_g = 97.5 and days_near_target = 1 and days_protein_hit = 1
                 from m where period_start = '2026-11-01'), 'November nutrition: averages over logged days, days near the targets');
select tests.ok((select weigh_ins = 2 and avg_weight_kg = 71.7 and last_weight_kg = 71.4 from m where period_start = '2026-11-01')
                and (select weigh_ins = 1 and last_weight_kg = 71.0 from m where period_start = '2026-12-01'), 'weigh-ins: count, average and last per month');
select tests.ok((select count(*) = 0 from m where workouts > 0 and period_start > '2026-12-01'), 'the workout in progress is not counted');

create temp table w as select * from public.analytics_series('week', '2026-10-26', '2026-12-06');
select tests.ok((select count(*) = 6 and min(period_start) = '2026-10-26' and max(period_start) = '2026-11-30' from w),
                'weeks start on Monday, empty weeks included');
select tests.ok((select sum(workouts) = 2 and count(*) filter (where workouts = 0) = 4 from w), 'empty weeks are zeros');
select tests.ok((select avg_calories is null and weigh_ins = 0 from w where period_start = '2026-11-23'), 'no averages for a week with nothing logged');

create temp table y as select * from public.analytics_series('year', null, '2026-12-31');
select tests.ok((select count(*) = 1 and sum(workouts) = 3 and sum(nutrition_days) = 3 and sum(weigh_ins) = 3 from y),
                'all time starts at the first thing logged');
select tests.ok((select count(*) = 4 from public.analytics_series('quarter', '2026-01-01', '2026-12-31')), 'quarters');

create temp table l as select * from public.analytics_lifts('2026-11-01', '2026-12-31');
select tests.ok((select count(*) = 2 from l), 'one row per exercise trained in the range');
select tests.ok((select name = 'Barbell Bench Press' from l limit 1), 'most-trained exercise first');
select tests.ok((select workouts = 2 and sets = 4 and first_e1rm = 76.0 and last_e1rm = 79.2 and best_e1rm = 79.2
                        and best_weight_kg = 62.5 and best_reps = 8 and best_on = '2026-12-01' and previous_best_e1rm = 73.3
                 from l where name = 'Barbell Bench Press'), 'bench: first, last and best estimated 1RM, and the best before the range');
select tests.ok((select best_e1rm = 116.7 and previous_best_e1rm is null and primary_muscle = 'quads' from l where name = 'Back Squat'),
                'squat: no earlier best');

-- Bad input
select tests.fails($$select * from public.analytics_series('day', '2026-11-01', '2026-12-31')$$, '22023', 'unknown period size');
select tests.fails($$select * from public.analytics_series('week', '2026-12-31', '2026-11-01')$$, '22023', 'start after end');
select tests.fails($$select * from public.analytics_series('month', '2000-01-01', '2026-12-31')$$, '22023', 'at most 10 years');

-- Ben: Premium, sees only his own (nothing)
select tests.as_user('22222222-2222-2222-2222-222222222222');
select tests.ok((select count(*) = 2 and sum(workouts) = 0 and sum(nutrition_days) = 0 and sum(weigh_ins) = 0
                 from public.analytics_series('month', '2026-11-01', '2026-12-31')), 'another user counts none of Aina''s data');
select tests.ok((select count(*) = 0 from public.analytics_lifts('2026-11-01', '2026-12-31')), 'another user sees none of Aina''s lifts');
select tests.ok((select count(*) = 1 from public.analytics_series('month', null, null)), 'with nothing logged, all time is the current month');

-- ---------------------------------------------------------------------------
-- Premium ends: locked again, nothing deleted; open again on resubscribe
-- ---------------------------------------------------------------------------
reset role;
select nuvio_admin.end_premium('aina@example.com');
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.fails($$select * from public.analytics_series('month', '2026-11-01', '2026-12-31')$$, 'NV403', 'trends lock when Premium ends');
select tests.ok((select count(*) = 4 from public.workout_sessions) and (select count(*) = 4 from public.food_diary_entries)
                and (select count(*) = 3 from public.weight_logs), 'all data is kept');
reset role;
select nuvio_admin.grant_premium('aina@example.com', 30);
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.ok((select sum(workouts) = 2 from public.analytics_series('month', '2026-11-01', '2026-12-31')), 'trends open again on resubscribe');

set role anon;
select tests.fails($$select * from public.analytics_series('month', null, null)$$, '42501', 'signed-out visitors cannot call analytics_series');

\echo 'All analytics tests passed.'
