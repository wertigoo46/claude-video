-- Tests for AI quotas and food scans. Run with scripts/test-db.sh.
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
       or undefined_function or foreign_key_violation or not_null_violation then
    raise notice 'ok - %', label;
end;
$$;
grant execute on all functions in schema tests to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'aina@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com');

create table tests.ids (key text primary key, id uuid);
grant all on tests.ids to authenticated, service_role;

-- Users can't claim quota or write scans themselves
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111"}', false);
select tests.ok((select used = 0 and quota = 10 and resets_at > now() from public.ai_quota('food_scan')),
                'a new free user has 10 food scans this month');
select tests.ok((select quota = 3 from public.ai_quota('meal_plan')), 'free users get 3 meal plans a month');
select tests.rejects($$select public.claim_ai_quota('11111111-1111-1111-1111-111111111111', 'food_scan')$$,
                     'users cannot claim quota themselves');
select tests.rejects($$select public.release_ai_quota(1)$$, 'users cannot give quota back');
select tests.rejects($$insert into public.ai_usage (user_id, feature) values ('11111111-1111-1111-1111-111111111111', 'food_scan')$$,
                     'users cannot write usage rows');
select tests.rejects($$insert into public.food_scans (user_id, image_path, status) values ('11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111/a.jpg', 'completed')$$,
                     'users cannot write scan results');

-- Server: claiming
set role service_role;
select tests.ok((select (public.claim_ai_quota('11111111-1111-1111-1111-111111111111', 'food_scan') ->> 'allowed')::boolean),
                'the server can claim a scan');
select tests.ok((select count(*) = 1 from public.ai_usage where user_id = '11111111-1111-1111-1111-111111111111'),
                'claiming records one use');
select public.claim_ai_quota('11111111-1111-1111-1111-111111111111', 'food_scan') from generate_series(1, 9);
select tests.ok((select (r ->> 'allowed')::boolean = false and r ->> 'reason' = 'quota_exceeded' and (r ->> 'used')::int = 10
                   from public.claim_ai_quota('11111111-1111-1111-1111-111111111111', 'food_scan') r),
                'the 11th scan in a month is refused');
select tests.ok((select count(*) = 10 from public.ai_usage where user_id = '11111111-1111-1111-1111-111111111111'),
                'a refused claim records nothing');
select tests.ok((select (public.claim_ai_quota('11111111-1111-1111-1111-111111111111', 'meal_plan') ->> 'allowed')::boolean),
                'quotas are per feature');
select tests.ok((select (public.claim_ai_quota('22222222-2222-2222-2222-222222222222', 'food_scan') ->> 'allowed')::boolean),
                'quotas are per user');

-- Releasing
select public.release_ai_quota(max(id)) from public.ai_usage
 where user_id = '11111111-1111-1111-1111-111111111111' and feature = 'food_scan';
select tests.ok((select (public.claim_ai_quota('11111111-1111-1111-1111-111111111111', 'food_scan') ->> 'allowed')::boolean),
                'a released use can be claimed again');

-- Last month's usage doesn't count
update public.ai_usage set created_at = public.ai_period_start() - interval '1 day'
 where user_id = '11111111-1111-1111-1111-111111111111' and feature = 'food_scan';
select tests.ok((select ((r ->> 'allowed')::boolean and (r ->> 'used')::int = 1)
                   from public.claim_ai_quota('11111111-1111-1111-1111-111111111111', 'food_scan') r),
                'quotas reset each month');

-- Premium gets the fair-use cap
update public.subscriptions set tier = 'premium' where user_id = '22222222-2222-2222-2222-222222222222';
select tests.ok((select (r ->> 'quota')::int = 100 from public.claim_ai_quota('22222222-2222-2222-2222-222222222222', 'food_scan') r),
                'premium users get 100 scans a month');
update public.subscriptions set status = 'expired' where user_id = '22222222-2222-2222-2222-222222222222';
select tests.ok((select (r ->> 'quota')::int = 10 from public.claim_ai_quota('22222222-2222-2222-2222-222222222222', 'food_scan') r),
                'an expired subscription falls back to the free allowance');

-- Repeated failures are capped
insert into public.food_scans (user_id, image_path, status, error_code)
select '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222/f' || g || '.jpg', 'failed', 'ai_failed'
  from generate_series(1, 10) g;
select tests.ok((select r ->> 'reason' = 'too_many_attempts'
                   from public.claim_ai_quota('22222222-2222-2222-2222-222222222222', 'food_scan') r),
                'ten failed scans in a day pause scanning');
select tests.ok((select (public.claim_ai_quota('22222222-2222-2222-2222-222222222222', 'meal_plan') ->> 'allowed')::boolean),
                'the failure cap only affects scans');
delete from public.food_scans where user_id = '22222222-2222-2222-2222-222222222222';

