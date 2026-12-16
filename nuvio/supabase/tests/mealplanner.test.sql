-- Tests for the Premium meal planner (save_meal_plan). Run with scripts/test-db.sh.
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
grant execute on all functions in schema tests to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'aina@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com');
insert into public.fitness_goals (user_id, goal_type, activity_level, experience_level, calorie_target, protein_g, carbs_g, fat_g) values
  ('11111111-1111-1111-1111-111111111111', 'build_muscle', 'moderate', 'beginner', 2400, 140, 290, 67),
  ('22222222-2222-2222-2222-222222222222', 'lose_fat', 'light', 'beginner', 1800, 130, 180, 60);
insert into public.foods (id, owner_id, name, serving_label, serving_grams, calories, protein_g, carbs_g, fat_g, source) values
  ('eeeeeeee-0000-0000-0000-00000000000b', '22222222-2222-2222-2222-222222222222', 'Ben''s shake', '1 glass', 300, 320, 30, 30, 8, 'user');

create table tests.ids (key text primary key, id uuid);
insert into tests.ids select 'rice', id from public.foods where owner_id is null and name = 'Nasi putih (white rice, cooked)';
insert into tests.ids select 'chicken', id from public.foods where owner_id is null and name = 'Chicken breast, cooked, skinless';
insert into tests.ids select 'oats', id from public.foods where owner_id is null and name = 'Oats, rolled, dry';
grant select, insert on tests.ids to authenticated;

-- A two-meal plan: breakfast (1 x oats) and lunch (1.5 x rice, 2 x chicken breast).
create function tests.sample_meals() returns jsonb language sql as $$
  select jsonb_build_array(
    jsonb_build_object('day_index', 0, 'meal_type', 'breakfast', 'position', 0, 'name', 'Oats',
      'foods', jsonb_build_array(jsonb_build_object('food_id', (select id from tests.ids where key = 'oats'), 'servings', 1))),
    jsonb_build_object('day_index', 0, 'meal_type', 'lunch', 'position', 0, 'name', 'Chicken and rice',
      'foods', jsonb_build_array(
        jsonb_build_object('food_id', (select id from tests.ids where key = 'rice'), 'servings', 1.5),
        jsonb_build_object('food_id', (select id from tests.ids where key = 'chicken'), 'servings', 2),
        -- The client's numbers are ignored: values come from the food table.
        jsonb_build_object('food_id', (select id from tests.ids where key = 'chicken'), 'servings', 0.5, 'calories', 1)))
  )
$$;
grant execute on function tests.sample_meals() to authenticated;

-- ---------------------------------------------------------------------------
-- Free accounts cannot save
-- ---------------------------------------------------------------------------
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.fails($$select public.save_meal_plan('Plan', '{}', tests.sample_meals())$$, 'NV403', 'a Free account cannot save a meal plan');
select tests.ok((select count(*) = 0 from public.meal_plans), 'nothing was saved');

-- ---------------------------------------------------------------------------
-- Premium saves, values computed on the server
-- ---------------------------------------------------------------------------
reset role;
select nuvio_admin.grant_premium('aina@example.com', 30);
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
insert into tests.ids select 'plan', public.save_meal_plan('  Lean bulk day  ', '{"days":1,"diet":"any","snacks":false}', tests.sample_meals());

select tests.ok((select name = 'Lean bulk day' and source = 'system' and is_saved and goal_type = 'build_muscle'
                        and calorie_target = 2400 and protein_g = 140 and preferences ->> 'diet' = 'any'
                 from public.meal_plans), 'the plan is saved with the user''s current goal and targets');
select tests.ok((select count(*) = 2 from public.meal_plan_items), 'one row per meal');
select tests.ok((select calories = 150 and protein_g = 5.3 and serving_description = '1 food'
                 from public.meal_plan_items where meal_type = 'breakfast'), 'breakfast values come from the food table');
-- 1.5 x 195 + 2 x 165 + 0.5 x 165 = 292.5 + 330 + 82.5
select tests.ok((select calories = 705 and protein_g = 6 + 62 + 15.5 and jsonb_array_length(ingredients) = 3
                 from public.meal_plan_items where meal_type = 'lunch'), 'lunch totals add up from the foods, ignoring client numbers');
