import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { profileKey, type ProfileBundle } from '@/features/profile/api';
import { targetsFromBundle } from '@/features/profile/derive';
import { toISODate } from '@/lib/dates';
import { getSupabase } from '@/lib/supabase';

import { addDays } from './derive';

/** Every dashboard query starts with this key, so one invalidation refreshes them all. */
export const dashboardKey = (userId: string | undefined) => ['dashboard', userId] as const;

function useUserId(): string | undefined {
  return useAuth().session?.user.id;
}

/** Today's totals from the `daily_nutrition` view, or null when nothing is logged. */
export function useDayNutrition(dateISO: string) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...dashboardKey(userId), 'nutrition', dateISO],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('daily_nutrition')
        .select('*')
        .eq('user_id', userId!)
        .eq('logged_on', dateISO)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

/** Weigh-ins of roughly the last three months, newest first. */
export function useWeightHistory(today: Date) {
  const userId = useUserId();
  const since = toISODate(addDays(today, -90));
  return useQuery({
    queryKey: [...dashboardKey(userId), 'weights', since],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('weight_logs')
        .select('*')
        .eq('user_id', userId!)
        .gte('measured_on', since)
        .order('measured_on', { ascending: false })
        .limit(120);
      if (error) throw error;
      return data;
    },
  });
}

/** Sessions started this week (Monday 00:00 local to next Monday), plus any still in progress. */
export function useWeekSessions(weekStart: Date) {
  const userId = useUserId();
  const from = weekStart.toISOString();
  const to = addDays(weekStart, 7).toISOString();
  return useQuery({
    queryKey: [...dashboardKey(userId), 'sessions', from],
    enabled: !!userId,
    queryFn: async () => {
      const supabase = getSupabase();
      const [week, open] = await Promise.all([
        supabase
          .from('workout_sessions')
          .select('*')
          .eq('user_id', userId!)
          .gte('started_at', from)
          .lt('started_at', to)
          .order('started_at', { ascending: true }),
        // A session left open from an earlier day still counts as "in progress".
        supabase.from('workout_sessions').select('*').eq('user_id', userId!).eq('status', 'in_progress').limit(1),
      ]);
      if (week.error) throw week.error;
      if (open.error) throw open.error;
      const extra = open.data.filter((s) => !week.data.some((w) => w.id === s.id));
      return [...extra, ...week.data];
    },
  });
}

/**
 * Saves today's weight (replacing an earlier entry for today). When the user's targets are
 * calculated, they are recalculated from the new weight, as when editing profile details.
 */
export function useLogWeight() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async ({ weightKg, dateISO, bundle }: { weightKg: number; dateISO: string; bundle: ProfileBundle }) => {
      const supabase = getSupabase();
      const { error } = await supabase
        .from('weight_logs')
        .upsert({ user_id: userId!, measured_on: dateISO, weight_kg: weightKg }, { onConflict: 'user_id,measured_on' });
      if (error) throw error;

      const goal = bundle.goal;
      if (goal && goal.targets_source === 'calculated') {
        const t = targetsFromBundle(bundle, { weightKg });
        if (t) {
          const { error: goalError } = await supabase
            .from('fitness_goals')
            .update({ calorie_target: t.calories, protein_g: t.proteinG, carbs_g: t.carbsG, fat_g: t.fatG })
            .eq('id', goal.id);
          if (goalError) throw goalError;
        }
      }
    },
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: dashboardKey(userId) }),
        qc.invalidateQueries({ queryKey: profileKey(userId) }),
      ]),
  });
}