-- Scan rows
select tests.rejects($$insert into public.food_scans (user_id, image_path) values ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222/x.jpg')$$,
                     'a scan photo must be in the user''s own folder');
with x as (
  insert into public.food_scans (user_id, image_path, status, model, result)
  values ('11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111/meal.jpg', 'completed', 'claude-opus-5-5',
          '{"items":[{"name":"Nasi lemak","grams":350,"calories":650,"protein_g":18,"carbs_g":80,"fat_g":28}]}')
  returning id)
insert into tests.ids select 'aina_scan', id from x;
with x as (
  insert into public.food_scans (user_id, image_path, status)
  values ('22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222/meal.jpg', 'completed')
  returning id)
insert into tests.ids select 'ben_scan', id from x;

-- Users read and use their own scans only
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111"}', false);
select tests.ok((select used = 1 from public.ai_quota('food_scan')), 'the app sees this month''s usage');
select tests.ok((select count(*) = 1 from public.food_scans), 'Aina sees only her scan');
select tests.rejects($$update public.food_scans set result = '{"items":[]}'$$, 'users cannot change scan results');
insert into public.food_diary_entries (user_id, logged_on, meal_type, scan_id, name, servings, serving_label, serving_grams, calories, protein_g, carbs_g, fat_g, source)
select '11111111-1111-1111-1111-111111111111', '2026-12-12', 'lunch', id, 'Nasi lemak', 1, 'AI estimate', 350, 650, 18, 80, 28, 'ai_scan'
  from tests.ids where key = 'aina_scan';
select tests.ok((select count(*) = 1 from public.food_diary_entries where source = 'ai_scan'), 'a scan can be saved to the diary');
select tests.rejects(format($$insert into public.food_diary_entries (user_id, logged_on, meal_type, scan_id, name, calories, source)
                              values ('11111111-1111-1111-1111-111111111111', '2026-12-12', 'lunch', %L, 'Stolen', 1, 'ai_scan')$$,
                            (select id from tests.ids where key = 'ben_scan')),
                     'Aina cannot attach Ben''s scan to her diary');
delete from public.food_scans where id = (select id from tests.ids where key = 'ben_scan');
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222"}', false);
select tests.ok((select count(*) = 1 from public.food_scans), 'Aina could not delete Ben''s scan');
select tests.ok((select used = 3 and quota = 10 from public.ai_quota('food_scan')), 'Ben sees his own usage, not Aina''s');
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111"}', false);
delete from public.food_scans where id = (select id from tests.ids where key = 'aina_scan');
select tests.ok((select count(*) = 0 from public.food_scans), 'Aina can delete her own scan');
select tests.ok((select scan_id is null and calories = 650 from public.food_diary_entries where source = 'ai_scan'),
                'deleting a scan keeps the diary entry');

-- Signed-out callers
set role anon;
select set_config('request.jwt.claims', '', false);
select tests.rejects($$select * from public.ai_quota('food_scan')$$, 'signed-out visitors cannot read quotas');
select tests.rejects($$select count(*) from public.food_scans$$, 'signed-out visitors cannot read scans');

-- Cost tracking
reset role;
set role service_role;
insert into public.food_scans (user_id, image_path, status, model, input_tokens, output_tokens, cost_usd, created_at) values
  ('11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111/c1.jpg', 'completed', 'claude-opus-5-5', 2000, 1000, 0.028, '2026-11-05'),
  ('11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111/c2.jpg', 'failed',    'claude-opus-5-5', 2000,  500, 0.018, '2026-11-06'),
  ('22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222/c3.jpg', 'completed', 'claude-opus-5-5', 1800, 1500, 0.0372, '2026-11-20'),
  ('22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222/c4.jpg', 'failed',    null,              null, null, null, '2026-11-21');
select tests.rejects($$insert into public.food_scans (user_id, image_path, input_tokens) values ('11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111/bad.jpg', -1)$$,
                     'token counts cannot be negative');
reset role;
select tests.ok((select scans = 2 and failed = 2 and users = 2 and input_tokens = 5800 and output_tokens = 3000
                        and cost_usd = 0.08 and avg_cost_per_call_usd = 0.0277
                   from reports.ai_scan_costs_by_month where month = '2026-11-01'),
                'the monthly report adds up scans, failures, tokens and cost');
select tests.ok((select cost_usd = 0.05 and scans = 1 and failed = 1 from reports.ai_scan_costs_by_user
                  where month = '2026-11-01' and user_id = '11111111-1111-1111-1111-111111111111'),
                'the per-user report shows each user''s cost');
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111"}', false);
select tests.rejects($$select * from reports.ai_scan_costs_by_month$$, 'users cannot read the cost reports');
select tests.rejects($$select * from reports.ai_scan_costs_by_user$$, 'users cannot read other users'' costs');
select tests.rejects($$update public.food_scans set cost_usd = 0$$, 'users cannot change recorded costs');

\echo 'All scanner tests passed.'
