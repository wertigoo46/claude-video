-- Explicit table privileges for the API roles.
--
-- New Supabase projects no longer grant table privileges to `anon` / `authenticated`
-- automatically, so without this the app gets "permission denied" on every table.
-- Privileges say which operations a role may attempt at all; Row Level Security (see the
-- init migration) still decides which rows. Each grant below matches the policies on that table:
-- no grant is wider than what a policy allows.
--
-- `anon` (signed-out visitors) gets nothing. Safe to run on older projects too: granting a
-- privilege that already exists does nothing.

-- Profiles are created by the sign-up trigger and removed with the account.
grant select, update on public.profiles to authenticated;

-- Per-user tables and shared libraries with "own rows" policies.
grant select, insert, update, delete on
  public.fitness_goals,
  public.workout_sessions,
  public.workout_sets,
  public.food_diary_entries,
  public.meal_plans,
  public.meal_plan_items,
  public.weight_logs,
  public.body_measurements,
  public.progress_photos,
  public.exercises,
  public.foods,
  public.workout_plans,
  public.workout_plan_exercises
to authenticated;

-- Written only by the server (Edge Functions, store webhooks); users read their own rows.
grant select on public.food_scans, public.subscriptions, public.ai_usage to authenticated;

-- Daily totals view (security_invoker, so the diary's RLS applies).
grant select on public.daily_nutrition to authenticated;

-- Server code (Edge Functions with the service role key) bypasses RLS but still needs privileges.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Keep signed-out visitors out, including from anything added later.
revoke all on all tables in schema public from anon;
