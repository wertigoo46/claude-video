-- NUVIO initial schema
-- Tables, enums, constraints, indexes, Row Level Security, storage buckets and triggers.
-- All body metrics are stored in metric units (kg, cm). The app converts for display.

create extension if not exists pg_trgm with schema extensions;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.gender as enum ('male', 'female', 'non_binary', 'prefer_not_to_say');
create type public.unit_system as enum ('metric', 'imperial');
create type public.activity_level as enum ('sedentary', 'light', 'moderate', 'active', 'very_active');
create type public.experience_level as enum ('beginner', 'intermediate', 'advanced');
create type public.goal_type as enum ('lose_fat', 'maintain', 'build_muscle');
create type public.targets_source as enum ('calculated', 'custom');
create type public.muscle_group as enum (
  'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
  'core', 'quads', 'hamstrings', 'glutes', 'calves', 'full_body', 'cardio'
);
create type public.equipment as enum (
  'barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 'kettlebell', 'band', 'other'
);
create type public.split_type as enum ('push', 'pull', 'legs', 'upper', 'lower', 'full_body', 'custom');
create type public.content_source as enum ('system', 'user', 'ai');
create type public.session_status as enum ('in_progress', 'completed', 'abandoned');
create type public.meal_type as enum ('breakfast', 'lunch', 'dinner', 'snack');
create type public.entry_source as enum ('manual', 'search', 'ai_scan', 'meal_plan');
create type public.scan_status as enum ('pending', 'completed', 'failed');
create type public.photo_pose as enum ('front', 'side', 'back', 'other');
create type public.plan_tier as enum ('free', 'premium');
create type public.subscription_status as enum ('active', 'in_grace_period', 'billing_issue', 'cancelled', 'expired');
create type public.subscription_store as enum ('app_store', 'play_store', 'promotional', 'none');
create type public.ai_feature as enum ('food_scan', 'workout_generation', 'meal_plan');

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id                      uuid primary key references auth.users (id) on delete cascade,
  display_name            text check (char_length(display_name) between 1 and 60),
  date_of_birth           date check (date_of_birth >= '1900-01-01'), -- minimum age (13) is validated in the app
  gender                  public.gender,
  height_cm               numeric(5, 1) check (height_cm between 90 and 250),
  unit_system             public.unit_system not null default 'metric',
  timezone                text not null default 'UTC',
  onboarding_completed_at timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Fitness goals and daily targets
-- ---------------------------------------------------------------------------
create table public.fitness_goals (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  goal_type        public.goal_type not null,
  activity_level   public.activity_level not null,
  experience_level public.experience_level not null,
  start_weight_kg  numeric(5, 1) check (start_weight_kg between 25 and 400),
  target_weight_kg numeric(5, 1) check (target_weight_kg between 25 and 400),
  calorie_target   integer not null check (calorie_target between 800 and 8000),
  protein_g        integer not null check (protein_g between 0 and 600),
  carbs_g          integer not null check (carbs_g between 0 and 1200),
  fat_g            integer not null check (fat_g between 0 and 400),
  targets_source   public.targets_source not null default 'calculated',
  is_active        boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create unique index fitness_goals_one_active on public.fitness_goals (user_id) where is_active;
create trigger fitness_goals_updated_at before update on public.fitness_goals
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Training
-- ---------------------------------------------------------------------------
create table public.exercises (
  id                uuid primary key default gen_random_uuid(),
  owner_id          uuid references public.profiles (id) on delete cascade, -- null = built-in library
  name              text not null check (char_length(name) between 2 and 80),
  primary_muscle    public.muscle_group not null,
  secondary_muscles public.muscle_group[] not null default '{}',
  equipment         public.equipment not null,
  instructions      text[] not null default '{}',
  tips              text[] not null default '{}',
  is_unilateral     boolean not null default false,
  created_at        timestamptz not null default now()
);
create unique index exercises_system_name on public.exercises (lower(name)) where owner_id is null;
create index exercises_owner on public.exercises (owner_id);
create index exercises_primary_muscle on public.exercises (primary_muscle);

create table public.workout_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles (id) on delete cascade, -- null = built-in template
  name        text not null check (char_length(name) between 1 and 80),
  description text check (char_length(description) <= 500),
  split_type  public.split_type not null default 'custom',
  source      public.content_source not null default 'user',
  archived_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint workout_plans_template_is_system check ((user_id is null) = (source = 'system'))
);
create index workout_plans_user on public.workout_plans (user_id, created_at desc);
create trigger workout_plans_updated_at before update on public.workout_plans
  for each row execute function public.set_updated_at();

