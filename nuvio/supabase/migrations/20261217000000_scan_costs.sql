-- Phase 6: AI cost tracking and a lower premium scan cap.
-- 1. Premium food scans: 100 a month (was 300), so one heavy user can't cost more than a
--    subscription earns.
-- 2. food_scans records the tokens each Claude call used and its estimated cost in US dollars,
--    for failed calls too (they are billed as well). Written only by the analyze-food function.
-- 3. reports.* views summarise AI cost per month and per user. The reports schema is not exposed
--    through the API and has no grants: read it in the Supabase SQL Editor only.

create or replace function public.ai_monthly_limit(p_feature public.ai_feature, p_premium boolean)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case p_feature
    when 'food_scan'          then case when p_premium then 100 else 10 end
    when 'meal_plan'          then case when p_premium then 60  else 3  end
    when 'workout_generation' then case when p_premium then 60  else 3  end
  end
$$;

alter table public.food_scans
  add column input_tokens  integer check (input_tokens >= 0),
  add column output_tokens integer check (output_tokens >= 0),
  add column cost_usd      numeric(10, 6) check (cost_usd >= 0);

create schema if not exists reports;
revoke all on schema reports from public;

create or replace view reports.ai_scan_costs_by_month as
select
  date_trunc('month', created_at at time zone 'utc')::date as month,
  count(*) filter (where status = 'completed')               as scans,
  count(*) filter (where status = 'failed')                  as failed,
  count(distinct user_id)                                    as users,
  coalesce(sum(input_tokens), 0)                             as input_tokens,
  coalesce(sum(output_tokens), 0)                            as output_tokens,
  round(coalesce(sum(cost_usd), 0), 2)                       as cost_usd,
  round(coalesce(sum(cost_usd), 0) / nullif(count(*) filter (where cost_usd is not null), 0), 4)
                                                             as avg_cost_per_call_usd
from public.food_scans
group by 1
order by 1 desc;

create or replace view reports.ai_scan_costs_by_user as
select
  date_trunc('month', s.created_at at time zone 'utc')::date as month,
  s.user_id,
  p.display_name,
  count(*) filter (where s.status = 'completed')               as scans,
  count(*) filter (where s.status = 'failed')                  as failed,
  round(coalesce(sum(s.cost_usd), 0), 2)                       as cost_usd
from public.food_scans s
left join public.profiles p on p.id = s.user_id
group by 1, 2, 3
order by 1 desc, cost_usd desc;

revoke all on all tables in schema reports from public, anon, authenticated;
