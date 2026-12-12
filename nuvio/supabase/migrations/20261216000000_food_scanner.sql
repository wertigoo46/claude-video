-- Phase 6: AI food scanner.
-- 1. Monthly AI quotas, counted from ai_usage. Only the server (service role) can claim or
--    release quota; signed-in users can read how much they have left.
-- 2. food_scans.image_path must sit in the user's own folder of the food-scans bucket.
-- 3. Users can delete their own scans (and their photos, via the storage policy).

alter table public.food_scans
  add constraint food_scans_path_owner check (split_part(image_path, '/', 1) = user_id::text);

create policy "food_scans: delete own" on public.food_scans
  for delete to authenticated using ((select auth.uid()) = user_id);
grant delete on public.food_scans to authenticated;

-- Monthly limits per feature. Free accounts get a small allowance; premium (Phase 8) gets a
-- fair-use cap so a single account can't run up unlimited AI cost.
create or replace function public.ai_monthly_limit(p_feature public.ai_feature, p_premium boolean)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case p_feature
    when 'food_scan'          then case when p_premium then 300 else 10 end
    when 'meal_plan'          then case when p_premium then 60  else 3  end
    when 'workout_generation' then case when p_premium then 60  else 3  end
  end
$$;

-- Quotas reset at the start of each calendar month (UTC).
create or replace function public.ai_period_start()
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select date_trunc('month', now() at time zone 'utc') at time zone 'utc'
$$;

-- For the app: how much of this month's allowance the signed-in user has used.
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
    public.ai_monthly_limit(p_feature, public.is_premium((select auth.uid()))),
    public.ai_period_start() + interval '1 month'
  where (select auth.uid()) is not null
$$;

-- For the server only: reserve one use of a feature. Locks per user and feature, so two
-- requests at the same moment can't both take the last use. Returns
-- {allowed, usage_id, used, quota, resets_at, reason}.
create or replace function public.claim_ai_quota(p_user uuid, p_feature public.ai_feature)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_quota integer;
  v_used integer;
  v_failed integer;
  v_id bigint;
  v_resets timestamptz := public.ai_period_start() + interval '1 month';
begin
  if p_user is null then
    raise exception 'user required' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user::text || ':' || p_feature::text, 0));

  v_quota := public.ai_monthly_limit(p_feature, public.is_premium(p_user));
  select count(*)::integer into v_used from public.ai_usage
   where user_id = p_user and feature = p_feature and created_at >= public.ai_period_start();

  if v_used >= v_quota then
    return jsonb_build_object('allowed', false, 'reason', 'quota_exceeded',
      'used', v_used, 'quota', v_quota, 'resets_at', v_resets);
  end if;

  -- Failed scans give their use back, so cap failures to stop endless retries.
  if p_feature = 'food_scan' then
    select count(*)::integer into v_failed from public.food_scans
     where user_id = p_user and status = 'failed' and created_at > now() - interval '1 day';
    if v_failed >= 10 then
      return jsonb_build_object('allowed', false, 'reason', 'too_many_attempts',
        'used', v_used, 'quota', v_quota, 'resets_at', v_resets);
    end if;
  end if;

  insert into public.ai_usage (user_id, feature) values (p_user, p_feature) returning id into v_id;
  return jsonb_build_object('allowed', true, 'usage_id', v_id,
    'used', v_used + 1, 'quota', v_quota, 'resets_at', v_resets);
end;
$$;

-- For the server only: give a use back when the AI call failed.
create or replace function public.release_ai_quota(p_usage_id bigint)
returns void
language sql
security invoker
set search_path = ''
as $$
  delete from public.ai_usage where id = p_usage_id
$$;

revoke execute on function public.ai_monthly_limit(public.ai_feature, boolean) from public, anon;
revoke execute on function public.ai_period_start() from public, anon;
revoke execute on function public.ai_quota(public.ai_feature) from public, anon;
revoke execute on function public.claim_ai_quota(uuid, public.ai_feature) from public, anon, authenticated;
revoke execute on function public.release_ai_quota(bigint) from public, anon, authenticated;
grant execute on function public.ai_monthly_limit(public.ai_feature, boolean) to authenticated, service_role;
grant execute on function public.ai_period_start() to authenticated, service_role;
grant execute on function public.ai_quota(public.ai_feature) to authenticated;
grant execute on function public.claim_ai_quota(uuid, public.ai_feature) to service_role;
grant execute on function public.release_ai_quota(bigint) to service_role;
