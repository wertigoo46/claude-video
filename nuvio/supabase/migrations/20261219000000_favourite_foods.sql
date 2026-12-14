-- Phase 6.3: favourite foods (Free).
--
-- A user stars foods they eat often so they can log them in one tap. A favourite can point to a
-- built-in food or to the user's own food, never to another user's food. Removing a food
-- (the user deleting their own food) removes it from favourites too.

create table public.favourite_foods (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  food_id    uuid not null references public.foods (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, food_id)
);
create index favourite_foods_user_time on public.favourite_foods (user_id, created_at desc);
create index favourite_foods_food on public.favourite_foods (food_id);

alter table public.favourite_foods enable row level security;

create policy "favourite_foods: read own" on public.favourite_foods
  for select to authenticated using (user_id = (select auth.uid()));
create policy "favourite_foods: add own" on public.favourite_foods
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.foods f
      where f.id = food_id and (f.owner_id is null or f.owner_id = (select auth.uid()))
    )
  );
create policy "favourite_foods: remove own" on public.favourite_foods
  for delete to authenticated using (user_id = (select auth.uid()));

-- No update: a favourite is added or removed, never changed.
grant select, insert, delete on public.favourite_foods to authenticated;
grant all on public.favourite_foods to service_role;