select tests.ok((select (ingredients -> 0 ->> 'name') = 'Nasi putih (white rice, cooked)' and (ingredients -> 0 ->> 'servings')::numeric = 1.5
                        and (ingredients -> 0 ->> 'calories')::numeric = 292.5
                 from public.meal_plan_items where meal_type = 'lunch'), 'each food is stored with its servings and values');

-- Bad input is rejected and leaves nothing behind
select tests.fails($$select public.save_meal_plan('Empty', '{}', '[]')$$, '22023', 'a plan needs at least one meal');
select tests.fails($$select public.save_meal_plan('Bad', '{}', jsonb_build_array(jsonb_build_object('meal_type', 'lunch', 'name', 'x',
                     'foods', jsonb_build_array(jsonb_build_object('food_id', (select id from tests.ids where key = 'rice'), 'servings', 0)))))$$,
                   '22023', 'servings must be positive');
select tests.fails($$select public.save_meal_plan('Bad', '{}', jsonb_build_array(jsonb_build_object('meal_type', 'lunch', 'name', 'x',
                     'foods', jsonb_build_array(jsonb_build_object('food_id', 'eeeeeeee-0000-0000-0000-00000000000b', 'servings', 1)))))$$,
                   '22023', 'another user''s private food cannot be used');
select tests.fails($$select public.save_meal_plan('', '{}', tests.sample_meals())$$, '23514', 'a plan needs a name');
select tests.ok((select count(*) = 1 from public.meal_plans) and (select count(*) = 2 from public.meal_plan_items),
                'failed saves leave no half-saved plans');

-- Unlimited saved plans
select public.save_meal_plan('Plan ' || n, '{}', tests.sample_meals()) from generate_series(2, 6) n;
select tests.ok((select count(*) = 6 from public.meal_plans), 'Premium can save many plans');

-- Ben sees none of it
select tests.as_user('22222222-2222-2222-2222-222222222222');
select tests.ok((select count(*) = 0 from public.meal_plans) and (select count(*) = 0 from public.meal_plan_items),
                'another user sees none of Aina''s plans');

-- ---------------------------------------------------------------------------
-- Premium ends: plans kept and readable, no new ones, can still delete
-- ---------------------------------------------------------------------------
reset role;
select nuvio_admin.end_premium('aina@example.com');
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.ok((select count(*) = 6 from public.meal_plans) and (select count(*) = 12 from public.meal_plan_items),
                'all saved plans are kept after Premium ends');
select tests.fails($$select public.save_meal_plan('After', '{}', tests.sample_meals())$$, 'NV403', 'no new plans after Premium ends');
delete from public.meal_plans where name = 'Plan 6';
select tests.ok((select count(*) = 5 from public.meal_plans) and (select count(*) = 10 from public.meal_plan_items),
                'a saved plan can still be deleted (its meals go with it)');

-- Logging a planned meal to the diary is ordinary diary use (Free)
insert into public.food_diary_entries (user_id, logged_on, meal_type, food_id, name, servings, calories, protein_g, source)
select '11111111-1111-1111-1111-111111111111', current_date, 'lunch', (i ->> 'food_id')::uuid, i ->> 'name',
       (i ->> 'servings')::numeric, (i ->> 'calories')::numeric, (i ->> 'protein_g')::numeric, 'meal_plan'
from public.meal_plan_items m, jsonb_array_elements(m.ingredients) i
where m.meal_plan_id = (select id from tests.ids where key = 'plan') and m.meal_type = 'lunch';
select tests.ok((select count(*) = 3 and sum(calories) = 705 from public.food_diary_entries where source = 'meal_plan'),
                'a saved meal can be logged to the diary after Premium ends');

set role anon;
select tests.fails($$select public.save_meal_plan('x', '{}', '[]')$$, '42501', 'signed-out visitors cannot call save_meal_plan');

\echo 'All meal planner tests passed.'
