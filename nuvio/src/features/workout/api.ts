/**
 * Workout data: the exercise library, plans, live sessions and history. Everything goes through
 * Row Level Security, so each query only ever sees the signed-in user's rows (plus the built-in
 * library and templates). Multi-row changes use database functions so they are all-or-nothing.
 */
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { dashboardKey } from '@/features/dashboard/api';
import { getSupabase } from '@/lib/supabase';

import { totalVolume } from './derive';
import type {
  Equipment,
  ExerciseRow,
  MuscleGroup,
  PlanItemInput,
  SplitType,
  WorkoutPlanExerciseRow,
  WorkoutPlanRow,
  WorkoutSessionRow,
  WorkoutSetRow,
} from '@/types/database';

/** Every workout query key starts with this, so one invalidation can refresh them all. */
export const workoutKey = (userId: string | undefined) => ['workout', userId] as const;

function useUserId(): string | undefined {
  return useAuth().session?.user.id;
}

function refreshAll(qc: QueryClient, userId: string | undefined) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: workoutKey(userId) }),
    qc.invalidateQueries({ queryKey: dashboardKey(userId) }),
  ]);
}

/** Error shown when the database refuses a second workout in progress. */
export class WorkoutInProgressError extends Error {
  constructor() {
    super('You already have a workout in progress. Finish or discard it first.');
    this.name = 'WorkoutInProgressError';
  }
}

function isUniqueViolation(error: unknown): boolean {
  return !!error && typeof error === 'object' && 'code' in error && error.code === '23505';
}

// ---------------------------------------------------------------------------
// Exercise library
// ---------------------------------------------------------------------------

/** Built-in exercises plus the user's own, sorted by name. */
export function useExercises() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...workoutKey(userId), 'exercises'],
    enabled: !!userId,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await getSupabase().from('exercises').select('*').order('name').limit(1000);
      if (error) throw error;
      return data;
    },
  });
}

/** The library as an id -> exercise map (for showing names next to sets and plan items). */
export function useExerciseMap() {
  const query = useExercises();
  const map = new Map<string, ExerciseRow>((query.data ?? []).map((e) => [e.id, e]));
  return { ...query, map };
}

export type NewExercise = { name: string; primaryMuscle: MuscleGroup; equipment: Equipment; isUnilateral: boolean };

export function useCreateExercise() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (input: NewExercise) => {
      const { data, error } = await getSupabase()
        .from('exercises')
        .insert({
          owner_id: userId!,
          name: input.name.trim(),
          primary_muscle: input.primaryMuscle,
          equipment: input.equipment,
          is_unilateral: input.isUnilateral,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [...workoutKey(userId), 'exercises'] }),
  });
}

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------

export type PlanWithItems = WorkoutPlanRow & { items: WorkoutPlanExerciseRow[] };

export async function itemsFor(planIds: string[]): Promise<Map<string, WorkoutPlanExerciseRow[]>> {
  const map = new Map<string, WorkoutPlanExerciseRow[]>();
  if (planIds.length === 0) return map;
  const { data, error } = await getSupabase()
    .from('workout_plan_exercises')
    .select('*')
    .in('plan_id', planIds)
    .order('position', { ascending: true });
  if (error) throw error;
  for (const item of data) {
    const list = map.get(item.plan_id);
    if (list) list.push(item);
    else map.set(item.plan_id, [item]);
  }
  return map;
}

const SPLIT_ORDER: SplitType[] = ['push', 'pull', 'legs', 'upper', 'lower', 'full_body', 'custom'];

/** Templates were all created at once, so order them by split (push, pull, legs, ...) then name. */
function templateOrder(a: WorkoutPlanRow, b: WorkoutPlanRow): number {
  return SPLIT_ORDER.indexOf(a.split_type) - SPLIT_ORDER.indexOf(b.split_type) || a.name.localeCompare(b.name);
}

/** The user's plans (newest first) and the built-in templates, each with its exercises. */
export function usePlans() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...workoutKey(userId), 'plans'],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('workout_plans')
        .select('*')
        .is('archived_at', null)
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      const items = await itemsFor(data.map((p) => p.id));
      const withItems = data.map((p): PlanWithItems => ({ ...p, items: items.get(p.id) ?? [] }));
      return {
        // Days of a training programme are shown with their programme, not here.
        mine: withItems.filter((p) => p.user_id !== null && p.program_id === null),
        templates: withItems.filter((p) => p.user_id === null).sort(templateOrder),
      };
    },
  });
}

