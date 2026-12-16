-- Tests for Premium training programmes (save_training_program). Run with scripts/test-db.sh.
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
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com'),
  ('33333333-3333-3333-3333-333333333333', 'chen@example.com');
insert into public.fitness_goals (user_id, goal_type, activity_level, experience_level, calorie_target, protein_g, carbs_g, fat_g) values
  ('11111111-1111-1111-1111-111111111111', 'build_muscle', 'moderate', 'intermediate', 2400, 140, 290, 67),
  ('22222222-2222-2222-2222-222222222222', 'lose_fat', 'light', 'beginner', 1800, 130, 180, 60);
insert into public.exercises (id, owner_id, name, primary_muscle, equipment) values
  ('eeeeeeee-0000-0000-0000-00000000000b', '22222222-2222-2222-2222-222222222222', 'Ben''s band press', 'chest', 'band'),
  ('eeeeeeee-0000-0000-0000-00000000000a', '11111111-1111-1111-1111-111111111111', 'Aina''s cable thing', 'back', 'cable');

create table tests.ids (key text primary key, id uuid);
insert into tests.ids select 'squat', id from public.exercises where owner_id is null and name = 'Back Squat';
insert into tests.ids select 'bench', id from public.exercises where owner_id is null and name = 'Barbell Bench Press';
insert into tests.ids select 'row', id from public.exercises where owner_id is null and name = 'Barbell Row';
grant select, insert on tests.ids to authenticated;

create function tests.item(k text, sets int default 3, lo int default 8, hi int default 12, rest int default 90) returns jsonb language sql as $$
  select jsonb_build_object('exercise_id', (select id from tests.ids where key = k), 'target_sets', sets, 'rep_min', lo, 'rep_max', hi, 'rest_seconds', rest)
$$;
-- Two days: Upper (bench, row) and Lower (squat).
create function tests.sample_days() returns jsonb language sql as $$
  select jsonb_build_array(
    jsonb_build_object('name', 'Upper A', 'split_type', 'upper', 'items', jsonb_build_array(tests.item('bench', 4, 6, 10, 120), tests.item('row'))),
    jsonb_build_object('name', 'Lower A', 'split_type', 'lower', 'items', jsonb_build_array(tests.item('squat', 3, 5, 8, 150))))
$$;
grant execute on all functions in schema tests to authenticated, anon;
create function tests.settings() returns jsonb language sql as $$ select '{"session_minutes":45,"equipment":"gym"}'::jsonb $$;
grant execute on function tests.settings() to authenticated;

-- ---------------------------------------------------------------------------
-- Free accounts cannot save, not even around the function
-- ---------------------------------------------------------------------------
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.fails($$select public.save_training_program('Prog', tests.settings(), tests.sample_days())$$, 'NV403', 'a Free account cannot save a programme');
select tests.fails($$insert into public.training_programs (user_id, name, goal_type, experience_level, days_per_week, session_minutes, equipment)
                     values ('11111111-1111-1111-1111-111111111111', 'x', 'maintain', 'beginner', 3, 45, 'gym')$$,
                   '42501', 'a Free account cannot insert a programme directly');
select tests.ok((select count(*) = 0 from public.training_programs) and (select count(*) = 0 from public.workout_plans where user_id is not null),
                'nothing was saved');

-- ---------------------------------------------------------------------------
-- Premium saves: one workout plan per day, in order
-- ---------------------------------------------------------------------------
reset role;
select nuvio_admin.grant_premium('aina@example.com', 30);
select nuvio_admin.grant_premium('chen@example.com', 30);
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
insert into tests.ids select 'prog', public.save_training_program('  Upper / lower  ', tests.settings(), tests.sample_days());

select tests.ok((select name = 'Upper / lower' and goal_type = 'build_muscle' and experience_level = 'intermediate'
                        and days_per_week = 2 and session_minutes = 45 and equipment = 'gym'
                 from public.training_programs), 'the programme is saved with the user''s goal and experience');
select tests.ok((select count(*) = 2 from public.workout_plans where program_id = (select id from tests.ids where key = 'prog')),
                'one workout plan per day');
select tests.ok((select name = 'Upper A' and split_type = 'upper' and program_day = 0 and source = 'user'
                        and description = 'Day 1 of Upper / lower'
                 from public.workout_plans where program_day = 0), 'day 1 is an ordinary plan of the user');
select tests.ok((select array_agg(e.name order by i.position) = array['Barbell Bench Press', 'Barbell Row']
                        and bool_and(i.position < 2) and min(i.target_sets) = 3 and max(i.target_sets) = 4
                 from public.workout_plan_exercises i join public.exercises e on e.id = i.exercise_id
                 join public.workout_plans p on p.id = i.plan_id where p.program_day = 0),
                'exercises keep their order, sets, reps and rest');

-- Own custom exercise allowed; someone else's or bad numbers are not, and leave nothing behind
select tests.ok(public.save_training_program('With mine', tests.settings(), jsonb_build_array(
                  jsonb_build_object('name', 'A', 'items', jsonb_build_array(jsonb_build_object('exercise_id', 'eeeeeeee-0000-0000-0000-00000000000a',
                    'target_sets', 3, 'rep_min', 10, 'rep_max', 12, 'rest_seconds', 60))),
                  jsonb_build_object('name', 'B', 'items', jsonb_build_array(tests.item('squat'))))) is not null,
                'the user''s own custom exercise can be used');
