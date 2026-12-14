/**
 * Progress tab data. Everything goes through Row Level Security, so each query only sees the
 * signed-in user's rows. Keys live under the dashboard key, so logging food, weight or a
 * workout (which already refresh the dashboard) refresh these too.
 */
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { dashboardKey } from '@/features/dashboard/api';
import { getSupabase } from '@/lib/supabase';
import type { WorkoutSessionRow, WorkoutSetRow } from '@/types/database';

function useUserId(): string | undefined {
  return useAuth().session?.user.id;
}

/** Every weigh-in, newest first (one per day, so 2000 covers years). */
export function useWeightLog() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...dashboardKey(userId), 'progress', 'weights'],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('weight_logs')
        .select('*')
        .eq('user_id', userId!)
        .order('measured_on', { ascending: false })
        .limit(2000);
      if (error) throw error;
      return data;
    },
  });
}

/** Daily totals for every day with food logged, newest first, `limit` days at most. */
export function useNutritionDays(limit: number) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...dashboardKey(userId), 'progress', 'nutrition', limit],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('daily_nutrition')
        .select('*')
        .eq('user_id', userId!)
        .order('logged_on', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data;
    },
  });
}

/** Finished workouts started on or after `fromISO` (local date), with their sets. */
export function useTrainingSince(fromISO: string) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...dashboardKey(userId), 'progress', 'training', fromISO],
    enabled: !!userId,
    queryFn: async (): Promise<{ sessions: WorkoutSessionRow[]; sets: WorkoutSetRow[] }> => {
      const supabase = getSupabase();
      const [y, m, d] = fromISO.split('-').map(Number);
      const from = new Date(y!, m! - 1, d!).toISOString();
      const { data: sessions, error } = await supabase
        .from('workout_sessions')
        .select('*')
        .eq('user_id', userId!)
        .eq('status', 'completed')
        .gte('started_at', from)
        .order('started_at', { ascending: false })
        .limit(500);
      if (error) throw error;
      if (sessions.length === 0) return { sessions, sets: [] };
      const { data: sets, error: setsError } = await supabase
        .from('workout_sets')
        .select('*')
        .in(
          'session_id',
          sessions.map((s) => s.id),
        )
        .limit(10000);
      if (setsError) throw setsError;
      return { sessions, sets };
    },
  });
}