export function usePlan(planId: string | undefined | null) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...workoutKey(userId), 'plan', planId],
    enabled: !!userId && !!planId,
    queryFn: async (): Promise<PlanWithItems | null> => {
      const { data, error } = await getSupabase().from('workout_plans').select('*').eq('id', planId!).maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const items = await itemsFor([data.id]);
      return { ...data, items: items.get(data.id) ?? [] };
    },
  });
}

export type SavePlanInput = {
  planId: string | null;
  name: string;
  description: string;
  split: SplitType;
  items: PlanItemInput[];
};

/** Creates a plan (planId null) or replaces one of the user's plans. Returns the plan id. */
export function useSavePlan() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (input: SavePlanInput) => {
      const { data, error } = await getSupabase().rpc('save_workout_plan', {
        p_plan_id: input.planId,
        p_name: input.name.trim(),
        p_description: input.description.trim() || null,
        p_split_type: input.split,
        p_items: input.items,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: workoutKey(userId) }),
  });
}

/** Copies a template (or one of the user's plans) into the user's plans. Returns the new id. */
export function useCopyPlan() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (planId: string) => {
      const { data, error } = await getSupabase().rpc('copy_workout_plan', { p_source_id: planId });
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: workoutKey(userId) }),
  });
}

/** Deletes one of the user's plans. Past workouts keep their sets; they just lose the link to it. */
export function useDeletePlan() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (planId: string) => {
      const { error } = await getSupabase().from('workout_plans').delete().eq('id', planId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: workoutKey(userId) }),
  });
}

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

/** The workout in progress, if any (there is at most one). */
export function useActiveSession() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...workoutKey(userId), 'active'],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('workout_sessions')
        .select('*')
        .eq('user_id', userId!)
        .eq('status', 'in_progress')
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export type SessionBundle = {
  session: WorkoutSessionRow;
  sets: WorkoutSetRow[];
  /** The plan's targets per exercise (first occurrence), when the session came from a plan. */
  targets: Map<string, WorkoutPlanExerciseRow>;
};

export const sessionKey = (userId: string | undefined, sessionId: string | undefined) =>
  [...workoutKey(userId), 'session', sessionId] as const;

/** One workout with its sets and, if started from a plan, the plan's targets. */
export function useSession(sessionId: string | undefined) {
  const userId = useUserId();
  return useQuery({
    queryKey: sessionKey(userId, sessionId),
    enabled: !!userId && !!sessionId,
    queryFn: async (): Promise<SessionBundle | null> => {
      const supabase = getSupabase();
      const [session, sets] = await Promise.all([
        supabase.from('workout_sessions').select('*').eq('id', sessionId!).maybeSingle(),
        supabase
          .from('workout_sets')
          .select('*')
          .eq('session_id', sessionId!)
          .order('completed_at', { ascending: true })
          .limit(1000),
      ]);
      if (session.error) throw session.error;
      if (sets.error) throw sets.error;
      if (!session.data) return null;
      const targets = new Map<string, WorkoutPlanExerciseRow>();
      if (session.data.plan_id) {
        const items = await itemsFor([session.data.plan_id]);
        for (const item of items.get(session.data.plan_id) ?? []) {
          if (!targets.has(item.exercise_id)) targets.set(item.exercise_id, item);
        }
      }
      return { session: session.data, sets: sets.data, targets };
    },
  });
}

/** Starts a workout, empty (planId null) or from a plan or template. Returns the session id. */
export function useStartSession() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async ({ planId, name }: { planId: string | null; name?: string }) => {
      const { data, error } = await getSupabase().rpc('start_workout_session', { p_plan_id: planId, p_name: name ?? null });
      if (error) throw isUniqueViolation(error) ? new WorkoutInProgressError() : error;
      return data;
    },
    onSuccess: () => refreshAll(qc, userId),
  });
}

export type LogSetInput = { sessionId: string; exerciseId: string; setIndex: number; reps: number; weightKg: number };

/** Saves one completed set. The cached session is updated straight away from the saved row. */
export function useLogSet() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (input: LogSetInput) => {
      const { data, error } = await getSupabase()
        .from('workout_sets')
        .insert({
          session_id: input.sessionId,
          user_id: userId!,
          exercise_id: input.exerciseId,
          set_index: input.setIndex,
          reps: input.reps,
          weight_kg: input.weightKg,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (row) => {
      qc.setQueryData<SessionBundle | null>(sessionKey(userId, row.session_id), (old) =>
        old ? { ...old, sets: [...old.sets.filter((s) => s.id !== row.id), row] } : old,
      );
      return qc.invalidateQueries({ queryKey: sessionKey(userId, row.session_id) });
    },
  });
}