create table public.workout_plan_exercises (
  id               uuid primary key default gen_random_uuid(),
  plan_id          uuid not null references public.workout_plans (id) on delete cascade,
  exercise_id      uuid not null references public.exercises (id) on delete restrict,
  position         smallint not null check (position >= 0),
  target_sets      smallint not null default 3 check (target_sets between 1 and 20),
  rep_min          smallint not null default 8 check (rep_min between 1 and 100),
  rep_max          smallint not null default 12 check (rep_max between 1 and 100),
  target_weight_kg numeric(6, 2) check (target_weight_kg between 0 and 1000),
  rest_seconds     smallint not null default 90 check (rest_seconds between 0 and 900),
  notes            text check (char_length(notes) <= 300),
  constraint plan_exercise_rep_range check (rep_min <= rep_max),
  unique (plan_id, position)
);
create index workout_plan_exercises_exercise on public.workout_plan_exercises (exercise_id);

create table public.workout_sessions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  plan_id      uuid references public.workout_plans (id) on delete set null,
  name         text not null check (char_length(name) between 1 and 80),
  status       public.session_status not null default 'in_progress',
  started_at   timestamptz not null default now(),
  completed_at timestamptz,
  notes        text check (char_length(notes) <= 1000),
  created_at   timestamptz not null default now(),
  constraint session_completion check (
    (status = 'completed') = (completed_at is not null) and (completed_at is null or completed_at >= started_at)
  )
);
create index workout_sessions_user_started on public.workout_sessions (user_id, started_at desc);
create unique index workout_sessions_one_in_progress on public.workout_sessions (user_id) where status = 'in_progress';

create table public.workout_sets (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid not null references public.workout_sessions (id) on delete cascade,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  exercise_id  uuid not null references public.exercises (id) on delete restrict,
  set_index    smallint not null check (set_index >= 0),
  reps         smallint not null check (reps between 0 and 200),
  weight_kg    numeric(6, 2) not null default 0 check (weight_kg between 0 and 1000),
  rpe          numeric(3, 1) check (rpe between 1 and 10),
  is_warmup    boolean not null default false,
  completed_at timestamptz not null default now(),
  unique (session_id, exercise_id, set_index)
);
create index workout_sets_session on public.workout_sets (session_id);
create index workout_sets_user_exercise on public.workout_sets (user_id, exercise_id, completed_at desc);

-- A set must belong to a session owned by the same user.
create or replace function public.workout_sets_check_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.workout_sessions s where s.id = new.session_id and s.user_id = new.user_id
  ) then
    raise exception 'workout set user does not own the session' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger workout_sets_owner before insert or update on public.workout_sets
  for each row execute function public.workout_sets_check_owner();

-- ---------------------------------------------------------------------------
-- Nutrition
-- ---------------------------------------------------------------------------
create table public.foods (
  id                uuid primary key default gen_random_uuid(),
  owner_id          uuid references public.profiles (id) on delete cascade, -- null = built-in
  name              text not null check (char_length(name) between 1 and 120),
  brand             text check (char_length(brand) <= 80),
  serving_label     text not null default '100 g' check (char_length(serving_label) between 1 and 40),
  serving_grams     numeric(7, 1) check (serving_grams > 0),
  calories          numeric(7, 1) not null check (calories between 0 and 5000),
  protein_g         numeric(6, 1) not null default 0 check (protein_g between 0 and 500),
  carbs_g           numeric(6, 1) not null default 0 check (carbs_g between 0 and 1000),
  fat_g             numeric(6, 1) not null default 0 check (fat_g between 0 and 500),
  fiber_g           numeric(6, 1) check (fiber_g between 0 and 200),
  barcode           text check (barcode ~ '^[0-9]{8,14}$'),
  source            public.content_source not null default 'user',
  created_at        timestamptz not null default now()
);
create index foods_name_trgm on public.foods using gin (lower(name) extensions.gin_trgm_ops);
create index foods_owner on public.foods (owner_id);
create unique index foods_barcode on public.foods (barcode) where barcode is not null and owner_id is null;

create table public.food_scans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  image_path  text not null,
  status      public.scan_status not null default 'pending',
  model       text,
  result      jsonb,
  error_code  text,
  created_at  timestamptz not null default now()
);
create index food_scans_user on public.food_scans (user_id, created_at desc);

create table public.food_diary_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  logged_on   date not null,
  meal_type   public.meal_type not null,
  food_id     uuid references public.foods (id) on delete set null,
  scan_id     uuid references public.food_scans (id) on delete set null,
  name        text not null check (char_length(name) between 1 and 120),
  servings    numeric(6, 2) not null default 1 check (servings > 0 and servings <= 50),
  -- Snapshotted totals for the whole entry (servings already applied).
  calories    numeric(7, 1) not null check (calories between 0 and 20000),
  protein_g   numeric(6, 1) not null default 0 check (protein_g between 0 and 2000),
  carbs_g     numeric(6, 1) not null default 0 check (carbs_g between 0 and 4000),
  fat_g       numeric(6, 1) not null default 0 check (fat_g between 0 and 2000),
  source      public.entry_source not null default 'manual',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index food_diary_user_day on public.food_diary_entries (user_id, logged_on desc, meal_type);
