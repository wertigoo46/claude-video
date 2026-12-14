-- Phase 6.2: subscription foundation (Free and Premium).
--
-- The database decides who is Premium; the app only displays it. Nothing here takes payments:
-- real purchases arrive in Phase 8 (store webhook, service role). Until then the project owner
-- can grant Premium to test accounts with nuvio_admin.grant_premium (SQL Editor only).
--
-- 1. is_premium(uid): a cancelled subscription (auto-renew off) stays Premium until the end of
--    the period the user already paid for, as the App Store and Google Play require.
-- 2. has_premium() / my_plan(): the signed-in user's own status. is_premium(uid) is no longer
--    callable by users, so nobody can look up whether someone else is Premium.
-- 3. require_premium(): one check for every Premium-only write or report (Phase 7). Raises
--    SQLSTATE NV403 'premium_required', which the app turns into an upgrade message.
-- 4. Meal plans are Premium: creating or changing them needs Premium; reading and deleting
--    never do, so nothing a user saved is lost or locked away when Premium ends.
-- 5. nuvio_admin: grant or end promotional Premium. Not exposed through the API.

-- ---------------------------------------------------------------------------
-- 1. Who is Premium
-- ---------------------------------------------------------------------------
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
      and (
        -- Renewing, or in the store's billing grace period. A null end means "no end date"
        -- (only ever set that way by the owner, for a permanent promotional grant).
        (s.status in ('active', 'in_grace_period')
          and (s.current_period_end is null or s.current_period_end > now()))
        -- Cancelled: keeps access until the paid period ends.
        or (s.status = 'cancelled' and s.current_period_end > now())
      )
  );
$$;
revoke execute on function public.is_premium(uuid) from public, anon, authenticated;
grant execute on function public.is_premium(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- 2. The signed-in user's own status
-- ---------------------------------------------------------------------------
create or replace function public.has_premium()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.is_premium((select auth.uid())), false)
$$;
revoke execute on function public.has_premium() from public, anon;
grant execute on function public.has_premium() to authenticated, service_role;

create or replace function public.my_plan()
returns table (
  tier               public.plan_tier,
  status             public.subscription_status,
  store              public.subscription_store,
  current_period_end timestamptz,
  will_renew         boolean,
  is_premium         boolean
)
language sql
stable
security invoker
set search_path = ''
as $$
  select s.tier, s.status, s.store, s.current_period_end, s.will_renew, public.has_premium()
  from public.subscriptions s
  where s.user_id = (select auth.uid())
$$;
revoke execute on function public.my_plan() from public, anon;
grant execute on function public.my_plan() to authenticated;

-- The paused AI scanner's quota read used is_premium(uid) as the user; keep it working.
create or replace function public.ai_quota(p_feature public.ai_feature)
returns table (used integer, quota integer, resets_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (select count(*)::integer from public.ai_usage u
      where u.user_id = (select auth.uid()) and u.feature = p_feature
        and u.created_at >= public.ai_period_start()),
    public.ai_monthly_limit(p_feature, public.has_premium()),
    public.ai_period_start() + interval '1 month'
  where (select auth.uid()) is not null
$$;

-- ---------------------------------------------------------------------------
-- 3. One gate for Premium-only actions
-- ---------------------------------------------------------------------------
create or replace function public.require_premium()
returns void
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.has_premium() then
    raise exception 'premium_required'
      using errcode = 'NV403', hint = 'This needs NUVIO Premium.';
  end if;
end;
$$;
revoke execute on function public.require_premium() from public, anon;
grant execute on function public.require_premium() to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Meal plans: Premium to create or change, always readable and deletable
-- ---------------------------------------------------------------------------
-- A trigger (not a policy) so the app gets a clear 'premium_required' error instead of a
-- generic permission error. Only requests from signed-in users are checked: server code
-- (service role, no user) is not, and RLS still limits users to their own rows.
create or replace function public.meal_plans_require_premium()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null then
    perform public.require_premium();
  end if;
  return new;
end;
$$;

create trigger meal_plans_premium before insert or update on public.meal_plans
  for each row execute function public.meal_plans_require_premium();
create trigger meal_plan_items_premium before insert or update on public.meal_plan_items
  for each row execute function public.meal_plans_require_premium();

-- ---------------------------------------------------------------------------
-- 5. Owner tools (SQL Editor only)
-- ---------------------------------------------------------------------------
-- The API only serves the public schema, and no API role gets usage on this one, so these
-- can't be called from the app. Run them in the Supabase SQL Editor (as postgres).
create schema if not exists nuvio_admin;
revoke all on schema nuvio_admin from public, anon, authenticated;

-- Gives an account promotional Premium for p_days days (default 30). Never overwrites a
-- store-bought subscription.
create or replace function nuvio_admin.grant_premium(p_email text, p_days integer default 30)
returns table (email text, tier public.plan_tier, status public.subscription_status, premium_until timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
begin
  if p_days is null or p_days < 1 or p_days > 366 then
    raise exception 'p_days must be between 1 and 366';
  end if;
  select u.id into v_user from auth.users u where lower(u.email) = lower(trim(p_email));
  if v_user is null then
    raise exception 'No NUVIO account uses the email %', p_email;
  end if;
  if exists (select 1 from public.subscriptions s
             where s.user_id = v_user and s.store in ('app_store', 'play_store') and public.is_premium(v_user)) then
    raise exception 'This account already has a store subscription; nothing was changed.';
  end if;

  update public.subscriptions s
  set tier = 'premium', status = 'active', store = 'promotional', product_id = 'promotional',
      original_transaction_id = null, current_period_end = now() + make_interval(days => p_days),
      will_renew = false
  where s.user_id = v_user;

  return query
    select p_email, s.tier, s.status, s.current_period_end from public.subscriptions s where s.user_id = v_user;
end;
$$;

-- Ends promotional Premium now. The account becomes Free; everything it saved is kept.
create or replace function nuvio_admin.end_premium(p_email text)
returns table (email text, tier public.plan_tier, status public.subscription_status, premium_until timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
begin
  select u.id into v_user from auth.users u where lower(u.email) = lower(trim(p_email));
  if v_user is null then
    raise exception 'No NUVIO account uses the email %', p_email;
  end if;
  if exists (select 1 from public.subscriptions s where s.user_id = v_user and s.store in ('app_store', 'play_store')) then
    raise exception 'This is a store subscription; it ends through the App Store or Google Play.';
  end if;

  update public.subscriptions s
  set status = 'expired', current_period_end = least(coalesce(s.current_period_end, now()), now()), will_renew = false
  where s.user_id = v_user and s.tier = 'premium';

  return query
    select p_email, s.tier, s.status, s.current_period_end from public.subscriptions s where s.user_id = v_user;
end;
$$;

revoke all on all functions in schema nuvio_admin from public, anon, authenticated;
