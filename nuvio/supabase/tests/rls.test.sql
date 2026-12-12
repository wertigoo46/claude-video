-- Row Level Security and constraint tests for the NUVIO schema.
-- Run with scripts/test-db.sh. Any failed assertion raises an error and stops the run.
\set ON_ERROR_STOP on
\set QUIET on
\o /dev/null

create schema tests;
grant usage on schema tests to anon, authenticated, service_role;

create function tests.ok(condition boolean, label text) returns void language plpgsql as $$
begin
  if condition is distinct from true then
    raise exception 'FAIL: %', label;
  end if;
  raise notice 'ok - %', label;
end;
$$;

-- Runs a statement and passes only if it is rejected (RLS, constraint or trigger).
create function tests.rejects(stmt text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'FAIL (statement was allowed): %', label;
exception
  when insufficient_privilege or check_violation or unique_violation or not_null_violation
       or foreign_key_violation or invalid_text_representation then
    raise notice 'ok - %', label;
end;
$$;
grant execute on all functions in schema tests to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Setup (as superuser): two users and a little built-in library content.
-- ---------------------------------------------------------------------------
insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'aina@example.com', '{"display_name":"Aina"}'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com',  '{}');

select tests.ok((select count(*) from public.profiles) = 2, 'sign-up trigger creates a profile per user');
select tests.ok((select display_name from public.profiles where id = '11111111-1111-1111-1111-111111111111') = 'Aina',
                'display name copied from sign-up metadata');
select tests.ok((select count(*) from public.subscriptions where tier = 'free') = 2, 'sign-up trigger creates a free subscription');

insert into public.exercises (id, name, primary_muscle, equipment)
values ('aaaaaaaa-0000-0000-0000-000000000001', 'Test Fixture Press', 'chest', 'barbell');
insert into public.foods (id, name, serving_label, serving_grams, calories, protein_g, carbs_g, fat_g, source)
values ('bbbbbbbb-0000-0000-0000-000000000001', 'Chicken breast, grilled', '100 g', 100, 165, 31, 0, 3.6, 'system');

-- ---------------------------------------------------------------------------
-- As Aina
-- ---------------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111"}', false);

select tests.ok((select count(*) from public.profiles) = 1, 'Aina sees only her own profile');
update public.profiles set height_cm = 165, unit_system = 'metric' where id = '11111111-1111-1111-1111-111111111111';
select tests.ok((select height_cm from public.profiles) = 165, 'Aina can update her profile');

select tests.ok(exists (select 1 from public.exercises where id = 'aaaaaaaa-0000-0000-0000-000000000001'), 'Aina reads the built-in exercise library');
select tests.ok(exists (select 1 from public.foods where id = 'bbbbbbbb-0000-0000-0000-000000000001'), 'Aina reads the built-in food library');

update public.foods set calories = 1 where id = 'bbbbbbbb-0000-0000-0000-000000000001';
select tests.ok((select calories from public.foods where id = 'bbbbbbbb-0000-0000-0000-000000000001') = 165,
                'Aina cannot edit built-in foods');
select tests.rejects($$insert into public.foods (name, calories, owner_id, source)
                       values ('Fake system food', 10, null, 'system')$$,
                     'Aina cannot add foods to the built-in library');

insert into public.foods (name, calories, protein_g, owner_id, source)
values ('Aina''s protein shake', 220, 40, '11111111-1111-1111-1111-111111111111', 'user');

insert into public.fitness_goals (user_id, goal_type, activity_level, experience_level, calorie_target, protein_g, carbs_g, fat_g)
values ('11111111-1111-1111-1111-111111111111', 'build_muscle', 'moderate', 'intermediate', 2400, 150, 280, 75);
select tests.rejects($$insert into public.fitness_goals (user_id, goal_type, activity_level, experience_level, calorie_target, protein_g, carbs_g, fat_g)
                       values ('11111111-1111-1111-1111-111111111111', 'maintain', 'light', 'beginner', 2000, 120, 220, 70)$$,
                     'only one active goal per user');

insert into public.food_diary_entries (user_id, logged_on, meal_type, food_id, name, servings, calories, protein_g, carbs_g, fat_g, source)
values
  ('11111111-1111-1111-1111-111111111111', '2026-12-10', 'lunch', 'bbbbbbbb-0000-0000-0000-000000000001', 'Chicken breast', 2, 330, 62, 0, 7.2, 'search'),
  ('11111111-1111-1111-1111-111111111111', '2026-12-10', 'dinner', null, 'Nasi lemak', 1, 644, 18, 80, 28.5, 'manual'),
  ('11111111-1111-1111-1111-111111111111', '2026-12-11', 'breakfast', null, 'Oats', 1, 150, 5, 27, 3, 'manual');

select tests.ok((select calories from public.daily_nutrition where logged_on = '2026-12-10') = 974,
                'daily_nutrition sums calories for the day');
select tests.ok((select protein_g from public.daily_nutrition where logged_on = '2026-12-10') = 80.0,
                'daily_nutrition sums protein for the day');
delete from public.food_diary_entries where name = 'Nasi lemak';
select tests.ok((select calories from public.daily_nutrition where logged_on = '2026-12-10') = 330,
                'totals update automatically when an entry is deleted');
select tests.rejects($$insert into public.food_diary_entries (user_id, logged_on, meal_type, name, calories)
                       values ('11111111-1111-1111-1111-111111111111', '2026-12-11', 'snack', 'Bad', -5)$$,
                     'negative calories are rejected');

insert into public.workout_sessions (id, user_id, name)
values ('cccccccc-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Push Day');
insert into public.workout_sets (session_id, user_id, exercise_id, set_index, reps, weight_kg)
values ('cccccccc-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001', 0, 8, 60);
select tests.rejects($$insert into public.workout_sessions (user_id, name)
                       values ('11111111-1111-1111-1111-111111111111', 'Second open session')$$,
                     'only one in-progress workout session per user');
select tests.rejects($$update public.workout_sessions set status = 'completed'
                       where id = 'cccccccc-0000-0000-0000-000000000001'$$,
                     'a completed session must have completed_at');
update public.workout_sessions set status = 'completed', completed_at = now()
where id = 'cccccccc-0000-0000-0000-000000000001';

insert into public.weight_logs (user_id, measured_on, weight_kg) values ('11111111-1111-1111-1111-111111111111', '2026-12-11', 72.5);
select tests.rejects($$insert into public.weight_logs (user_id, measured_on, weight_kg)
                       values ('11111111-1111-1111-1111-111111111111', '2026-12-11', 72.0)$$,
                     'one weight entry per day');

-- Server-only tables
select tests.rejects($$update public.subscriptions set tier = 'premium'$$, 'Aina cannot upgrade herself to premium');
select tests.ok((select tier from public.subscriptions) = 'free', 'Aina is still on the free plan');
select tests.rejects($$insert into public.ai_usage (user_id, feature) values ('11111111-1111-1111-1111-111111111111', 'food_scan')$$,
                     'Aina cannot write AI usage records');
select tests.rejects($$insert into public.food_scans (user_id, image_path) values ('11111111-1111-1111-1111-111111111111', 'x.jpg')$$,
                     'Aina cannot write AI scan results');
select tests.ok(public.is_premium('11111111-1111-1111-1111-111111111111') = false, 'new users are not premium');

-- Storage
insert into storage.objects (bucket_id, name) values ('progress-photos', '11111111-1111-1111-1111-111111111111/2026-12-11-front.jpg');
select tests.rejects($$insert into storage.objects (bucket_id, name)
                       values ('progress-photos', '22222222-2222-2222-2222-222222222222/sneaky.jpg')$$,
                     'Aina cannot upload into Ben''s photo folder');
insert into public.progress_photos (user_id, storage_path, taken_on)
values ('11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111/2026-12-11-front.jpg', '2026-12-11');
select tests.rejects($$insert into public.progress_photos (user_id, storage_path, taken_on)
                       values ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222/x.jpg', '2026-12-11')$$,
                     'photo records must point into the owner''s folder');

-- ---------------------------------------------------------------------------
-- As Ben: none of Aina's data is visible or writable.
-- ---------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222"}', false);

select tests.ok((select count(*) from public.food_diary_entries) = 0, 'Ben cannot read Aina''s diary');
select tests.ok((select count(*) from public.daily_nutrition) = 0, 'Ben cannot read Aina''s daily totals');
select tests.ok((select count(*) from public.weight_logs) = 0, 'Ben cannot read Aina''s weight');
select tests.ok((select count(*) from public.workout_sessions) = 0, 'Ben cannot read Aina''s workouts');
select tests.ok((select count(*) from public.workout_sets) = 0, 'Ben cannot read Aina''s sets');
select tests.ok((select count(*) from public.fitness_goals) = 0, 'Ben cannot read Aina''s goals');
select tests.ok(exists (select 1 from public.foods where id = 'bbbbbbbb-0000-0000-0000-000000000001')
                and not exists (select 1 from public.foods where owner_id is not null), 'Ben sees the library but not Aina''s custom food');
select tests.ok((select count(*) from public.progress_photos) = 0, 'Ben cannot read Aina''s photo records');
select tests.ok((select count(*) from storage.objects) = 0, 'Ben cannot list Aina''s photo files');
select tests.ok((select count(*) from public.subscriptions) = 1, 'Ben sees only his own subscription');

update public.food_diary_entries set calories = 0;
delete from public.weight_logs;
set role postgres;
select tests.ok((select sum(calories) from public.food_diary_entries) = 480, 'Ben''s update did not touch Aina''s diary');
select tests.ok((select count(*) from public.weight_logs) = 1, 'Ben''s delete did not touch Aina''s weight log');
set role authenticated;

select tests.rejects($$insert into public.food_diary_entries (user_id, logged_on, meal_type, name, calories)
                       values ('11111111-1111-1111-1111-111111111111', '2026-12-11', 'snack', 'Injected', 999)$$,
                     'Ben cannot insert diary rows for Aina');
select tests.rejects($$insert into public.workout_sets (session_id, user_id, exercise_id, set_index, reps)
                       values ('cccccccc-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222',
                               'aaaaaaaa-0000-0000-0000-000000000001', 1, 10)$$,
                     'Ben cannot attach sets to Aina''s workout session');

-- ---------------------------------------------------------------------------
-- Anonymous (signed-out) access
-- ---------------------------------------------------------------------------
set role anon;
select set_config('request.jwt.claims', '', false);
select tests.rejects('select count(*) from public.foods', 'signed-out visitors cannot read the food table');
select tests.rejects('select count(*) from public.profiles', 'signed-out visitors cannot read profiles');

-- ---------------------------------------------------------------------------
-- Server (service role): subscription updates from the store webhook
-- ---------------------------------------------------------------------------
set role service_role;
update public.subscriptions
set tier = 'premium', status = 'active', store = 'app_store', current_period_end = now() + interval '30 days'
where user_id = '11111111-1111-1111-1111-111111111111';
select tests.ok(public.is_premium('11111111-1111-1111-1111-111111111111'), 'server can grant premium');
update public.subscriptions set status = 'expired' where user_id = '11111111-1111-1111-1111-111111111111';
select tests.ok(not public.is_premium('11111111-1111-1111-1111-111111111111'), 'expired subscription is not premium');

-- Account deletion cascades to all personal data.
set role postgres;
delete from auth.users where id = '11111111-1111-1111-1111-111111111111';
select tests.ok((select count(*) from public.food_diary_entries) = 0
            and (select count(*) from public.workout_sessions) = 0
            and (select count(*) from public.foods where owner_id is not null) = 0
            and (select count(*) from public.subscriptions) = 1,
                'deleting an account removes all of that user''s data');

\echo 'All database tests passed.'