create trigger food_diary_entries_updated_at before update on public.food_diary_entries
  for each row execute function public.set_updated_at();

-- Daily totals are always derived from entries, so they can never drift.
create view public.daily_nutrition
with (security_invoker = true)
as
select
  user_id,
  logged_on,
  round(sum(calories), 0)::integer as calories,
  round(sum(protein_g), 1)          as protein_g,
  round(sum(carbs_g), 1)            as carbs_g,
  round(sum(fat_g), 1)              as fat_g,
  count(*)::integer                 as entry_count
from public.food_diary_entries
group by user_id, logged_on;

create table public.meal_plans (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles (id) on delete cascade,
  name           text not null check (char_length(name) between 1 and 80),
  goal_type      public.goal_type not null,
  calorie_target integer not null check (calorie_target between 800 and 8000),
  protein_g      integer not null check (protein_g between 0 and 600),
  preferences    jsonb not null default '{}'::jsonb,
  source         public.content_source not null default 'ai',
  is_saved       boolean not null default false,
  created_at     timestamptz not null default now()
);
create index meal_plans_user on public.meal_plans (user_id, created_at desc);

create table public.meal_plan_items (
  id                  uuid primary key default gen_random_uuid(),
  meal_plan_id        uuid not null references public.meal_plans (id) on delete cascade,
  day_index           smallint not null default 0 check (day_index between 0 and 13),
  meal_type           public.meal_type not null,
  position            smallint not null default 0,
  name                text not null check (char_length(name) between 1 and 120),
  ingredients         jsonb not null default '[]'::jsonb check (jsonb_typeof(ingredients) = 'array'),
  serving_description text check (char_length(serving_description) <= 120),
  calories            numeric(7, 1) not null check (calories >= 0),
  protein_g           numeric(6, 1) not null default 0 check (protein_g >= 0),
  carbs_g             numeric(6, 1) not null default 0 check (carbs_g >= 0),
  fat_g               numeric(6, 1) not null default 0 check (fat_g >= 0)
);
create index meal_plan_items_plan on public.meal_plan_items (meal_plan_id, day_index, position);

-- ---------------------------------------------------------------------------
-- Progress
-- ---------------------------------------------------------------------------
create table public.weight_logs (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  measured_on  date not null,
  weight_kg    numeric(5, 1) not null check (weight_kg between 25 and 400),
  body_fat_pct numeric(4, 1) check (body_fat_pct between 2 and 70),
  note         text check (char_length(note) <= 200),
  created_at   timestamptz not null default now(),
  unique (user_id, measured_on)
);
create index weight_logs_user_day on public.weight_logs (user_id, measured_on desc);

create table public.body_measurements (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  measured_on date not null,
  neck_cm     numeric(5, 1) check (neck_cm between 20 and 80),
  chest_cm    numeric(5, 1) check (chest_cm between 50 and 200),
  waist_cm    numeric(5, 1) check (waist_cm between 40 and 200),
  hips_cm     numeric(5, 1) check (hips_cm between 50 and 200),
  arm_cm      numeric(5, 1) check (arm_cm between 15 and 80),
  thigh_cm    numeric(5, 1) check (thigh_cm between 25 and 120),
  created_at  timestamptz not null default now(),
  unique (user_id, measured_on)
);
create index body_measurements_user_day on public.body_measurements (user_id, measured_on desc);

create table public.progress_photos (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null unique,
  taken_on     date not null,
  pose         public.photo_pose not null default 'front',
  weight_kg    numeric(5, 1) check (weight_kg between 25 and 400),
  note         text check (char_length(note) <= 200),
  created_at   timestamptz not null default now(),
  -- Files must live in the owner's folder: progress-photos/<user_id>/...
  constraint progress_photos_path_owner check (split_part(storage_path, '/', 1) = user_id::text)
);
create index progress_photos_user_day on public.progress_photos (user_id, taken_on desc);

-- ---------------------------------------------------------------------------
-- Subscriptions and AI usage (written by the server only)
-- ---------------------------------------------------------------------------
create table public.subscriptions (
  user_id                 uuid primary key references public.profiles (id) on delete cascade,
  tier                    public.plan_tier not null default 'free',
  status                  public.subscription_status not null default 'active',
  store                   public.subscription_store not null default 'none',
  product_id              text,
  original_transaction_id text,
  current_period_end      timestamptz,
  will_renew              boolean not null default false,
  updated_at              timestamptz not null default now()
);
create trigger subscriptions_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

create table public.ai_usage (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  feature    public.ai_feature not null,
  created_at timestamptz not null default now()
);
create index ai_usage_user_feature_time on public.ai_usage (user_id, feature, created_at desc);

