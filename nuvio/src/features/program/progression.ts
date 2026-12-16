/**
 * Premium progression suggestions: "double progression", worked out from the sets the user
 * logged. Nothing is guessed: with no sets logged, the suggestion says so.
 *
 *  - Every planned set at the top weight reached the top of the rep range -> add weight
 *    (a step that suits the equipment and the muscle, in the user's units).
 *  - Two workouts in a row at the same weight with the best set under the bottom of the
 *    range -> drop the weight about 10%.
 *  - Otherwise -> keep the weight and aim for one more rep.
 *  - Bodyweight with no added load at the top of the range -> make it harder.
 */
import type { UnitSystem } from '@/features/profile/units';
import type { Equipment, MuscleGroup, WorkoutSetRow } from '@/types/database';

export type HistorySet = Pick<WorkoutSetRow, 'session_id' | 'exercise_id' | 'weight_kg' | 'reps' | 'is_warmup' | 'completed_at'>;
export type RepTarget = { target_sets: number; rep_min: number; rep_max: number };
export type ExerciseKind = { equipment: Equipment; primary_muscle: MuscleGroup };

export type Suggestion =
  | { kind: 'start'; reps: number }
  | { kind: 'increase'; weightKg: number; fromKg: number; reps: number }
  | { kind: 'repeat'; weightKg: number; reps: number; setsDone: number }
  | { kind: 'deload'; weightKg: number; fromKg: number; reps: number }
  | { kind: 'harder'; reps: number };

const LB = 0.45359237;
const LOWER: ReadonlySet<MuscleGroup> = new Set(['quads', 'hamstrings', 'glutes', 'calves']);

/** The weight step to add, in the user's units. */
export function increment(ex: ExerciseKind, units: UnitSystem): number {
  const lower = LOWER.has(ex.primary_muscle);
  if (units === 'imperial') {
    if (ex.equipment === 'kettlebell') return 10;
    if (ex.equipment === 'dumbbell') return 5;
    if (ex.equipment === 'barbell' || ex.equipment === 'machine' || ex.equipment === 'cable') return lower ? 10 : 5;
    return 5;
  }
  if (ex.equipment === 'kettlebell') return 4;
  if (ex.equipment === 'dumbbell') return 2;
  if (ex.equipment === 'barbell' || ex.equipment === 'machine' || ex.equipment === 'cable') return lower ? 5 : 2.5;
  return 2.5;
}

/** The smallest step the equipment usually allows (used to round a lighter weight down). */
function smallStep(ex: ExerciseKind, units: UnitSystem): number {
  if (units === 'imperial') return ex.equipment === 'kettlebell' ? 10 : 5;
  return ex.equipment === 'kettlebell' ? 4 : ex.equipment === 'dumbbell' ? 2 : 2.5;
}

const toUnit = (kg: number, units: UnitSystem) => Math.round((units === 'imperial' ? kg / LB : kg) * 10) / 10;
const toKg = (v: number, units: UnitSystem) => Math.round((units === 'imperial' ? v * LB : v) * 100) / 100;

/**
 * Working sets of one exercise grouped by workout, newest workout first. Warm-ups and sets of
 * `excludeSessionId` (the workout in progress) are left out.
 */
export function workoutsOf(sets: readonly HistorySet[], exerciseId: string, excludeSessionId?: string): HistorySet[][] {
  const groups = new Map<string, HistorySet[]>();
  const sorted = sets
    .filter((s) => s.exercise_id === exerciseId && s.session_id !== excludeSessionId && !s.is_warmup && s.reps > 0)
    .sort((a, b) => b.completed_at.localeCompare(a.completed_at));
  for (const s of sorted) {
    const list = groups.get(s.session_id);
    if (list) list.push(s);
    else groups.set(s.session_id, [s]);
  }
  return [...groups.values()];
}

function topOf(workout: readonly HistorySet[]) {
  const top = Math.max(...workout.map((s) => Number(s.weight_kg)));
  const atTop = workout.filter((s) => Math.abs(Number(s.weight_kg) - top) < 0.01);
  return { top, atTop, best: Math.max(...atTop.map((s) => s.reps)), lowest: Math.min(...atTop.map((s) => s.reps)) };
}

