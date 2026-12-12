-- Tests for the food library, food search, the diary and copy_meal. Run with scripts/test-db.sh.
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
create function tests.first_hit(q text) returns text language sql as $$
  select name from public.search_foods(q) limit 1
$$;
grant execute on all functions in schema tests to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'aina@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com');

create table tests.ids (key text primary key, id uuid);
grant all on tests.ids to authenticated;

set role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111"}', false);

-- Library
select tests.ok((select count(*) >= 90 from public.foods where owner_id is null and source = 'system'), 'built-in food library is visible');
select tests.ok((select count(*) >= 40 from public.foods where owner_id is null and name ~* '^(nasi|roti|mee|teh|kopi|ayam|satay|kuih|laksa|char|murtabak|ikan|telur|tauhu|tempe|karipap|pisang|keropok|apam|popiah|pau|cendol|ais|milo|sirap|air|bubur|dhal|thosai|chapati|bihun|curry|asam|wantan|kuey|yong|rendang|kangkung)'),
                'library includes Malaysian dishes and drinks');
select tests.ok(not exists (
  select 1 from public.foods where owner_id is null
    and abs(4 * protein_g + 4 * carbs_g + 9 * fat_g - calories) > greatest(25, 0.15 * calories)),
  'built-in calories agree with their protein, carbs and fat');
select tests.ok(not exists (select 1 from public.foods where owner_id is null and serving_label = '100 g' and serving_grams is distinct from 100),
                'built-in servings are consistent');
select tests.rejects($$insert into public.foods (owner_id, name, calories, source) values (null, 'Fake food', 100, 'system')$$,
                     'users cannot add to the built-in library');
update public.foods set calories = 1 where owner_id is null;
select tests.ok(not exists (select 1 from public.foods where owner_id is null and calories = 1), 'users cannot edit built-in foods');

-- Custom food
with x as (
  insert into public.foods (owner_id, name, brand, serving_label, serving_grams, calories, protein_g, carbs_g, fat_g)
  values ('11111111-1111-1111-1111-111111111111', 'Mak''s sambal sotong', 'Home', '1 serving (120 g)', 120, 260, 18, 12, 15)
  returning id)
insert into tests.ids select 'aina_food', id from x;
select tests.rejects($$insert into public.foods (owner_id, name, calories) values ('22222222-2222-2222-2222-222222222222', 'For Ben', 10)$$,
                     'users cannot create foods for someone else');

-- Search
select tests.ok(tests.first_hit('nasi lemak') like 'Nasi lemak%', 'search finds a dish by name');
select tests.ok(exists (select 1 from public.search_foods('goreng mee') where name like 'Mee goreng%'), 'search matches words in any order');
select tests.ok(exists (select 1 from public.search_foods('NASI   lemak') where name like 'Nasi lemak%'), 'search ignores case and extra spaces');
select tests.ok(exists (select 1 from public.search_foods('nasi lemk') where name like 'Nasi lemak%'), 'search tolerates a typo');
select tests.ok(exists (select 1 from public.search_foods('fried rice') where name like 'Nasi goreng%'), 'search finds English words in names');
select tests.ok(exists (select 1 from public.search_foods('home') where name = 'Mak''s sambal sotong'), 'search looks at the brand');
select tests.ok(tests.first_hit('sambal') = 'Mak''s sambal sotong', 'own foods come before built-in matches');
select tests.ok((select count(*) = 0 from public.search_foods('   ')), 'empty search returns nothing');
select tests.ok((select count(*) = 0 from public.search_foods('%')), 'wildcards are treated as text');
select tests.ok((select count(*) = 0 from public.search_foods('_')), 'underscore is treated as text');
select tests.ok((select count(*) <= 5 from public.search_foods('a', 5)), 'search respects the limit');
select tests.ok((select count(*) <= 50 from public.search_foods('a', 1000)), 'search caps the limit at 50');

-- Diary
insert into public.food_diary_entries (user_id, logged_on, meal_type, food_id, name, servings, serving_label, serving_grams,
                                       calories, protein_g, carbs_g, fat_g, source)
select '11111111-1111-1111-1111-111111111111', '2026-12-10', 'breakfast', id, name, 1.5, serving_label, serving_grams,
       calories * 1.5, protein_g * 1.5, carbs_g * 1.5, fat_g * 1.5, 'search'
from public.foods where name = 'Roti canai (plain)';
insert into public.food_diary_entries (user_id, logged_on, meal_type, food_id, name, servings, serving_label, serving_grams,
                                       calories, protein_g, carbs_g, fat_g, source)
select '11111111-1111-1111-1111-111111111111', '2026-12-10', 'breakfast', id, name, 1, serving_label, serving_grams,
       calories, protein_g, carbs_g, fat_g, 'search'
from public.foods where name = 'Teh tarik';
insert into public.food_diary_entries (user_id, logged_on, meal_type, food_id, name, servings, calories, protein_g, carbs_g, fat_g, source)
values ('11111111-1111-1111-1111-111111111111', '2026-12-10', 'dinner', (select id from tests.ids where key = 'aina_food'),
        'Mak''s sambal sotong', 1, 260, 18, 12, 15, 'search');
insert into public.food_diary_entries (user_id, logged_on, meal_type, name, calories)
values ('11111111-1111-1111-1111-111111111111', '2026-12-10', 'snack', 'Quick add', 150);

