-- Phase 7.1: Premium meal planner.
--
-- The app builds a plan from the built-in food library to fit the user's targets (rule-based,
-- no AI) and saves it with save_meal_plan(). The function:
--   * needs Premium (require_premium), on top of the meal plan trigger from 20261218000000;
--   * runs as the user (security invoker), so RLS limits it to foods the user can see and to
--     the user's own rows;
--   * takes only food ids and servings, and computes every value from the foods table, so a
--     saved plan always matches the library at the time it was saved;
--   * writes the plan and all its meals in one transaction (no half-saved plans).
--
-- Each meal is one meal_plan_items row; `ingredients` holds the foods with their servings and
-- values, so a meal can later be logged to the diary food by food.

create or replace function public.save_meal_plan(p_name text, p_preferences jsonb, p_meals jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user  uuid := (select auth.uid());
  v_goal  public.fitness_goals%rowtype;
  v_plan  uuid;
  v_meal  jsonb;
  v_part  jsonb;
  v_food  public.foods%rowtype;
  v_serv  numeric;
  v_ingr  jsonb;
  v_kcal  numeric;
  v_prot  numeric;
  v_carb  numeric;
  v_fat   numeric;
begin
  if v_user is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  perform public.require_premium();

  if p_meals is null or jsonb_typeof(p_meals) <> 'array' or jsonb_array_length(p_meals) not between 1 and 56 then
    raise exception 'a plan needs 1 to 56 meals' using errcode = '22023';
  end if;

  select * into v_goal from public.fitness_goals g where g.user_id = v_user and g.is_active;
  if not found then
    raise exception 'set a goal first' using errcode = '22023';
  end if;

  insert into public.meal_plans (user_id, name, goal_type, calorie_target, protein_g, preferences, source, is_saved)
  values (v_user, trim(p_name), v_goal.goal_type, v_goal.calorie_target, v_goal.protein_g,
          coalesce(p_preferences, '{}'::jsonb), 'system', true)
  returning id into v_plan;

  for v_meal in select * from jsonb_array_elements(p_meals) loop
    if jsonb_typeof(v_meal -> 'foods') <> 'array' or jsonb_array_length(v_meal -> 'foods') not between 1 and 8 then
      raise exception 'each meal needs 1 to 8 foods' using errcode = '22023';
    end if;
    v_ingr := '[]'::jsonb;
    v_kcal := 0; v_prot := 0; v_carb := 0; v_fat := 0;

    for v_part in select * from jsonb_array_elements(v_meal -> 'foods') loop
      v_serv := (v_part ->> 'servings')::numeric;
      if v_serv is null or v_serv <= 0 or v_serv > 20 then
        raise exception 'servings must be between 0 and 20' using errcode = '22023';
      end if;
      -- RLS: only built-in foods and the user's own foods are visible here.
      select * into v_food from public.foods f where f.id = (v_part ->> 'food_id')::uuid;
      if not found then
        raise exception 'unknown food' using errcode = '22023';
      end if;
      v_ingr := v_ingr || jsonb_build_object(
        'food_id', v_food.id,
        'name', v_food.name,
        'servings', v_serv,
        'serving_label', v_food.serving_label,
        'serving_grams', v_food.serving_grams,
        'calories', round(v_food.calories * v_serv, 1),
        'protein_g', round(v_food.protein_g * v_serv, 1),
        'carbs_g', round(v_food.carbs_g * v_serv, 1),
        'fat_g', round(v_food.fat_g * v_serv, 1)
      );
      v_kcal := v_kcal + round(v_food.calories * v_serv, 1);
      v_prot := v_prot + round(v_food.protein_g * v_serv, 1);
      v_carb := v_carb + round(v_food.carbs_g * v_serv, 1);
      v_fat  := v_fat  + round(v_food.fat_g * v_serv, 1);
    end loop;

    insert into public.meal_plan_items
      (meal_plan_id, day_index, meal_type, position, name, ingredients, serving_description,
       calories, protein_g, carbs_g, fat_g)
    values
      (v_plan, coalesce((v_meal ->> 'day_index')::smallint, 0), (v_meal ->> 'meal_type')::public.meal_type,
       coalesce((v_meal ->> 'position')::smallint, 0), trim(v_meal ->> 'name'), v_ingr,
       jsonb_array_length(v_ingr) || case when jsonb_array_length(v_ingr) = 1 then ' food' else ' foods' end,
       v_kcal, v_prot, v_carb, v_fat);
  end loop;

  return v_plan;
end;
$$;
revoke execute on function public.save_meal_plan(text, jsonb, jsonb) from public, anon;
grant execute on function public.save_meal_plan(text, jsonb, jsonb) to authenticated;
