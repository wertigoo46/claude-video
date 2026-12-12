-- Phase 5: nutrition tracker.
-- 1. Diary entries remember the serving they were logged with, and may only use foods the user
--    can see (built-in or their own) and the user's own scans.
-- 2. search_foods: word search with typo tolerance (trigram), built-in and own foods only.
-- 3. copy_meal: copies one meal of one day to another meal or day, in one transaction.
-- 4. The built-in food library: Malaysian dishes and drinks plus everyday foods. Values are
--    typical per-serving figures; stall and home portions vary, and the app says so.

-- ---------------------------------------------------------------------------
-- 1. Diary entries
-- ---------------------------------------------------------------------------
alter table public.food_diary_entries
  add column serving_label text check (char_length(serving_label) between 1 and 40),
  add column serving_grams numeric(7, 1) check (serving_grams > 0);

create or replace function public.food_diary_check_refs()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.food_id is not null and not exists (
    select 1 from public.foods f where f.id = new.food_id and (f.owner_id is null or f.owner_id = new.user_id)
  ) then
    raise exception 'unknown food' using errcode = '42501';
  end if;
  if new.scan_id is not null and not exists (
    select 1 from public.food_scans s where s.id = new.scan_id and s.user_id = new.user_id
  ) then
    raise exception 'unknown scan' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger food_diary_entries_refs before insert or update on public.food_diary_entries
  for each row execute function public.food_diary_check_refs();

-- One built-in food per name, so the library can be extended safely later.
create unique index foods_builtin_name on public.foods (lower(name)) where owner_id is null;

-- ---------------------------------------------------------------------------
-- 2. Food search (SECURITY INVOKER: Row Level Security applies as usual)
-- ---------------------------------------------------------------------------
-- Every word must appear in the name or brand ("goreng mee" finds "Mee goreng"), or the name
-- must be close to the query (typos such as "nasi lemk"). Names starting with the query come
-- first, then the user's own foods, then the closest matches.
create or replace function public.search_foods(p_query text, p_limit integer default 30)
returns setof public.foods
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  q text := lower(btrim(regexp_replace(coalesce(p_query, ''), '\s+', ' ', 'g')));
  words text[];
