-- Tests for the workout library, templates and plan / session functions. Run with scripts/test-db.sh.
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
  when insufficient_privilege or check_violation or invalid_parameter_value or unique_violation
       or undefined_function or foreign_key_violation then
    raise notice 'ok - %', label;
end;
$$;
grant execute on all functions in schema tests to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'aina@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com');

create table tests.ids (key text primary key, id uuid);
grant all on tests.ids to authenticated;

set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111"}', false);

-- Library and templates
select tests.ok((select count(*) >= 40 from public.exercises where owner_id is null), 'built-in exercise library is visible');
select tests.ok((select count(*) = 7 from public.workout_plans where user_id is null and source = 'system'), 'seven plan templates are visible');
select tests.ok((select count(*) = 6 from public.workout_plan_exercises pe join public.workout_plans p on p.id = pe.plan_id
                 where p.name = 'Push day'), 'templates include their exercises');
select tests.ok(not exists (select 1 from public.exercises where owner_id is null and (cardinality(instructions) = 0 or cardinality(tips) = 0)),
                'every built-in exercise has instructions and a tip');
select tests.rejects($$insert into public.exercises (owner_id, name, primary_muscle, equipment) values (null, 'Fake', 'chest', 'other')$$,
                     'users cannot add to the built-in library');
select tests.rejects($$insert into public.workout_plans (user_id, name, source) values (null, 'Fake template', 'system')$$,
                     'users cannot create templates');
update public.exercises set name = 'Hacked' where owner_id is null;
select tests.ok(not exists (select 1 from public.exercises where name = 'Hacked'), 'users cannot edit built-in exercises');

-- Custom exercise
with x as (
  insert into public.exercises (owner_id, name, primary_muscle, equipment)
  values ('11111111-1111-1111-1111-111111111111', 'Landmine Press', 'shoulders', 'barbell') returning id)
insert into tests.ids select 'aina_ex', id from x;

-- Saving a plan
insert into tests.ids select 'plan', public.save_workout_plan(null, ' My push ', '', 'push', jsonb_build_array(
  jsonb_build_object('exercise_id', (select id from public.exercises where name = 'Barbell Bench Press'), 'target_sets', 5, 'rep_min', 5, 'rep_max', 5, 'rest_seconds', 180),
  jsonb_build_object('exercise_id', (select id from tests.ids where key = 'aina_ex')),
  jsonb_build_object('exercise_id', (select id from public.exercises where name = 'Lateral Raise'), 'rep_min', 12, 'rep_max', 20)
));
select tests.ok((select name = 'My push' and description is null and source = 'user' and user_id = '11111111-1111-1111-1111-111111111111'
                 from public.workout_plans where id = (select id from tests.ids where key = 'plan')), 'plan saved and trimmed');
select tests.ok((select array_agg(e.name order by pe.position) = '{"Barbell Bench Press","Landmine Press","Lateral Raise"}'
                 from public.workout_plan_exercises pe join public.exercises e on e.id = pe.exercise_id
                 where pe.plan_id = (select id from tests.ids where key = 'plan')), 'plan exercises saved in order');
select tests.ok((select target_sets = 3 and rep_min = 8 and rep_max = 12 and rest_seconds = 90 from public.workout_plan_exercises
                 where plan_id = (select id from tests.ids where key = 'plan') and position = 1), 'missing values get defaults');

-- Editing replaces the exercise list
select public.save_workout_plan((select id from tests.ids where key = 'plan'), 'My push v2', 'Heavy day', 'push', jsonb_build_array(
  jsonb_build_object('exercise_id', (select id from public.exercises where name = 'Lateral Raise')),
  jsonb_build_object('exercise_id', (select id from public.exercises where name = 'Barbell Bench Press'))));
select tests.ok((select count(*) = 2 from public.workout_plan_exercises where plan_id = (select id from tests.ids where key = 'plan')),
                'editing replaces the exercises');
select tests.ok((select (select e.name from public.exercises e where e.id = pe.exercise_id) = 'Lateral Raise'
                 from public.workout_plan_exercises pe where plan_id = (select id from tests.ids where key = 'plan') and position = 0),
                'edited order is kept');

select tests.rejects($$select public.save_workout_plan(null, 'Empty', null, 'custom', '[]'::jsonb)$$, 'a plan needs at least one exercise');
select tests.rejects($$select public.save_workout_plan(null, 'Bad', null, 'custom',
                       jsonb_build_array(jsonb_build_object('exercise_id', (select id from public.exercises where name = 'Push-up'), 'rep_min', 12, 'rep_max', 8)))$$,
                     'rep range must be valid');
select tests.rejects($$select public.save_workout_plan((select id from public.workout_plans where name = 'Push day'), 'Mine now', null, 'push',
                       jsonb_build_array(jsonb_build_object('exercise_id', (select id from public.exercises where name = 'Push-up'))))$$,
                     'templates cannot be edited');