/** The suggestion for the next workout of this exercise. `workouts` from workoutsOf(). */
export function suggestNext(target: RepTarget, ex: ExerciseKind, workouts: readonly (readonly HistorySet[])[], units: UnitSystem): Suggestion {
  const last = workouts[0];
  if (!last || last.length === 0) return { kind: 'start', reps: target.rep_max };
  const now = topOf(last);
  const allSets = now.atTop.length >= target.target_sets;
  const allAtTopOfRange = now.lowest >= target.rep_max;

  if (now.top <= 0) {
    if (allSets && allAtTopOfRange) return { kind: 'harder', reps: target.rep_max };
    return { kind: 'repeat', weightKg: 0, reps: Math.min(target.rep_max, now.lowest + 1), setsDone: now.atTop.length };
  }
  if (allSets && allAtTopOfRange) {
    const next = toUnit(now.top, units) + increment(ex, units);
    return { kind: 'increase', weightKg: toKg(next, units), fromKg: now.top, reps: target.rep_min };
  }
  const before = workouts[1];
  if (before && before.length > 0) {
    const prev = topOf(before);
    if (Math.abs(prev.top - now.top) < 0.01 && now.best < target.rep_min && prev.best < target.rep_min) {
      const step = smallStep(ex, units);
      const lighter = Math.max(step, Math.floor((toUnit(now.top, units) * 0.9) / step) * step);
      return { kind: 'deload', weightKg: toKg(lighter, units), fromKg: now.top, reps: target.rep_max };
    }
  }
  return { kind: 'repeat', weightKg: now.top, reps: Math.min(target.rep_max, Math.max(target.rep_min, now.lowest + 1)), setsDone: now.atTop.length };
}

/** The weight and reps to pre-fill in the next workout, or null when there is nothing to suggest. */
export function suggestedSet(s: Suggestion): { weightKg: number; reps: number } | null {
  switch (s.kind) {
    case 'increase':
    case 'deload':
    case 'repeat':
      return { weightKg: s.weightKg, reps: s.reps };
    default:
      return null;
  }
}

const fmt = (kg: number, units: UnitSystem) => `${toUnit(kg, units)} ${units === 'imperial' ? 'lb' : 'kg'}`;

/** Wording for a suggestion: a short headline and the reason, from the user's own sets. */
export function describeSuggestion(s: Suggestion, target: RepTarget, units: UnitSystem): { title: string; reason: string } {
  const range = target.rep_min === target.rep_max ? `${target.rep_min}` : `${target.rep_min}–${target.rep_max}`;
  switch (s.kind) {
    case 'start':
      return {
        title: 'No sets logged yet',
        reason: `Start with a weight you can lift for ${range} reps with 1–2 reps to spare. Suggestions appear after your first workout.`,
      };
    case 'increase':
      return {
        title: `Go up to ${fmt(s.weightKg, units)}`,
        reason: `Last time every set at ${fmt(s.fromKg, units)} reached ${target.rep_max} reps. Aim for ${range} at the new weight.`,
      };
    case 'deload':
      return {
        title: `Drop to ${fmt(s.weightKg, units)}`,
        reason: `Two workouts in a row at ${fmt(s.fromKg, units)} stayed under ${target.rep_min} reps. Build back up from a lighter weight.`,
      };
    case 'harder':
      return {
        title: 'Make it harder',
        reason: `You reached ${target.rep_max} reps on every set. Add a set, lower more slowly, or use a harder version.`,
      };
    case 'repeat':
      if (s.weightKg <= 0) {
        return { title: `Aim for ${s.reps} reps a set`, reason: `Same exercise, one more rep than last time, until every set reaches ${target.rep_max}.` };
      }
      return s.setsDone < target.target_sets
        ? {
            title: `Stay at ${fmt(s.weightKg, units)}`,
            reason: `Last time you did ${s.setsDone} of ${target.target_sets} sets at this weight. Do all ${target.target_sets} before going up.`,
          }
        : {
            title: `Stay at ${fmt(s.weightKg, units)}, aim for ${s.reps}+ reps`,
            reason: `Go up once every set reaches ${target.rep_max} reps.`,
          };
  }
}