select tests.ok((select calories = round(302 * 1.5 + 181 + 260 + 150) and entry_count = 4 and protein_g = 9 + 4 + 18
                 from public.daily_nutrition where logged_on = '2026-12-10'), 'daily totals add up all entries');
select tests.rejects($$insert into public.food_diary_entries (user_id, logged_on, meal_type, name, servings, calories)
                       values ('11111111-1111-1111-1111-111111111111', '2026-12-10', 'snack', 'Zero', 0, 10)$$,
                     'servings must be more than zero');
select tests.rejects($$insert into public.food_diary_entries (user_id, logged_on, meal_type, name, calories, serving_label)
                       values ('11111111-1111-1111-1111-111111111111', '2026-12-10', 'snack', 'Bad label', 10, '')$$,
                     'serving label cannot be empty');
select tests.rejects($$insert into public.food_diary_entries (user_id, logged_on, meal_type, name, calories)
                       values ('22222222-2222-2222-2222-222222222222', '2026-12-10', 'snack', 'For Ben', 10)$$,
                     'users cannot log food for someone else');

-- Editing an entry
update public.food_diary_entries set servings = 2, calories = 604, protein_g = 12, carbs_g = 76, fat_g = 28
where logged_on = '2026-12-10' and name = 'Roti canai (plain)';
select tests.ok((select calories = 604 + 181 + 260 + 150 from public.daily_nutrition where logged_on = '2026-12-10'),
                'totals follow an edited entry');

-- Copy a meal
select tests.ok(public.copy_meal('2026-12-10', 'breakfast', '2026-12-11', 'lunch') = 2, 'copy_meal reports how many entries it copied');
select tests.ok((select count(*) = 2 and sum(calories) = 604 + 181 from public.food_diary_entries
                 where logged_on = '2026-12-11' and meal_type = 'lunch'), 'copied entries keep their values');
select tests.ok((select bool_and(serving_label is not null) from public.food_diary_entries where logged_on = '2026-12-11'),
                'copied entries keep their serving');
select tests.rejects($$select public.copy_meal('2026-12-10', 'breakfast', '2026-12-10', 'breakfast')$$, 'cannot copy a meal onto itself');
select tests.ok(public.copy_meal('2026-12-01', 'lunch', '2026-12-12', 'lunch') = 0, 'copying an empty meal copies nothing');

-- History survives library changes
update public.foods set calories = 999 where id = (select id from tests.ids where key = 'aina_food');
select tests.ok((select calories = 260 from public.food_diary_entries where name = 'Mak''s sambal sotong'), 'editing a food does not change logged entries');
delete from public.foods where id = (select id from tests.ids where key = 'aina_food');
select tests.ok((select food_id is null and calories = 260 from public.food_diary_entries where name = 'Mak''s sambal sotong'),
                'deleting a food keeps logged entries');

-- A second custom food for the isolation checks below
with x as (
  insert into public.foods (owner_id, name, calories) values ('11111111-1111-1111-1111-111111111111', 'Aina secret smoothie', 210)
  returning id)
insert into tests.ids select 'aina_food2', id from x;

-- Ben
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222"}', false);
select tests.ok((select count(*) = 0 from public.food_diary_entries), 'Ben sees none of Aina''s diary');
select tests.ok((select count(*) = 0 from public.daily_nutrition), 'Ben sees none of Aina''s daily totals');
select tests.ok(not exists (select 1 from public.foods where owner_id is not null), 'Ben cannot see Aina''s foods');
select tests.ok(not exists (select 1 from public.search_foods('smoothie')), 'Ben cannot find Aina''s foods by search');
select tests.rejects($$insert into public.food_diary_entries (user_id, logged_on, meal_type, food_id, name, calories)
                       values ('22222222-2222-2222-2222-222222222222', '2026-12-10', 'lunch',
                               (select id from tests.ids where key = 'aina_food2'), 'Stolen', 210)$$,
                     'Ben cannot log Aina''s private food');
select tests.ok(public.copy_meal('2026-12-10', 'breakfast', '2026-12-13', 'breakfast') = 0, 'Ben cannot copy Aina''s meals');
update public.food_diary_entries set calories = 1;
delete from public.food_diary_entries;
update public.foods set name = 'Hacked' where id = (select id from tests.ids where key = 'aina_food2');
insert into public.food_diary_entries (user_id, logged_on, meal_type, name, calories)
values ('22222222-2222-2222-2222-222222222222', '2026-12-10', 'lunch', 'Ben lunch', 500);
select tests.ok((select calories = 500 and entry_count = 1 from public.daily_nutrition), 'Ben''s totals are his own');

select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111"}', false);
select tests.ok((select count(*) = 6 from public.food_diary_entries), 'Ben could not change or delete Aina''s entries');
select tests.ok((select calories = 604 + 181 + 260 + 150 from public.daily_nutrition where logged_on = '2026-12-10'),
                'Aina''s totals are unchanged');
select tests.ok((select name = 'Aina secret smoothie' from public.foods where id = (select id from tests.ids where key = 'aina_food2')),
                'Ben could not rename Aina''s food');

-- Signed-out callers
set role anon;
select set_config('request.jwt.claims', '', false);
select tests.rejects($$select count(*) from public.foods$$, 'signed-out visitors cannot read the food library');
select tests.rejects($$select * from public.search_foods('nasi')$$, 'signed-out visitors cannot search foods');
select tests.rejects($$select public.copy_meal('2026-12-10', 'breakfast', '2026-12-11', 'lunch')$$, 'signed-out visitors cannot copy meals');

\echo 'All nutrition tests passed.'
