-- Phase 7.3: Premium long-range analytics and reports.
--
-- Two read-only functions add up the user's own data on the server, so long ranges (a year,
-- all time) never have to be downloaded to the phone:
--   analytics_series(bucket, from, to): per week / month / quarter / year, training (workouts,
--     sets, volume, minutes), nutrition (days logged, averages, days near the targets) and
--     body weight (weigh-ins, average, last). Empty periods are included as zeros.
--   analytics_lifts(from, to): per exercise trained in the range, sets, volume and estimated
--     1-rep max (first workout, last workout, best) plus the best before the range, for
--     strength trends and personal records.
-- Both need Premium (require_premium), run as the user (security invoker: RLS applies, so
-- only the user's own rows are counted), and use the user's time zone for calendar days.
-- Nothing is stored: when Premium ends the data stays and the functions answer again on
-- resubscribe.
--
-- Estimated 1RM uses the Epley formula, the same as the app (workout/derive.ts):
-- weight x (1 + reps / 30), or the weight itself for a single.

create or replace function public.analytics_range(p_from date, p_to date, out v_user uuid, out v_tz text, out v_from date, out v_to date)
language plpgsql
security invoker
set search_path = ''
as $$
begin
  v_user := (select auth.uid());
  if v_user is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  perform public.require_premium();
  select coalesce(nullif(p.timezone, ''), 'UTC') into v_tz from public.profiles p where p.id = v_user;
  v_tz := coalesce(v_tz, 'UTC');
  v_to := coalesce(p_to, (now() at time zone v_tz)::date);
  -- No start: from the first thing the user ever logged.
  v_from := coalesce(
    p_from,
    least(
      (select min((s.started_at at time zone v_tz)::date) from public.workout_sessions s where s.user_id = v_user and s.status = 'completed'),
      (select min(e.logged_on) from public.food_diary_entries e where e.user_id = v_user),
      (select min(w.measured_on) from public.weight_logs w where w.user_id = v_user)
    ),
    v_to
  );
  if v_from > v_to then
    raise exception 'the range starts after it ends' using errcode = '22023';
  end if;
  if v_to - v_from > 3700 then
    raise exception 'the range can be at most 10 years' using errcode = '22023';
  end if;
end;
$$;

create or replace function public.analytics_series(p_bucket text, p_from date default null, p_to date default null)
returns table (
  period_start     date,
  workouts         integer,
  active_days      integer,
  sets             integer,
  volume_kg        numeric,
  minutes          integer,
  nutrition_days   integer,
  avg_calories     numeric,
  avg_protein_g    numeric,
  days_near_target integer,
  days_protein_hit integer,
  weigh_ins        integer,
  avg_weight_kg    numeric,
  last_weight_kg   numeric
)
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  r      record;
  v_kcal integer;
  v_prot integer;
begin
  if p_bucket is null or p_bucket not in ('week', 'month', 'quarter', 'year') then
    raise exception 'bucket must be week, month, quarter or year' using errcode = '22023';
  end if;
  select * into r from public.analytics_range(p_from, p_to);
  select g.calorie_target, g.protein_g into v_kcal, v_prot from public.fitness_goals g where g.user_id = r.v_user and g.is_active;

  return query
  with buckets as (
    select g::date as b
    from generate_series(date_trunc(p_bucket, r.v_from::timestamp), date_trunc(p_bucket, r.v_to::timestamp), (case p_bucket when 'quarter' then interval '3 months' else ('1 ' || p_bucket)::interval end)) g
  ),
  sess as (
    select s.id, (s.started_at at time zone r.v_tz)::date as d,
           least(greatest(round(extract(epoch from (s.completed_at - s.started_at)) / 60), 0), 300)::integer as mins
    from public.workout_sessions s
    where s.user_id = r.v_user and s.status = 'completed'
      and (s.started_at at time zone r.v_tz)::date between r.v_from and r.v_to
  ),
  per_session as (
    select ss.id,
           count(w.id) filter (where not w.is_warmup and w.reps > 0) as n,
           coalesce(sum(w.weight_kg * w.reps) filter (where not w.is_warmup), 0) as vol
    from sess ss left join public.workout_sets w on w.session_id = ss.id
    group by ss.id
  ),
  train as (
    select date_trunc(p_bucket, ss.d::timestamp)::date as b,
           count(*)::integer as t_workouts,
           count(distinct ss.d)::integer as t_days,
           coalesce(sum(ps.n), 0)::integer as t_sets,
           coalesce(sum(ps.vol), 0) as t_vol,
           coalesce(sum(ss.mins), 0)::integer as t_mins
    from sess ss join per_session ps on ps.id = ss.id
    group by 1
  ),
  food as (
    select date_trunc(p_bucket, n.logged_on::timestamp)::date as b,
           count(*)::integer as f_days,
           round(avg(n.calories), 0) as f_kcal,
           round(avg(n.protein_g), 1) as f_prot,
           count(*) filter (where v_kcal is not null and abs(n.calories - v_kcal) <= v_kcal * 0.1)::integer as f_near,
           count(*) filter (where coalesce(v_prot, 0) > 0 and n.protein_g >= v_prot * 0.9)::integer as f_prot_hit
    from public.daily_nutrition n
    where n.user_id = r.v_user and n.logged_on between r.v_from and r.v_to
    group by 1
  ),
  body as (
    select date_trunc(p_bucket, w.measured_on::timestamp)::date as b,
           count(*)::integer as w_n,
           round(avg(w.weight_kg), 2) as w_avg,
           (array_agg(w.weight_kg order by w.measured_on desc))[1] as w_last
    from public.weight_logs w
    where w.user_id = r.v_user and w.measured_on between r.v_from and r.v_to
    group by 1
  )
  select bk.b,
         coalesce(t.t_workouts, 0), coalesce(t.t_days, 0), coalesce(t.t_sets, 0), coalesce(t.t_vol, 0), coalesce(t.t_mins, 0),
         coalesce(f.f_days, 0), f.f_kcal, f.f_prot, coalesce(f.f_near, 0), coalesce(f.f_prot_hit, 0),
         coalesce(bd.w_n, 0), bd.w_avg, bd.w_last
  from buckets bk
  left join train t on t.b = bk.b
  left join food f on f.b = bk.b
  left join body bd on bd.b = bk.b
  order by bk.b;
end;
$$;

create or replace function public.analytics_lifts(p_from date default null, p_to date default null)
returns table (
  exercise_id        uuid,
  name               text,
  primary_muscle     public.muscle_group,
  equipment          public.equipment,
  workouts           integer,
  sets               integer,
  volume_kg          numeric,
  first_e1rm         numeric,
  last_e1rm          numeric,
  best_e1rm          numeric,
  best_weight_kg     numeric,
  best_reps          integer,
  best_on            date,
  previous_best_e1rm numeric
)
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  r record;
begin
  select * into r from public.analytics_range(p_from, p_to);
  return query
  with working as (
    select w.exercise_id as ex, s.id as sid, (s.started_at at time zone r.v_tz)::date as d, s.started_at as at,
           w.weight_kg as kg, w.reps as reps,
           round(case when w.weight_kg <= 0 or w.reps <= 0 then 0
                      when w.reps = 1 then w.weight_kg
                      else w.weight_kg * (1 + w.reps / 30.0) end, 1) as e1rm
    from public.workout_sets w
    join public.workout_sessions s on s.id = w.session_id
    where s.user_id = r.v_user and s.status = 'completed' and not w.is_warmup and w.reps > 0
  ),
  inside as (select * from working where d between r.v_from and r.v_to),
  per_session as (
    select ex, sid, at, max(e1rm) as best from inside group by ex, sid, at
  ),
  ends as (
    select ex,
           (array_agg(best order by at asc))[1] as first_best,
           (array_agg(best order by at desc))[1] as last_best,
           count(*)::integer as n_sessions
    from per_session group by ex
  ),
  top as (
    select distinct on (ex) ex, e1rm, kg, reps, d from inside order by ex, e1rm desc, d asc
  ),
  totals as (
    select ex, count(*)::integer as n_sets, sum(kg * reps) as vol from inside group by ex
  ),
  before as (
    select ex, max(e1rm) as prev from working where d < r.v_from group by ex
  )
  select e.id, e.name, e.primary_muscle, e.equipment,
         en.n_sessions, t.n_sets, t.vol,
         en.first_best, en.last_best, tp.e1rm, tp.kg, tp.reps::integer, tp.d,
         b.prev
  from ends en
  join public.exercises e on e.id = en.ex
  join totals t on t.ex = en.ex
  join top tp on tp.ex = en.ex
  left join before b on b.ex = en.ex
  order by en.n_sessions desc, t.n_sets desc, e.name
  limit 60;
end;
$$;

revoke execute on function public.analytics_range(date, date) from public, anon;
revoke execute on function public.analytics_series(text, date, date) from public, anon;
revoke execute on function public.analytics_lifts(date, date) from public, anon;
grant execute on function public.analytics_range(date, date) to authenticated;
grant execute on function public.analytics_series(text, date, date) to authenticated;
grant execute on function public.analytics_lifts(date, date) to authenticated;