-- Copying a template
insert into tests.ids select 'copy', public.copy_workout_plan((select id from public.workout_plans where name = 'Leg day'));
select tests.ok((select name = 'Leg day' and source = 'user' and user_id = '11111111-1111-1111-1111-111111111111'
                 from public.workout_plans where id = (select id from tests.ids where key = 'copy')), 'template copied into my plans');
select tests.ok((select count(*) = 6 from public.workout_plan_exercises where plan_id = (select id from tests.ids where key = 'copy')),
                'copy includes all exercises');

-- Sessions
insert into tests.ids select 'session', public.start_workout_session((select id from tests.ids where key = 'plan'));
select tests.ok((select name = 'My push v2' and status = 'in_progress' and cardinality(exercise_ids) = 2
                 from public.workout_sessions where id = (select id from tests.ids where key = 'session')),
                'session starts with the plan name and exercises');
select tests.rejects($$select public.start_workout_session(null)$$, 'only one workout can be in progress');

insert into public.workout_sets (session_id, user_id, exercise_id, set_index, reps, weight_kg)
values ((select id from tests.ids where key = 'session'), '11111111-1111-1111-1111-111111111111',
        (select id from public.exercises where name = 'Lateral Raise'), 0, 15, 8);
select tests.ok((select count(*) = 1 from public.workout_sets), 'a set can be logged');
update public.workout_sessions set exercise_ids = exercise_ids || (select id from tests.ids where key = 'aina_ex')
where id = (select id from tests.ids where key = 'session');
select tests.ok((select cardinality(exercise_ids) = 3 from public.workout_sessions where id = (select id from tests.ids where key = 'session')),
                'an exercise can be added mid-workout');

select public.finish_workout_session((select id from tests.ids where key = 'session'));
select tests.ok((select status = 'completed' and completed_at >= started_at from public.workout_sessions
                 where id = (select id from tests.ids where key = 'session')), 'finishing uses the server clock');
select tests.rejects($$select public.finish_workout_session((select id from tests.ids where key = 'session'))$$,
                     'a workout cannot be finished twice');

-- Starting from a template works too
insert into tests.ids select 'session2', public.start_workout_session((select id from public.workout_plans where name = 'Push day'), 'Tuesday push');
select tests.ok((select name = 'Tuesday push' and cardinality(exercise_ids) = 6 from public.workout_sessions
                 where id = (select id from tests.ids where key = 'session2')), 'a template can be started directly with a custom name');

-- Isolation: Ben
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222"}', false);
select tests.ok((select count(*) = 0 from public.workout_plans where user_id is not null), 'Ben sees none of Aina''s plans');
select tests.ok((select count(*) = 0 from public.workout_sessions), 'Ben sees none of Aina''s workouts');
select tests.ok(not exists (select 1 from public.exercises where name = 'Landmine Press'), 'Ben cannot see Aina''s custom exercise');
select tests.rejects($$select public.copy_workout_plan((select id from tests.ids where key = 'plan'))$$, 'Ben cannot copy Aina''s plan');
select tests.rejects($$select public.save_workout_plan((select id from tests.ids where key = 'plan'), 'Stolen', null, 'push',
                       jsonb_build_array(jsonb_build_object('exercise_id', (select id from public.exercises where name = 'Push-up'))))$$,
                     'Ben cannot overwrite Aina''s plan');
select tests.rejects($$select public.save_workout_plan(null, 'Sneaky', null, 'custom',
                       jsonb_build_array(jsonb_build_object('exercise_id', (select id from tests.ids where key = 'aina_ex'))))$$,
                     'Ben cannot use Aina''s custom exercise in a plan');
select tests.rejects($$select public.start_workout_session((select id from tests.ids where key = 'plan'))$$, 'Ben cannot start Aina''s plan');
select tests.rejects($$select public.finish_workout_session((select id from tests.ids where key = 'session2'))$$, 'Ben cannot finish Aina''s workout');

insert into tests.ids select 'ben_session', public.start_workout_session(null);
select tests.ok((select name = 'Workout' and cardinality(exercise_ids) = 0 from public.workout_sessions), 'empty workout starts with a default name');
select tests.rejects($$insert into public.workout_sets (session_id, user_id, exercise_id, set_index, reps, weight_kg)
                       values ((select id from tests.ids where key = 'ben_session'), '22222222-2222-2222-2222-222222222222',
                               (select id from tests.ids where key = 'aina_ex'), 0, 10, 20)$$,
                     'Ben cannot log a set with Aina''s custom exercise');
select tests.rejects($$insert into public.workout_sets (session_id, user_id, exercise_id, set_index, reps, weight_kg)
                       values ((select id from tests.ids where key = 'session2'), '22222222-2222-2222-2222-222222222222',
                               (select id from public.exercises where name = 'Push-up'), 0, 10, 0)$$,
                     'Ben cannot log sets into Aina''s workout');

-- Signed-out callers
set role anon;
select set_config('request.jwt.claims', '', false);
select tests.rejects($$select public.start_workout_session(null)$$, 'signed-out visitors cannot start workouts');
select tests.rejects($$select count(*) from public.exercises$$, 'signed-out visitors cannot read the exercise library');

\echo 'All workout tests passed.'