/** Removes a logged set (un-ticking it). */
export function useDeleteSet() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (set: Pick<WorkoutSetRow, 'id' | 'session_id'>) => {
      const { error } = await getSupabase().from('workout_sets').delete().eq('id', set.id);
      if (error) throw error;
      return set;
    },
    onSuccess: (set) => {
      qc.setQueryData<SessionBundle | null>(sessionKey(userId, set.session_id), (old) =>
        old ? { ...old, sets: old.sets.filter((s) => s.id !== set.id) } : old,
      );
      return qc.invalidateQueries({ queryKey: sessionKey(userId, set.session_id) });
    },
  });
}

/**
 * Replaces the session's exercise list (add, remove or reorder). When an exercise is removed,
 * its logged sets in this session are deleted first.
 */
export function useSetSessionExercises() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async ({ sessionId, exerciseIds, removeSetsOf }: { sessionId: string; exerciseIds: string[]; removeSetsOf?: string }) => {
      const supabase = getSupabase();
      if (removeSetsOf) {
        const { error } = await supabase.from('workout_sets').delete().eq('session_id', sessionId).eq('exercise_id', removeSetsOf);
        if (error) throw error;
      }
      const { error } = await supabase.from('workout_sessions').update({ exercise_ids: exerciseIds }).eq('id', sessionId);
      if (error) throw error;
      return sessionId;
    },
    onSuccess: (sessionId) => qc.invalidateQueries({ queryKey: sessionKey(userId, sessionId) }),
  });
}

export function useFinishSession() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      const { error } = await getSupabase().rpc('finish_workout_session', { p_session_id: sessionId });
      if (error) throw error;
      return sessionId;
    },
    onSuccess: () => refreshAll(qc, userId),
  });
}

/** Deletes a workout and all its sets (discarding a live one, or removing one from history). */
export function useDeleteSession() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      const { error } = await getSupabase().from('workout_sessions').delete().eq('id', sessionId);
      if (error) throw error;
      return sessionId;
    },
    onSuccess: (sessionId) => {
      qc.removeQueries({ queryKey: sessionKey(userId, sessionId) });
      return refreshAll(qc, userId);
    },
  });
}

/** Recent sets of these exercises from earlier workouts, newest first (for the "Previous" column). */
export function usePreviousSets(exerciseIds: readonly string[], sessionId: string | undefined) {
  const userId = useUserId();
  const ids = [...exerciseIds].sort();
  return useQuery({
    queryKey: [...workoutKey(userId), 'previous', sessionId, ids.join(',')],
    enabled: !!userId && !!sessionId && ids.length > 0,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('workout_sets')
        .select('*')
        .eq('user_id', userId!)
        .in('exercise_id', ids)
        .neq('session_id', sessionId!)
        .order('completed_at', { ascending: false })
        .limit(400);
      if (error) throw error;
      return data;
    },
  });
}

export type HistoryEntry = WorkoutSessionRow & { setCount: number; volumeKg: number; exerciseCount: number };

/** Finished workouts, newest first, with set counts and volume. */
export function useHistory(limit: number) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...workoutKey(userId), 'history', limit],
    enabled: !!userId,
    queryFn: async (): Promise<HistoryEntry[]> => {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('workout_sessions')
        .select('*')
        .eq('user_id', userId!)
        .eq('status', 'completed')
        .order('started_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      if (data.length === 0) return [];
      const sets = await supabase
        .from('workout_sets')
        .select('*')
        .in(
          'session_id',
          data.map((s) => s.id),
        )
        .limit(5000);
      if (sets.error) throw sets.error;
      return data.map((s) => {
        const mine = sets.data.filter((x) => x.session_id === s.id);
        return {
          ...s,
          setCount: mine.length,
          exerciseCount: new Set(mine.map((x) => x.exercise_id)).size,
          volumeKg: totalVolume(mine),
        };
      });
    },
  });
}

/** Every logged set of one exercise, newest first (for its progress chart and records). */
export function useExerciseHistory(exerciseId: string | undefined) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...workoutKey(userId), 'exercise-history', exerciseId],
    enabled: !!userId && !!exerciseId,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('workout_sets')
        .select('*')
        .eq('user_id', userId!)
        .eq('exercise_id', exerciseId!)
        .order('completed_at', { ascending: false })
        .limit(1000);
      if (error) throw error;
      return data;
    },
  });
}
