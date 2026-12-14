-- Tests for Free / Premium status, the Premium gate, meal plan protection and data kept after
-- Premium ends. Run with scripts/test-db.sh.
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
-- Passes only if the statement is rejected for the given reason.
create function tests.rejects(stmt text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'FAIL (statement was allowed): %', label;
exception
  when insufficient_privilege or check_violation or invalid_parameter_value or undefined_function
       or invalid_schema_name then
    raise notice 'ok - %', label;
end;
$$;
create function tests.needs_premium(stmt text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'FAIL (statement was allowed): %', label;
exception
  when sqlstate 'NV403' then
    if sqlerrm <> 'premium_required' then raise exception 'FAIL: wrong message % for %', sqlerrm, label; end if;
    raise notice 'ok - %', label;
end;
$$;
create function tests.as_user(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid)::text, false);
$$;
grant execute on all functions in schema tests to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'aina@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'Ben@Example.com');

-- ---------------------------------------------------------------------------
-- Free by default
-- ---------------------------------------------------------------------------
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.ok((select tier = 'free' and not is_premium and store = 'none' from public.my_plan()),
                'a new account is on the Free plan');
select tests.ok(public.has_premium() = false, 'has_premium() is false for a Free account');
select tests.needs_premium('select public.require_premium()', 'the Premium gate stops a Free account');
select tests.rejects($$select public.is_premium('22222222-2222-2222-2222-222222222222')$$,
                     'users cannot look up whether someone else is Premium');
select tests.rejects($$update public.subscriptions set tier = 'premium', status = 'active'$$,
                     'users cannot make themselves Premium');
select tests.rejects($$select * from nuvio_admin.grant_premium('aina@example.com', 30)$$,
                     'users cannot call the owner tools');

-- Free users keep all basic tracking: diary, weight, workouts (spot checks).
insert into public.weight_logs (user_id, measured_on, weight_kg)
values ('11111111-1111-1111-1111-111111111111', current_date, 70);
select tests.ok((select count(*) = 1 from public.weight_logs), 'Free accounts can log weight');

-- Meal plans are Premium
select tests.needs_premium($$insert into public.meal_plans (user_id, name, goal_type, calorie_target, protein_g, source)
                             values ('11111111-1111-1111-1111-111111111111', 'Cut', 'lose_fat', 1800, 140, 'user')$$,
                           'a Free account cannot create a meal plan');
select tests.ok((select count(*) = 0 from public.meal_plans), 'no meal plan was saved');

-- ---------------------------------------------------------------------------
-- Owner grants promotional Premium (SQL Editor)
-- ---------------------------------------------------------------------------
reset role;
select tests.ok((select tier = 'premium' and status = 'active' and premium_until > now() + interval '29 days'
                 from nuvio_admin.grant_premium('AINA@example.com ', 30)),
                'the owner can grant 30 days of promotional Premium (email matched case-insensitively)');
do $$ begin
  perform nuvio_admin.grant_premium('nobody@example.com', 30);
  raise exception 'FAIL: unknown email accepted';
exception when raise_exception then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'ok - granting to an unknown email fails clearly';
end $$;
do $$ begin
  perform nuvio_admin.grant_premium('aina@example.com', 0);
  raise exception 'FAIL: 0 days accepted';
exception when raise_exception then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'ok - a grant needs 1 to 366 days';
end $$;

set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.ok((select tier = 'premium' and is_premium and store = 'promotional' and not will_renew from public.my_plan()),
                'Aina now sees an active promotional Premium plan');
select public.require_premium();
select tests.ok(true, 'the Premium gate lets a Premium account through');

insert into public.meal_plans (id, user_id, name, goal_type, calorie_target, protein_g, source, is_saved)
values ('dddddddd-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Lean bulk', 'build_muscle', 2600, 150, 'user', true);
insert into public.meal_plan_items (meal_plan_id, meal_type, name, calories, protein_g)
values ('dddddddd-0000-0000-0000-000000000001', 'breakfast', 'Oats with milk', 450, 20);
insert into public.meal_plans (id, user_id, name, goal_type, calorie_target, protein_g, source, is_saved)
values ('dddddddd-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Rest day', 'build_muscle', 2300, 150, 'user', true);
update public.meal_plans set name = 'Lean bulk A' where id = 'dddddddd-0000-0000-0000-000000000001';
select tests.ok((select count(*) = 2 from public.meal_plans) and (select count(*) = 1 from public.meal_plan_items),
                'a Premium account can create and edit meal plans');

-- Ben (Free) can't see or reach Aina's plans or status.
select tests.as_user('22222222-2222-2222-2222-222222222222');
select tests.ok((select count(*) = 0 from public.meal_plans) and (select count(*) = 0 from public.meal_plan_items),
                'another user sees none of Aina''s meal plans');
select tests.ok((select count(*) = 1 and bool_and(tier = 'free') from public.my_plan()),
                'my_plan() only returns the caller''s own plan');
select tests.ok(public.has_premium() = false, 'Aina''s Premium does not leak to Ben');

-- ---------------------------------------------------------------------------
-- Cancelled = auto-renew off: Premium until the paid period ends
-- ---------------------------------------------------------------------------
set role service_role;
update public.subscriptions set tier = 'premium', status = 'cancelled', store = 'app_store',
  current_period_end = now() + interval '10 days', will_renew = false
where user_id = '22222222-2222-2222-2222-222222222222';
select tests.ok(public.is_premium('22222222-2222-2222-2222-222222222222'), 'a cancelled subscription stays Premium until its period ends');
update public.subscriptions set current_period_end = now() - interval '1 minute'
where user_id = '22222222-2222-2222-2222-222222222222';
select tests.ok(not public.is_premium('22222222-2222-2222-2222-222222222222'), 'it stops being Premium when the period is over');
update public.subscriptions set status = 'active', current_period_end = now() - interval '1 minute'
where user_id = '22222222-2222-2222-2222-222222222222';
select tests.ok(not public.is_premium('22222222-2222-2222-2222-222222222222'), 'an active row past its end date is not Premium');
update public.subscriptions set status = 'billing_issue', current_period_end = now() + interval '5 days'
where user_id = '22222222-2222-2222-2222-222222222222';
select tests.ok(not public.is_premium('22222222-2222-2222-2222-222222222222'), 'a billing issue outside the grace period is not Premium');
update public.subscriptions set status = 'in_grace_period'
where user_id = '22222222-2222-2222-2222-222222222222';
select tests.ok(public.is_premium('22222222-2222-2222-2222-222222222222'), 'the store grace period keeps Premium');

-- The owner tool never overwrites or ends a store subscription.
reset role;
do $$ begin
  perform nuvio_admin.grant_premium('ben@example.com', 30);
  raise exception 'FAIL: store subscription overwritten';
exception when raise_exception then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'ok - a promotional grant never overwrites an active store subscription';
end $$;
do $$ begin
  perform nuvio_admin.end_premium('ben@example.com');
  raise exception 'FAIL: store subscription ended by the owner tool';
exception when raise_exception then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'ok - the owner tool cannot end a store subscription';
end $$;
select tests.ok((select store = 'app_store' and status = 'in_grace_period' from public.subscriptions
                 where user_id = '22222222-2222-2222-2222-222222222222'), 'Ben''s store subscription is unchanged');

-- ---------------------------------------------------------------------------
-- Premium ends: everything is kept, plans become read-only
-- ---------------------------------------------------------------------------
select tests.ok((select status = 'expired' and premium_until <= now() from nuvio_admin.end_premium('aina@example.com')),
                'the owner can end promotional Premium');

set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.ok((select tier = 'premium' and status = 'expired' and not is_premium from public.my_plan()),
                'Aina sees that her Premium has ended');
select tests.ok((select count(*) = 2 from public.meal_plans) and (select count(*) = 1 from public.meal_plan_items),
                'all of Aina''s saved meal plans are kept after Premium ends');
select tests.ok((select count(*) = 1 from public.weight_logs), 'her other data is kept too');
select tests.needs_premium($$update public.meal_plans set name = 'Edited' where id = 'dddddddd-0000-0000-0000-000000000001'$$,
                           'an ended Premium cannot edit saved meal plans');
select tests.needs_premium($$insert into public.meal_plan_items (meal_plan_id, meal_type, name, calories)
                             values ('dddddddd-0000-0000-0000-000000000001', 'lunch', 'Rice', 300)$$,
                           'an ended Premium cannot add to saved meal plans');
select tests.needs_premium($$insert into public.meal_plans (user_id, name, goal_type, calorie_target, protein_g, source)
                             values ('11111111-1111-1111-1111-111111111111', 'New', 'lose_fat', 1800, 140, 'user')$$,
                           'an ended Premium cannot create new meal plans');
select tests.ok((select name = 'Lean bulk A' from public.meal_plans where id = 'dddddddd-0000-0000-0000-000000000001'),
                'the saved plan is unchanged');
delete from public.meal_plans where id = 'dddddddd-0000-0000-0000-000000000002';
select tests.ok((select count(*) = 1 from public.meal_plans), 'users can still delete their own saved plans');

-- Resubscribe: everything opens again
reset role;
select nuvio_admin.grant_premium('aina@example.com', 7);
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
update public.meal_plans set name = 'Lean bulk B' where id = 'dddddddd-0000-0000-0000-000000000001';
select tests.ok((select name = 'Lean bulk B' from public.meal_plans) and (select is_premium from public.my_plan()),
                'after Premium is granted again the saved plans can be edited again');

-- ---------------------------------------------------------------------------
-- Server code (no signed-in user) is not blocked by the meal plan trigger
-- ---------------------------------------------------------------------------
set role service_role;
select set_config('request.jwt.claims', '{"role":"service_role"}', false);
insert into public.meal_plans (user_id, name, goal_type, calorie_target, protein_g, source)
values ('22222222-2222-2222-2222-222222222222', 'Server plan', 'maintain', 2200, 120, 'user');
select tests.ok((select count(*) = 1 from public.meal_plans where user_id = '22222222-2222-2222-2222-222222222222'),
                'server code can write meal plans');

set role anon;
select tests.rejects('select * from public.my_plan()', 'signed-out visitors cannot read a plan');
select tests.rejects('select public.has_premium()', 'signed-out visitors cannot call has_premium');

\echo 'All subscription tests passed.'