select tests.fails($$select public.save_training_program('Bad', tests.settings(), jsonb_build_array(
                     jsonb_build_object('name', 'A', 'items', jsonb_build_array(jsonb_build_object('exercise_id', 'eeeeeeee-0000-0000-0000-00000000000b',
                       'target_sets', 3, 'rep_min', 8, 'rep_max', 12, 'rest_seconds', 60))),
                     jsonb_build_object('name', 'B', 'items', jsonb_build_array(tests.item('squat')))))$$,
                   '22023', 'another user''s custom exercise cannot be used');
select tests.fails($$select public.save_training_program('One day', tests.settings(), jsonb_build_array(tests.sample_days() -> 0))$$,
                   '22023', 'a programme needs at least 2 days');
select tests.fails($$select public.save_training_program('Empty day', tests.settings(), jsonb_build_array(tests.sample_days() -> 0,
                     jsonb_build_object('name', 'B', 'items', '[]'::jsonb)))$$, '22023', 'each day needs an exercise');
select tests.fails($$select public.save_training_program('Reps', tests.settings(), jsonb_build_array(tests.sample_days() -> 0,
                     jsonb_build_object('name', 'B', 'items', jsonb_build_array(tests.item('squat', 3, 12, 8)))))$$,
                   '23514', 'rep range must be min <= max');
select tests.fails($$select public.save_training_program('Minutes', '{"session_minutes":50,"equipment":"gym"}', tests.sample_days())$$,
                   '23514', 'session length must be one of the offered lengths');
select tests.fails($$select public.save_training_program('Kit', '{"session_minutes":45,"equipment":"spaceship"}', tests.sample_days())$$,
                   '23514', 'equipment must be one of the offered choices');
select tests.fails($$select public.save_training_program('', tests.settings(), tests.sample_days())$$, '23514', 'a programme needs a name');
select tests.ok((select count(*) = 2 from public.training_programs) and (select count(*) = 4 from public.workout_plans where user_id is not null),
                'failed saves leave no half-saved programmes');

insert into tests.ids select 'day1', id from public.workout_plans where program_id = (select id from tests.ids where key = 'prog') and program_day = 0;

-- Chen is Premium but has no goal yet
select tests.as_user('33333333-3333-3333-3333-333333333333');
select tests.fails($$select public.save_training_program('Prog', tests.settings(), tests.sample_days())$$, '22023', 'a goal is needed first');

-- Ben: sees nothing, can't attach his plan to Aina's programme
select tests.as_user('22222222-2222-2222-2222-222222222222');
select tests.ok((select count(*) = 0 from public.training_programs) and (select count(*) = 0 from public.workout_plans where user_id is not null),
                'another user sees none of Aina''s programmes or their plans');
select tests.fails($$insert into public.workout_plans (user_id, name, program_id, program_day)
                     values ('22222222-2222-2222-2222-222222222222', 'Sneaky', (select id from tests.ids where key = 'prog'), 0)$$,
                   '42501', 'a plan cannot be attached to another user''s programme');
select tests.fails($$select public.start_workout_session((select id from tests.ids where key = 'day1'))$$,
                   '42501', 'another user cannot start a programme day (cannot even see it)');

-- ---------------------------------------------------------------------------
-- Premium ends: programme and its plans kept and usable; no new programmes
-- ---------------------------------------------------------------------------
reset role;
select nuvio_admin.end_premium('aina@example.com');
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.ok((select count(*) = 2 from public.training_programs) and (select count(*) = 4 from public.workout_plans where user_id is not null),
                'programmes and their plans are kept after Premium ends');
select tests.fails($$select public.save_training_program('After', tests.settings(), tests.sample_days())$$, 'NV403', 'no new programmes after Premium ends');
insert into tests.ids select 'session', public.start_workout_session((select id from tests.ids where key = 'day1'));
insert into public.workout_sets (session_id, user_id, exercise_id, set_index, reps, weight_kg)
values ((select id from tests.ids where key = 'session'), '11111111-1111-1111-1111-111111111111', (select id from tests.ids where key = 'bench'), 0, 8, 60);
select public.finish_workout_session((select id from tests.ids where key = 'session'));
select tests.ok((select status = 'completed' from public.workout_sessions), 'a programme day can still be trained after Premium ends');
select tests.ok(public.save_workout_plan((select id from tests.ids where key = 'day1'), 'Upper A (edited)', null, 'upper',
                  jsonb_build_array(tests.item('bench'), tests.item('row'), tests.item('squat'))) is not null,
                'a programme day can still be edited after Premium ends');
select tests.ok((select program_id = (select id from tests.ids where key = 'prog') and program_day = 0 and name = 'Upper A (edited)'
                 from public.workout_plans where id = (select id from tests.ids where key = 'day1')),
                'editing keeps the day in its programme');

-- Deleting the programme deletes its plans but keeps the workout history
delete from public.training_programs where id = (select id from tests.ids where key = 'prog');
select tests.ok((select count(*) = 1 from public.training_programs) and (select count(*) = 2 from public.workout_plans where user_id is not null),
                'deleting a programme deletes its days');
select tests.ok((select count(*) = 1 and bool_and(plan_id is null) from public.workout_sessions)
                and (select count(*) = 1 from public.workout_sets), 'workouts already done stay in the history');

set role anon;
select tests.fails($$select public.save_training_program('x', '{}', '[]')$$, '42501', 'signed-out visitors cannot call save_training_program');

\echo 'All programme tests passed.'
