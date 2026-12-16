/**
 * Premium analytics data. The database adds everything up (analytics_series / analytics_lifts):
 * both functions check Premium themselves and only read the signed-in user's rows, so a Free
 * or ended account gets an error (NV403) even if the screen were bypassed. Keys live under the
 * dashboard key, so logging food, weight or a workout refreshes them.
 */
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { dashboardKey } from '@/features/dashboard/api';
import { getSupabase } from '@/lib/supabase';

import type { Bucket, LiftRow, SeriesRow } from './derive';

const num = (v: unknown) => Number(v ?? 0);
const numOrNull = (v: unknown) => (v === null || v === undefined ? null : Number(v));

function useUserId(): string | undefined {
  return useAuth().session?.user.id;
}

/** Totals per week / month / quarter / year from `from` (null = first thing logged) to `to`. */
export function useSeries(bucket: Bucket, from: string | null, to: string, enabled = true) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...dashboardKey(userId), 'analytics', 'series', bucket, from, to],
    enabled: !!userId && enabled,
    staleTime: 60_000,
    queryFn: async (): Promise<SeriesRow[]> => {
      const { data, error } = await getSupabase().rpc('analytics_series', { p_bucket: bucket, p_from: from, p_to: to });
      if (error) throw error;
      return (data ?? []).map((r) => ({
        period_start: r.period_start,
        workouts: num(r.workouts),
        active_days: num(r.active_days),
        sets: num(r.sets),
        volume_kg: num(r.volume_kg),
        minutes: num(r.minutes),
        nutrition_days: num(r.nutrition_days),
        avg_calories: numOrNull(r.avg_calories),
        avg_protein_g: numOrNull(r.avg_protein_g),
        days_near_target: num(r.days_near_target),
        days_protein_hit: num(r.days_protein_hit),
        weigh_ins: num(r.weigh_ins),
        avg_weight_kg: numOrNull(r.avg_weight_kg),
        last_weight_kg: numOrNull(r.last_weight_kg),
      }));
    },
  });
}

/** Per-exercise totals and estimated 1RMs between `from` and `to`, most-trained first. */
export function useLifts(from: string | null, to: string, enabled = true) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...dashboardKey(userId), 'analytics', 'lifts', from, to],
    enabled: !!userId && enabled,
    staleTime: 60_000,
    queryFn: async (): Promise<LiftRow[]> => {
      const { data, error } = await getSupabase().rpc('analytics_lifts', { p_from: from, p_to: to });
      if (error) throw error;
      return (data ?? []).map((r) => ({
        exercise_id: r.exercise_id,
        name: r.name,
        primary_muscle: r.primary_muscle,
        equipment: r.equipment,
        workouts: num(r.workouts),
        sets: num(r.sets),
        volume_kg: num(r.volume_kg),
        first_e1rm: num(r.first_e1rm),
        last_e1rm: num(r.last_e1rm),
        best_e1rm: num(r.best_e1rm),
        best_weight_kg: num(r.best_weight_kg),
        best_reps: num(r.best_reps),
        best_on: r.best_on,
        previous_best_e1rm: numOrNull(r.previous_best_e1rm),
      }));
    },
  });
}
