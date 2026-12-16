/**
 * Training programme data. Saving goes through save_training_program(), which checks Premium
 * and writes the programme and all its days at once. A programme's days are ordinary workout
 * plans, so reading, training, editing and deleting them work with or without Premium.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { dashboardKey } from '@/features/dashboard/api';
import { itemsFor, workoutKey, type PlanWithItems } from '@/features/workout/api';
import { getSupabase } from '@/lib/supabase';
import type { TrainingProgramRow, WorkoutSessionRow } from '@/types/database';

import { toSavePayload, type ProgramDraft, type ProgramSettings } from './generate';
import type { HistorySet } from './progression';

/** Under workoutKey, so finishing a workout or editing a plan refreshes programmes too. */
export const programKey = (userId: string | undefined) => [...workoutKey(userId), 'programs'] as const;

function useUserId(): string | undefined {
  return useAuth().session?.user.id;
}

export type LastWorkout = Pick<WorkoutSessionRow, 'id' | 'plan_id' | 'completed_at'>;
export type ProgramWithDays = TrainingProgramRow & { days: PlanWithItems[]; last: LastWorkout | null };

async function loadPrograms(userId: string, programId?: string): Promise<ProgramWithDays[]> {
  const supabase = getSupabase();
  let query = supabase.from('training_programs').select('*').eq('user_id', userId);
  if (programId) query = query.eq('id', programId);
  const { data: programs, error } = await query.order('created_at', { ascending: false }).limit(100);
  if (error) throw error;
  if (programs.length === 0) return [];
  const { data: plans, error: plansError } = await supabase
    .from('workout_plans')
    .select('*')
    .in(
      'program_id',
      programs.map((p) => p.id),
    )
    .order('program_day', { ascending: true })
    .limit(600);
  if (plansError) throw plansError;
  const items = await itemsFor(plans.map((p) => p.id));
  const { data: sessions, error: sessionsError } = plans.length
    ? await supabase
        .from('workout_sessions')
        .select('id, plan_id, completed_at')
        .in(
          'plan_id',
          plans.map((p) => p.id),
        )
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })
        .limit(200)
    : { data: [] as LastWorkout[], error: null };
  if (sessionsError) throw sessionsError;
  return programs.map((program) => {
    const days = plans.filter((p) => p.program_id === program.id).map((p): PlanWithItems => ({ ...p, items: items.get(p.id) ?? [] }));
    const ids = new Set(days.map((d) => d.id));
    return { ...program, days, last: sessions.find((s) => s.plan_id !== null && ids.has(s.plan_id)) ?? null };
  });
}

export function usePrograms() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...programKey(userId), 'list'],
    enabled: !!userId,
    queryFn: () => loadPrograms(userId!),
  });
}

export function useProgram(programId: string | undefined) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...programKey(userId), 'one', programId],
    enabled: !!userId && !!programId,
    queryFn: async () => (await loadPrograms(userId!, programId))[0] ?? null,
  });
}

/** The day to train next: the one after the last finished day of this programme, else day 1. */
export function nextDayIndex(program: Pick<ProgramWithDays, 'days' | 'last'>): number {
  if (program.days.length === 0) return 0;
  const at = program.last ? program.days.findIndex((d) => d.id === program.last!.plan_id) : -1;
  return at < 0 ? 0 : (at + 1) % program.days.length;
}

export type SaveProgramInput = { name: string; settings: ProgramSettings; draft: ProgramDraft };

export function useSaveProgram() {
  const userId = useUserId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, settings, draft }: SaveProgramInput) => {
      const { data, error } = await getSupabase().rpc('save_training_program', {
        p_name: name,
        p_settings: { session_minutes: settings.minutes, equipment: settings.equipment },
        p_days: toSavePayload(draft),
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: workoutKey(userId) }),
  });
}

/** Deletes a programme and its days. Workouts already done stay in the history. */
export function useDeleteProgram() {
  const userId = useUserId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (programId: string) => {
      const { error } = await getSupabase().from('training_programs').delete().eq('id', programId);
      if (error) throw error;
    },
    onSuccess: () => Promise.all([qc.invalidateQueries({ queryKey: workoutKey(userId) }), qc.invalidateQueries({ queryKey: dashboardKey(userId) })]),
  });
}

/**
 * Logged sets of these exercises, newest first, for progression suggestions. The workout in
 * progress (if any) is left out by the caller with workoutsOf().
 */
export function useSetHistory(exerciseIds: readonly string[], enabled = true) {
  const userId = useUserId();
  const ids = [...new Set(exerciseIds)].sort();
  return useQuery({
    queryKey: [...workoutKey(userId), 'set-history', ids.join(',')],
    enabled: enabled && !!userId && ids.length > 0,
    staleTime: 60_000,
    queryFn: async (): Promise<HistorySet[]> => {
      const { data, error } = await getSupabase()
        .from('workout_sets')
        .select('session_id, exercise_id, weight_kg, reps, is_warmup, completed_at')
        .eq('user_id', userId!)
        .in('exercise_id', ids)
        .order('completed_at', { ascending: false })
        .limit(1000);
      if (error) throw error;
      return data.map((s) => ({ ...s, weight_kg: Number(s.weight_kg) }));
    },
  });
}