create or replace function public.is_premium(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = uid
      and s.tier = 'premium'
      and s.status in ('active', 'in_grace_period')
      and (s.current_period_end is null or s.current_period_end > now())
  );
$$;
revoke execute on function public.is_premium(uuid) from public, anon;
grant execute on function public.is_premium(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- New user bootstrap: profile + free subscription row
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 60), ''));
  insert into public.subscriptions (user_id) values (new.id);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- (select auth.uid()) is evaluated once per query instead of once per row.
-- ---------------------------------------------------------------------------
alter table public.profiles               enable row level security;
alter table public.fitness_goals          enable row level security;
alter table public.exercises              enable row level security;
alter table public.workout_plans          enable row level security;
alter table public.workout_plan_exercises enable row level security;
alter table public.workout_sessions       enable row level security;
alter table public.workout_sets           enable row level security;
alter table public.foods                  enable row level security;
alter table public.food_scans             enable row level security;
alter table public.food_diary_entries     enable row level security;
alter table public.meal_plans             enable row level security;
alter table public.meal_plan_items        enable row level security;
alter table public.weight_logs            enable row level security;
alter table public.body_measurements      enable row level security;
alter table public.progress_photos        enable row level security;
alter table public.subscriptions          enable row level security;
alter table public.ai_usage               enable row level security;

-- Profiles: read and update own row. Rows are created by the sign-up trigger.
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Plain per-user tables: full CRUD on own rows.
do $$
declare
  t text;
begin
  foreach t in array array[
    'fitness_goals', 'workout_sessions', 'workout_sets', 'food_diary_entries',
    'meal_plans', 'weight_logs', 'body_measurements', 'progress_photos'
  ] loop
    execute format(
      'create policy "%1$s: own rows" on public.%1$I for all to authenticated
         using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end;
$$;

-- Shared libraries: everyone signed in reads built-ins; owners manage their own rows.
create policy "exercises: read library and own" on public.exercises
  for select to authenticated using (owner_id is null or owner_id = (select auth.uid()));
create policy "exercises: insert own" on public.exercises
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "exercises: update own" on public.exercises
  for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "exercises: delete own" on public.exercises
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "foods: read library and own" on public.foods
  for select to authenticated using (owner_id is null or owner_id = (select auth.uid()));
create policy "foods: insert own" on public.foods
  for insert to authenticated with check (owner_id = (select auth.uid()) and source = 'user');
create policy "foods: update own" on public.foods
  for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "foods: delete own" on public.foods
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "workout_plans: read templates and own" on public.workout_plans
  for select to authenticated using (user_id is null or user_id = (select auth.uid()));
create policy "workout_plans: insert own" on public.workout_plans
  for insert to authenticated with check (user_id = (select auth.uid()) and source <> 'system');
create policy "workout_plans: update own" on public.workout_plans
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "workout_plans: delete own" on public.workout_plans
  for delete to authenticated using (user_id = (select auth.uid()));

-- Plan exercises follow their parent plan.
create policy "workout_plan_exercises: read via plan" on public.workout_plan_exercises
  for select to authenticated using (exists (
    select 1 from public.workout_plans p
    where p.id = plan_id and (p.user_id is null or p.user_id = (select auth.uid()))));
create policy "workout_plan_exercises: write own plan" on public.workout_plan_exercises
  for all to authenticated
  using (exists (select 1 from public.workout_plans p where p.id = plan_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.workout_plans p where p.id = plan_id and p.user_id = (select auth.uid())));

create policy "meal_plan_items: own via plan" on public.meal_plan_items
  for all to authenticated
  using (exists (select 1 from public.meal_plans p where p.id = meal_plan_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.meal_plans p where p.id = meal_plan_id and p.user_id = (select auth.uid())));

-- Server-written tables: users may only read their own rows.
create policy "food_scans: read own" on public.food_scans
  for select to authenticated using (user_id = (select auth.uid()));
create policy "subscriptions: read own" on public.subscriptions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "ai_usage: read own" on public.ai_usage
  for select to authenticated using (user_id = (select auth.uid()));

-- Anonymous visitors get nothing from public tables.
revoke all on all tables in schema public from anon;

-- ---------------------------------------------------------------------------
-- Storage: private buckets, files under <user_id>/...
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('progress-photos', 'progress-photos', false, 10485760, array['image/jpeg', 'image/png', 'image/heic', 'image/webp']),
  ('food-scans',      'food-scans',      false, 10485760, array['image/jpeg', 'image/png', 'image/heic', 'image/webp'])
on conflict (id) do nothing;

create policy "storage: users manage own progress photos" on storage.objects
  for all to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "storage: users manage own food scan images" on storage.objects
  for all to authenticated
  using (bucket_id = 'food-scans' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'food-scans' and (storage.foldername(name))[1] = (select auth.uid())::text);
