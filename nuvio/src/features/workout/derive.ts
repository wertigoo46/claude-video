/**
 * Pure workout logic: labels, unit conversion for sets, strength estimates, plan validation and
 * grouping of logged sets. No React and no network, so it is unit tested in workout.test.ts.
 */
import { kgToLb, lbToKg, parseNumber, type UnitSystem } from '@/features/profile/units';
import { formatDecimal } from '@/lib/format';
import type {
  Equipment,
  ExerciseRow,
  MuscleGroup,
  PlanItemInput,
  SplitType,
  WorkoutPlanExerciseRow,
  WorkoutSessionRow,
  WorkoutSetRow,
} from '@/types/database';

// ---------------------------------------------------------------------------
// Labels and filters
// ---------------------------------------------------------------------------

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  core: 'Core',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  full_body: 'Full body',
  cardio: 'Cardio',
};

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  machine: 'Machine',
  cable: 'Cable',
  bodyweight: 'Bodyweight',
  kettlebell: 'Kettlebell',
  band: 'Band',
  other: 'Other',
};

export const SPLIT_LABELS: Record<SplitType, string> = {
  push: 'Push',
  pull: 'Pull',
  legs: 'Legs',
  upper: 'Upper body',
  lower: 'Lower body',
  full_body: 'Full body',
  custom: 'Custom',
};

export const SPLIT_OPTIONS = (Object.keys(SPLIT_LABELS) as SplitType[]).map((value) => ({
  value,
  title: SPLIT_LABELS[value],
}));

export const MUSCLE_OPTIONS = (Object.keys(MUSCLE_LABELS) as MuscleGroup[]).map((value) => ({
  value,
  title: MUSCLE_LABELS[value],
}));