begin
  if char_length(q) = 0 then
    return;
  end if;
  q := left(q, 60);
  words := string_to_array(replace(replace(replace(q, '\', '\\'), '%', '\%'), '_', '\_'), ' ');

  return query
  select f.*
  from public.foods f
  where (f.owner_id is null or f.owner_id = auth.uid())
    and (
      not exists (
        select 1 from unnest(words) w
        where lower(f.name || ' ' || coalesce(f.brand, '')) not like '%' || w || '%'
      )
      or extensions.word_similarity(q, lower(f.name)) >= 0.5
    )
  order by
    lower(f.name) like replace(replace(replace(q, '\', '\\'), '%', '\%'), '_', '\_') || '%' desc,
    f.owner_id is not null desc,
    extensions.word_similarity(q, lower(f.name)) desc,
    f.name
  limit least(greatest(coalesce(p_limit, 30), 1), 50);
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Copy a meal
-- ---------------------------------------------------------------------------
-- Copies the user's entries of (p_from_date, p_from_meal) to (p_to_date, p_to_meal).
-- Returns how many entries were copied.
create or replace function public.copy_meal(
  p_from_date date,
  p_from_meal public.meal_type,
  p_to_date   date,
  p_to_meal   public.meal_type
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  n integer;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if p_from_date = p_to_date and p_from_meal = p_to_meal then
    raise exception 'pick a different day or meal' using errcode = '22023';
  end if;

  insert into public.food_diary_entries
    (user_id, logged_on, meal_type, food_id, scan_id, name, servings, serving_label, serving_grams,
     calories, protein_g, carbs_g, fat_g, source)
  select uid, p_to_date, p_to_meal, food_id, scan_id, name, servings, serving_label, serving_grams,
         calories, protein_g, carbs_g, fat_g, source
  from public.food_diary_entries
  where user_id = uid and logged_on = p_from_date and meal_type = p_from_meal
  order by created_at;
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke execute on function public.search_foods from public, anon;
revoke execute on function public.copy_meal from public, anon;
grant execute on function public.search_foods to authenticated;
grant execute on function public.copy_meal to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Built-in food library (values per serving)
-- ---------------------------------------------------------------------------
insert into public.foods (owner_id, name, serving_label, serving_grams, calories, protein_g, carbs_g, fat_g, source)
select null, v.name, v.serving_label, v.serving_grams, v.calories, v.protein_g, v.carbs_g, v.fat_g, 'system'
from (values
  ('Nasi lemak (with egg, sambal, anchovies, peanuts)', '1 packet (250 g)', 250, 493, 14, 62, 21),
  ('Nasi lemak with fried chicken', '1 plate (380 g)', 380, 775, 33, 75, 38),
  ('Nasi goreng kampung (fried rice)', '1 plate (300 g)', 300, 558, 18, 72, 22),
  ('Nasi goreng pattaya (fried rice in omelette)', '1 plate (350 g)', 350, 652, 25, 75, 28),
  ('Nasi ayam (chicken rice, roasted)', '1 plate (350 g)', 350, 597, 27, 75, 21),
  ('Nasi kandar (rice, fried chicken, curry, vegetables)', '1 plate (450 g)', 450, 845, 35, 95, 36),
  ('Nasi campur (rice, 2 vegetables, 1 meat)', '1 plate (400 g)', 400, 645, 25, 80, 25),
  ('Nasi briyani ayam (chicken biryani)', '1 plate (400 g)', 400, 740, 32, 90, 28),
  ('Nasi putih (white rice, cooked)', '1 cup (150 g)', 150, 195, 4, 43, 0.4),
  ('Brown rice, cooked', '1 cup (150 g)', 150, 166, 3.9, 34.5, 1.4),
  ('Bubur ayam (chicken porridge)', '1 bowl (400 g)', 400, 279, 14, 40, 7),
  ('Roti canai (plain)', '1 piece (95 g)', 95, 302, 6, 38, 14),
  ('Roti telur', '1 piece (130 g)', 130, 388, 12, 40, 20),
  ('Dhal curry', '1 small bowl (100 g)', 100, 111, 6, 15, 3),
  ('Murtabak ayam', '1 serving (200 g)', 200, 520, 22, 45, 28),
  ('Thosai (plain)', '1 piece (90 g)', 90, 179, 4.5, 30, 4.5),
  ('Chapati', '1 piece (60 g)', 60, 182, 5, 28, 5.5),
  ('Mee goreng mamak (fried noodles)', '1 plate (300 g)', 300, 597, 18, 75, 25),
  ('Char kuey teow', '1 plate (320 g)', 320, 738, 23, 76, 38),
  ('Bihun goreng (fried rice vermicelli)', '1 plate (280 g)', 280, 446, 12, 68, 14),
  ('Curry laksa', '1 bowl (550 g)', 550, 591, 23, 55, 31),
  ('Asam laksa', '1 bowl (550 g)', 550, 431, 22, 70, 7),
  ('Mee rebus', '1 bowl (500 g)', 500, 561, 20, 82, 17),
  ('Wantan mee (dry)', '1 plate (350 g)', 350, 413, 18, 56, 13),
  ('Kuey teow soup', '1 bowl (450 g)', 450, 326, 18, 50, 6),
  ('Yong tau foo soup (7 pieces)', '1 bowl (450 g)', 450, 297, 20, 25, 13),
  ('Ayam goreng (fried chicken)', '1 piece (120 g)', 120, 312, 24, 9, 20),
  ('Ayam masak merah', '1 serving (150 g)', 150, 281, 22, 10, 17),
  ('Rendang daging (beef rendang)', '1 serving (100 g)', 100, 262, 19, 6, 18),
  ('Satay ayam (chicken satay, no sauce)', '5 sticks (125 g)', 125, 237, 22, 8, 13),
  ('Satay peanut sauce', '2 tbsp (40 g)', 40, 103, 3, 7, 7),
  ('Ikan bakar (grilled fish)', '1 piece (150 g)', 150, 222, 30, 3, 10),
  ('Kangkung belacan', '1 serving (100 g)', 100, 95, 3, 5, 7),
  ('Telur mata (fried egg)', '1 egg (55 g)', 55, 100, 6.5, 0.4, 8),
  ('Tauhu goreng (fried tofu)', '1 piece (60 g)', 60, 129, 9, 3, 9),
  ('Tempe goreng (fried tempeh)', '3 pieces (60 g)', 60, 211, 12, 6, 15.5),
  ('Roti bakar kaya butter (kaya toast)', '2 slices (80 g)', 80, 302, 6, 38, 14),
  ('Karipap (curry puff)', '1 piece (60 g)', 60, 193, 3.5, 20, 11),
  ('Pisang goreng (banana fritter)', '1 piece (60 g)', 60, 161, 1.5, 22, 7.5),
  ('Keropok lekor', '5 pieces (100 g)', 100, 271, 10, 32, 11.5),
  ('Kuih lapis', '1 piece (40 g)', 40, 110, 0.8, 20, 3),
  ('Apam balik', '1 piece (80 g)', 80, 258, 6, 36, 10),
  ('Popiah (fresh spring roll)', '1 roll (120 g)', 120, 189, 6, 30, 5),
  ('Pau ayam (chicken bun)', '1 piece (90 g)', 90, 222, 9, 33, 6),
  ('Cendol', '1 bowl (300 g)', 300, 405, 3, 60, 17),
  ('Ais kacang (ABC)', '1 bowl (350 g)', 350, 303, 4, 65, 3),
  ('Teh tarik', '1 glass (250 ml)', null, 181, 4, 30, 5),
  ('Teh tarik kurang manis (less sugar)', '1 glass (250 ml)', null, 122, 3.5, 18, 4),
  ('Teh O (tea with sugar)', '1 glass (250 ml)', null, 76, 0, 19, 0),
  ('Kopi (coffee with condensed milk)', '1 glass (250 ml)', null, 161, 3, 26, 5),
  ('Kopi O (black coffee with sugar)', '1 glass (250 ml)', null, 76, 0.3, 19, 0),
  ('Milo ais (iced Milo)', '1 glass (300 ml)', null, 222, 6, 36, 6),
  ('Sirap bandung (rose syrup milk)', '1 glass (300 ml)', null, 208, 3, 40, 4),
  ('Air kelapa (coconut water)', '1 glass (250 ml)', null, 50, 0.5, 11, 0.5),
  ('Isotonic drink', '1 can (325 ml)', null, 80, 0, 20, 0),
  ('Chicken breast, cooked, skinless', '100 g', 100, 165, 31, 0, 3.6),
  ('Chicken thigh, cooked, skinless', '100 g', 100, 209, 26, 0, 10.9),
  ('Egg, boiled', '1 large (50 g)', 50, 72, 6.3, 0.4, 4.8),
  ('Egg white', '1 large (33 g)', 33, 17, 3.6, 0.2, 0.1),
  ('Beef, lean, cooked', '100 g', 100, 250, 26, 0, 15),
  ('Salmon, cooked', '100 g', 100, 206, 22, 0, 12.4),
  ('Tuna, canned in water, drained', '100 g', 100, 116, 26, 0, 1),
  ('Ikan kembung (mackerel), grilled', '100 g', 100, 202, 19, 0, 14),
  ('Prawns, cooked', '100 g', 100, 99, 24, 0.2, 0.3),
  ('Tofu, firm', '100 g', 100, 144, 15.5, 3, 8.5),
  ('Oats, rolled, dry', '40 g', 40, 150, 5.3, 27, 2.7),
  ('Wholemeal bread', '1 slice (35 g)', 35, 85, 4, 14, 1.2),
  ('White bread', '1 slice (30 g)', 30, 80, 2.7, 15, 1),
  ('Pasta, cooked', '1 cup (140 g)', 140, 220, 8, 43, 1.3),
  ('Potato, boiled', '1 medium (170 g)', 170, 148, 3.2, 34, 0.2),
  ('Sweet potato, baked', '1 medium (130 g)', 130, 117, 2.6, 27, 0.2),
  ('Banana', '1 medium (118 g)', 118, 105, 1.3, 27, 0.4),
  ('Apple', '1 medium (180 g)', 180, 95, 0.5, 25, 0.3),
  ('Orange', '1 medium (130 g)', 130, 62, 1.2, 15.4, 0.2),
  ('Papaya', '1 cup (145 g)', 145, 62, 0.7, 15.7, 0.4),
  ('Watermelon', '1 cup (150 g)', 150, 46, 0.9, 11.5, 0.2),
  ('Mango', '1 cup (165 g)', 165, 99, 1.4, 24.7, 0.6),
  ('Durian', '100 g', 100, 147, 1.5, 27, 5.3),
  ('Dates (kurma)', '3 pieces (30 g)', 30, 85, 0.7, 22.5, 0.1),
  ('Broccoli, cooked', '1 cup (156 g)', 156, 55, 3.7, 11, 0.6),
  ('Mixed salad greens', '1 bowl (100 g)', 100, 20, 1.3, 3.5, 0.2),
  ('Avocado', '1/2 fruit (100 g)', 100, 160, 2, 8.5, 14.7),
  ('Milk, full cream', '1 glass (250 ml)', null, 150, 8, 12, 8),
  ('Milk, low fat', '1 glass (250 ml)', null, 105, 8.5, 12.5, 2.5),
  ('Soy milk, unsweetened', '1 glass (250 ml)', null, 85, 7, 4, 4.5),
  ('Greek yogurt, plain, non-fat', '1 tub (170 g)', 170, 100, 17, 6, 0.7),
  ('Cheddar cheese', '1 slice (20 g)', 20, 80, 5, 0.3, 6.6),
  ('Whey protein powder', '1 scoop (30 g)', 30, 120, 24, 3, 1.5),
  ('Peanut butter', '1 tbsp (16 g)', 16, 95, 3.5, 3.5, 8),
  ('Almonds', '30 g', 30, 174, 6.4, 6.5, 15),
  ('Peanuts, roasted', '30 g', 30, 175, 7.5, 5, 14.5),
  ('Olive oil', '1 tbsp (14 g)', 14, 120, 0, 0, 14),
  ('Cooking oil (palm)', '1 tbsp (14 g)', 14, 124, 0, 0, 14),
  ('Butter', '1 tbsp (14 g)', 14, 100, 0.1, 0, 11.3),
  ('Honey', '1 tbsp (21 g)', 21, 64, 0.1, 17, 0),
  ('Sugar', '1 tsp (4 g)', 4, 16, 0, 4, 0),
  ('Black coffee (no sugar)', '1 cup (250 ml)', null, 2, 0.3, 0, 0),
  ('Cola soft drink', '1 can (320 ml)', null, 136, 0, 34, 0),
  ('Orange juice', '1 glass (250 ml)', null, 112, 1.7, 26, 0.5)
) as v (name, serving_label, serving_grams, calories, protein_g, carbs_g, fat_g)
on conflict (lower(name)) where owner_id is null do nothing;