export const EQUIPMENT_OPTIONS = (Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((value) => ({
  value,
  title: EQUIPMENT_LABELS[value],
}));

/** Library filters. "Arms" and "Legs" group several muscles; full body and cardio only show under All. */
export type MuscleFilter = 'all' | 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'core';

export const MUSCLE_FILTERS: readonly { value: MuscleFilter; title: string }[] = [
  { value: 'all', title: 'All' },
  { value: 'chest', title: 'Chest' },
  { value: 'back', title: 'Back' },
  { value: 'shoulders', title: 'Shoulders' },
  { value: 'arms', title: 'Arms' },
  { value: 'legs', title: 'Legs' },
  { value: 'core', title: 'Core' },
];

const FILTER_MUSCLES: Record<Exclude<MuscleFilter, 'all'>, readonly MuscleGroup[]> = {
  chest: ['chest'],
  back: ['back'],
  shoulders: ['shoulders'],
  arms: ['biceps', 'triceps', 'forearms'],
  legs: ['quads', 'hamstrings', 'glutes', 'calves'],
  core: ['core'],
};

/** Exercises matching a filter and a search text (every word must appear in the name). */
export function filterExercises(exercises: readonly ExerciseRow[], filter: MuscleFilter, search: string): ExerciseRow[] {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return exercises.filter((e) => {
    if (filter !== 'all' && !FILTER_MUSCLES[filter].includes(e.primary_muscle)) return false;
    const name = e.name.toLowerCase();
    return words.every((w) => name.includes(w));
  });
}

// ---------------------------------------------------------------------------
// Weights in sets (the database stores kg with two decimals)
// ---------------------------------------------------------------------------

/** Parses a weight typed in the user's units. Returns kg, or null if it isn't a valid weight. */
export function weightInputToKg(input: string, units: UnitSystem): number | null {
  const n = parseNumber(input);
  if (n === null || n < 0) return null;
  const kg = units === 'imperial' ? lbToKg(n) : n;
  if (kg > 1000) return null;
  return Math.round(kg * 100) / 100;
}

/** kg -> the number shown in an input, in the user's units ("62.5", "135"). */
export function kgToWeightInput(kg: number, units: UnitSystem): string {
  return formatDecimal(units === 'imperial' ? kgToLb(kg) : kg);
}

export const weightUnit = (units: UnitSystem) => (units === 'imperial' ? 'lb' : 'kg');

/** "60 kg × 10", or "12 reps" for a set without added weight. */
export function formatSet(weightKg: number, reps: number, units: UnitSystem): string {
  if (weightKg === 0) return `${reps} ${reps === 1 ? 'rep' : 'reps'}`;
  return `${kgToWeightInput(weightKg, units)} ${weightUnit(units)} × ${reps}`;
}

/** Whole kg or lb with grouping, for total volume ("12,450 kg"). */
export function formatVolume(kg: number, units: UnitSystem): string {
  const value = units === 'imperial' ? kgToLb(kg) : kg;
  return `${Math.round(value).toLocaleString('en-MY')} ${weightUnit(units)}`;
}

// ---------------------------------------------------------------------------
// Strength numbers
// ---------------------------------------------------------------------------

/**
 * Estimated one-rep max (Epley formula). An estimate only, and only meaningful for sets of
 * roughly 1 to 12 reps; sets with no weight or no reps give 0.
 */
export function estimateOneRepMax(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

type SetLike = Pick<WorkoutSetRow, 'weight_kg' | 'reps' | 'is_warmup'>;

/** Total weight moved (weight × reps) of the working sets. */
export function totalVolume(sets: readonly SetLike[]): number {
  return sets.reduce((sum, s) => (s.is_warmup ? sum : sum + Number(s.weight_kg) * s.reps), 0);
}

/** The strongest working set: highest estimated 1RM, then heaviest, then most reps. */
export function bestSet<T extends SetLike>(sets: readonly T[]): T | null {
  let best: T | null = null;
  for (const s of sets) {
    if (s.is_warmup) continue;
    if (!best) {
      best = s;
      continue;
    }
    const a = estimateOneRepMax(Number(s.weight_kg), s.reps);
    const b = estimateOneRepMax(Number(best.weight_kg), best.reps);
    if (a > b || (a === b && (Number(s.weight_kg) > Number(best.weight_kg) || (Number(s.weight_kg) === Number(best.weight_kg) && s.reps > best.reps)))) {
      best = s;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

/** Sets grouped by exercise, each group in set order. */
export function setsByExercise<T extends Pick<WorkoutSetRow, 'exercise_id' | 'set_index'>>(sets: readonly T[]): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const s of sets) {
    const list = map.get(s.exercise_id);
    if (list) list.push(s);
    else map.set(s.exercise_id, [s]);
  }
  for (const list of map.values()) list.sort((a, b) => a.set_index - b.set_index);
  return map;
}

/** The session's exercises in order, plus any exercise that has sets but is missing from the list. */
export function sessionExerciseOrder(session: Pick<WorkoutSessionRow, 'exercise_ids'>, sets: readonly Pick<WorkoutSetRow, 'exercise_id'>[]): string[] {
  const order = [...new Set(session.exercise_ids)];
  for (const s of sets) if (!order.includes(s.exercise_id)) order.push(s.exercise_id);
  return order;
}

/** First unused set number for an exercise (rows can be logged out of order). */
export function nextSetIndex(sets: readonly Pick<WorkoutSetRow, 'set_index'>[]): number {
  return sets.reduce((max, s) => Math.max(max, s.set_index + 1), 0);
}

/**
 * For the "Previous" column: per exercise, the sets of the most recent other session in which
 * it was done. `sets` must be ordered newest first.
 */
export function previousSets<T extends Pick<WorkoutSetRow, 'exercise_id' | 'session_id' | 'set_index'>>(
  sets: readonly T[],
  currentSessionId: string,
): Map<string, T[]> {
  const sessionFor = new Map<string, string>();
  const out = new Map<string, T[]>();
  for (const s of sets) {
    if (s.session_id === currentSessionId) continue;
    const chosen = sessionFor.get(s.exercise_id);
    if (chosen === undefined) sessionFor.set(s.exercise_id, s.session_id);
    else if (chosen !== s.session_id) continue;
    const list = out.get(s.exercise_id);
    if (list) list.push(s);
    else out.set(s.exercise_id, [s]);
  }
  for (const list of out.values()) list.sort((a, b) => a.set_index - b.set_index);
  return out;
}

/** Best estimated 1RM per workout, oldest first, for an exercise's progress chart. */
export function oneRepMaxHistory(sets: readonly Pick<WorkoutSetRow, 'session_id' | 'weight_kg' | 'reps' | 'is_warmup' | 'completed_at'>[]) {
  const bySession = new Map<string, { date: string; value: number }>();
  for (const s of sets) {
    if (s.is_warmup) continue;
    const value = estimateOneRepMax(Number(s.weight_kg), s.reps);
    const prev = bySession.get(s.session_id);
    if (!prev) bySession.set(s.session_id, { date: s.completed_at, value });
    else {
      prev.value = Math.max(prev.value, value);
      if (s.completed_at < prev.date) prev.date = s.completed_at;
    }
  }
  return [...bySession.values()].filter((p) => p.value > 0).sort((a, b) => a.date.localeCompare(b.date));
}

/** Minutes between two instants, never negative. */
export function minutesBetween(startISO: string, end: Date | string): number {
  const ms = (typeof end === 'string' ? Date.parse(end) : end.getTime()) - Date.parse(startISO);
  return Math.max(0, Math.round(ms / 60000));
}

/** 45 -> "45 min", 75 -> "1 h 15 min". */
export function formatMinutes(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Seconds as a clock: 65 -> "1:05", 3725 -> "1:02:05". */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------

type PlanItemLike = Pick<WorkoutPlanExerciseRow, 'target_sets' | 'rep_min' | 'rep_max' | 'rest_seconds'>;

/** "8–12" or "5". */
export function formatRepRange(min: number, max: number): string {
  return min === max ? `${min}` : `${min}–${max}`;
}

/** "3 sets × 8–12 · 90 s rest". */
export function formatPlanItem(item: PlanItemLike): string {
  return `${item.target_sets} ${item.target_sets === 1 ? 'set' : 'sets'} × ${formatRepRange(item.rep_min, item.rep_max)} · ${item.rest_seconds} s rest`;
}

/**
 * Rough length of a plan: about 45 s per set plus the rest after it, rounded to 5 minutes.
 * Shown as "about N min" because real sessions vary a lot.
 */
export function estimatePlanMinutes(items: readonly PlanItemLike[]): number {
  const seconds = items.reduce((sum, i) => sum + i.target_sets * (45 + i.rest_seconds), 0);
  return Math.max(5, Math.round(seconds / 60 / 5) * 5);
}

/** "6 exercises · 18 sets · about 55 min". */
export function planSummary(items: readonly PlanItemLike[]): string {
  const sets = items.reduce((sum, i) => sum + i.target_sets, 0);
  const ex = `${items.length} ${items.length === 1 ? 'exercise' : 'exercises'}`;
  if (items.length === 0) return ex;
  return `${ex} · ${sets} sets · about ${estimatePlanMinutes(items)} min`;
}

/** One exercise in the plan editor, with numbers as typed. */
export type DraftItem = {
  key: string;
  exerciseId: string;
  sets: string;
  repMin: string;
  repMax: string;
  rest: string;
};

export type PlanDraft = { name: string; description: string; split: SplitType; items: DraftItem[] };

export type PlanErrors = {
  name?: string;
  description?: string;
  items?: string;
  rows: Record<string, string>;
};

function wholeNumber(input: string, min: number, max: number): number | null {
  const n = parseNumber(input);
  return n !== null && Number.isInteger(n) && n >= min && n <= max ? n : null;
}

/** Validates the editor's form. Returns the RPC items when valid, otherwise errors per field. */
export function validatePlanDraft(draft: PlanDraft): { items: PlanItemInput[] | null; errors: PlanErrors } {
  const errors: PlanErrors = { rows: {} };
  const name = draft.name.trim();
  if (!name) errors.name = 'Give your plan a name.';
  else if (name.length > 80) errors.name = 'Use 80 characters or fewer.';
  if (draft.description.trim().length > 500) errors.description = 'Use 500 characters or fewer.';
  if (draft.items.length === 0) errors.items = 'Add at least one exercise.';
  else if (draft.items.length > 30) errors.items = 'A plan can have up to 30 exercises.';

  const items: PlanItemInput[] = [];
  for (const d of draft.items) {
    const sets = wholeNumber(d.sets, 1, 20);
    const repMin = wholeNumber(d.repMin, 1, 100);
    const repMax = wholeNumber(d.repMax, 1, 100);
    const rest = wholeNumber(d.rest, 0, 900);
    if (sets === null) errors.rows[d.key] = 'Sets: a whole number from 1 to 20.';
    else if (repMin === null || repMax === null) errors.rows[d.key] = 'Reps: whole numbers from 1 to 100.';
    else if (repMin > repMax) errors.rows[d.key] = 'The lower rep number can’t be above the upper one.';
    else if (rest === null) errors.rows[d.key] = 'Rest: 0 to 900 seconds.';
    else items.push({ exercise_id: d.exerciseId, target_sets: sets, rep_min: repMin, rep_max: repMax, rest_seconds: rest });
  }

  const valid = !errors.name && !errors.description && !errors.items && Object.keys(errors.rows).length === 0;
  return { items: valid ? items : null, errors };
}

let draftCounter = 0;
/** A new editor row with the usual defaults (3 × 8–12, 90 s rest). */
export function newDraftItem(exerciseId: string, from?: PlanItemLike): DraftItem {
  draftCounter += 1;
  return {
    key: `item-${draftCounter}`,
    exerciseId,
    sets: String(from?.target_sets ?? 3),
    repMin: String(from?.rep_min ?? 8),
    repMax: String(from?.rep_max ?? 12),
    rest: String(from?.rest_seconds ?? 90),
  };
}

/** Moves the item at `index` up (-1) or down (+1). Out-of-range moves return the same array. */
export function moveItem<T>(list: readonly T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) return [...list];
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item as T);
  return copy;
}
