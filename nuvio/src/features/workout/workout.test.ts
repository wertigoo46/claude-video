import type { ExerciseRow, WorkoutSetRow } from '@/types/database';

import {
  bestSet,
  estimateOneRepMax,
  estimatePlanMinutes,
  filterExercises,
  formatClock,
  formatMinutes,
  formatPlanItem,
  formatSet,
  kgToWeightInput,
  minutesBetween,
  moveItem,
  newDraftItem,
  nextSetIndex,
  oneRepMaxHistory,
  planSummary,
  previousSets,
  sessionExerciseOrder,
  setsByExercise,
  totalVolume,
  validatePlanDraft,
  weightInputToKg,
} from './derive';

const ex = (name: string, primary_muscle: ExerciseRow['primary_muscle']): ExerciseRow => ({
  id: name,
  owner_id: null,
  name,
  primary_muscle,
  secondary_muscles: [],
  equipment: 'barbell',
  instructions: [],
  tips: [],
  is_unilateral: false,
  created_at: '',
});

let n = 0;
const set = (p: Partial<WorkoutSetRow>): WorkoutSetRow => ({
  id: `s${++n}`,
  session_id: 'a',
  user_id: 'u',
  exercise_id: 'bench',
  set_index: 0,
  reps: 10,
  weight_kg: 60,
  rpe: null,
  is_warmup: false,
  completed_at: '2026-12-01T10:00:00Z',
  ...p,
});

describe('exercise library filter', () => {
  const lib = [ex('Barbell Bench Press', 'chest'), ex('Barbell Curl', 'biceps'), ex('Back Squat', 'quads'), ex('Kettlebell Swing', 'full_body')];

  it('groups muscles into Arms and Legs, and keeps full body under All only', () => {
    expect(filterExercises(lib, 'arms', '').map((e) => e.name)).toEqual(['Barbell Curl']);
    expect(filterExercises(lib, 'legs', '').map((e) => e.name)).toEqual(['Back Squat']);
    expect(filterExercises(lib, 'all', '')).toHaveLength(4);
  });

  it('matches every search word, in any order and case', () => {
    expect(filterExercises(lib, 'all', 'press bench').map((e) => e.name)).toEqual(['Barbell Bench Press']);
    expect(filterExercises(lib, 'all', '  BARBELL ')).toHaveLength(2);
    expect(filterExercises(lib, 'chest', 'curl')).toHaveLength(0);
  });
});

describe('set weights and units', () => {
  it('parses metric and imperial input into kg with two decimals', () => {
    expect(weightInputToKg('62.5', 'metric')).toBe(62.5);
    expect(weightInputToKg('62,5', 'metric')).toBe(62.5);
    expect(weightInputToKg('135', 'imperial')).toBe(61.23);
    expect(weightInputToKg('0', 'metric')).toBe(0);
    expect(weightInputToKg('-5', 'metric')).toBeNull();
    expect(weightInputToKg('abc', 'metric')).toBeNull();
    expect(weightInputToKg('1001', 'metric')).toBeNull();
  });

  it('round-trips stored kg back to what the user typed', () => {
    expect(kgToWeightInput(61.23, 'imperial')).toBe('135');
    expect(kgToWeightInput(62.5, 'metric')).toBe('62.5');
    expect(kgToWeightInput(60, 'metric')).toBe('60');
  });

  it('formats sets, using reps alone for bodyweight sets', () => {
    expect(formatSet(60, 10, 'metric')).toBe('60 kg × 10');
    expect(formatSet(61.23, 5, 'imperial')).toBe('135 lb × 5');
    expect(formatSet(0, 12, 'metric')).toBe('12 reps');
    expect(formatSet(0, 1, 'metric')).toBe('1 rep');
  });
});

describe('strength numbers', () => {
  it('estimates 1RM with the Epley formula', () => {
    expect(estimateOneRepMax(100, 1)).toBe(100);
    expect(estimateOneRepMax(100, 10)).toBeCloseTo(133.33, 2);
    expect(estimateOneRepMax(0, 10)).toBe(0);
    expect(estimateOneRepMax(100, 0)).toBe(0);
  });

  it('counts volume and the best set from working sets only', () => {
    const sets = [set({ weight_kg: 100, reps: 5 }), set({ weight_kg: 80, reps: 10 }), set({ weight_kg: 200, reps: 3, is_warmup: true })];
    expect(totalVolume(sets)).toBe(1300);
    // Estimated 1RM: 100 × 5 -> 116.7 beats 80 × 10 -> 106.7. The warm-up is ignored.
    expect(bestSet(sets)?.weight_kg).toBe(100);
    expect(bestSet([])).toBeNull();
  });

  it('breaks ties by weight, then reps (bodyweight sets have no 1RM)', () => {
    const sets = [set({ weight_kg: 0, reps: 20 }), set({ weight_kg: 0, reps: 25 })];
    expect(bestSet(sets)?.reps).toBe(25);
  });

  it('builds a best-1RM-per-workout history, oldest first', () => {
    const hist = oneRepMaxHistory([
      set({ session_id: 'new', weight_kg: 100, reps: 1, completed_at: '2026-12-08T10:00:00Z' }),
      set({ session_id: 'old', weight_kg: 90, reps: 1, completed_at: '2026-12-01T10:00:00Z' }),
      set({ session_id: 'old', weight_kg: 95, reps: 1, completed_at: '2026-12-01T10:05:00Z' }),
      set({ session_id: 'bw', weight_kg: 0, reps: 10, completed_at: '2026-12-05T10:00:00Z' }),
    ]);
    expect(hist.map((h) => h.value)).toEqual([95, 100]);
    expect(hist[0]?.date).toBe('2026-12-01T10:00:00Z');
  });
});

describe('sessions', () => {
  it('groups sets by exercise in set order', () => {
    const g = setsByExercise([set({ set_index: 2 }), set({ set_index: 0 }), set({ exercise_id: 'row', set_index: 0 })]);
    expect(g.get('bench')?.map((s) => s.set_index)).toEqual([0, 2]);
    expect(g.get('row')).toHaveLength(1);
  });

  it('keeps exercises that have sets even if missing from the session list', () => {
    expect(sessionExerciseOrder({ exercise_ids: ['a', 'b', 'a'] }, [{ exercise_id: 'c' }, { exercise_id: 'b' }])).toEqual(['a', 'b', 'c']);
  });

  it('finds the next free set number', () => {
    expect(nextSetIndex([])).toBe(0);
    expect(nextSetIndex([{ set_index: 0 }, { set_index: 3 }])).toBe(4);
  });

  it('takes "previous" sets from the latest other session per exercise', () => {
    const newestFirst = [
      set({ session_id: 'now', set_index: 0, weight_kg: 70 }),
      set({ session_id: 's2', set_index: 1, weight_kg: 65 }),
      set({ session_id: 's2', set_index: 0, weight_kg: 62.5 }),
      set({ session_id: 's1', set_index: 0, weight_kg: 60 }),
      set({ session_id: 's1', exercise_id: 'row', set_index: 0, weight_kg: 50 }),
    ];
    const prev = previousSets(newestFirst, 'now');
    expect(prev.get('bench')?.map((s) => s.weight_kg)).toEqual([62.5, 65]);
    expect(prev.get('row')?.map((s) => s.weight_kg)).toEqual([50]);
  });

  it('measures and formats durations', () => {
    expect(minutesBetween('2026-12-01T10:00:00Z', '2026-12-01T10:46:20Z')).toBe(46);
    expect(minutesBetween('2026-12-01T10:00:00Z', '2026-12-01T09:00:00Z')).toBe(0);
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(60)).toBe('1 h');
    expect(formatMinutes(75)).toBe('1 h 15 min');
    expect(formatClock(65)).toBe('1:05');
    expect(formatClock(3725)).toBe('1:02:05');
    expect(formatClock(-3)).toBe('0:00');
  });
});

describe('plans', () => {
  const item = { target_sets: 3, rep_min: 8, rep_max: 12, rest_seconds: 90 };

  it('describes plan items and estimates length', () => {
    expect(formatPlanItem(item)).toBe('3 sets × 8–12 · 90 s rest');
    expect(formatPlanItem({ ...item, target_sets: 1, rep_min: 5, rep_max: 5 })).toBe('1 set × 5 · 90 s rest');
    // 6 × 3 sets × (45 + 90) s = 40.5 min -> 40
    expect(estimatePlanMinutes(Array(6).fill(item))).toBe(40);
    expect(planSummary(Array(6).fill(item))).toBe('6 exercises · 18 sets · about 40 min');
    expect(planSummary([])).toBe('0 exercises');
  });

  it('validates the editor and builds RPC items', () => {
    const a = newDraftItem('bench');
    const b = { ...newDraftItem('row'), sets: '4', repMin: '6', repMax: '8', rest: '120' };
    const ok = validatePlanDraft({ name: ' Upper A ', description: '', split: 'upper', items: [a, b] });
    expect(ok.items).toEqual([
      { exercise_id: 'bench', target_sets: 3, rep_min: 8, rep_max: 12, rest_seconds: 90 },
      { exercise_id: 'row', target_sets: 4, rep_min: 6, rep_max: 8, rest_seconds: 120 },
    ]);
    expect(a.key).not.toBe(b.key);
  });

  it('reports each invalid field', () => {
    const bad = { ...newDraftItem('x'), repMin: '12', repMax: '8' };
    const noSets = { ...newDraftItem('y'), sets: '0' };
    const res = validatePlanDraft({ name: '  ', description: 'x'.repeat(501), split: 'custom', items: [bad, noSets] });
    expect(res.items).toBeNull();
    expect(res.errors.name).toBeDefined();
    expect(res.errors.description).toBeDefined();
    expect(res.errors.rows[bad.key]).toMatch(/lower rep/);
    expect(res.errors.rows[noSets.key]).toMatch(/Sets/);
    expect(validatePlanDraft({ name: 'A', description: '', split: 'custom', items: [] }).errors.items).toBeDefined();
    expect(validatePlanDraft({ name: 'A', description: '', split: 'custom', items: [{ ...newDraftItem('z'), sets: '2.5' }] }).items).toBeNull();
  });

  it('moves items up and down within bounds', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
    expect(moveItem(['a', 'b', 'c'], 0, -1)).toEqual(['a', 'b', 'c']);
    expect(moveItem(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'b', 'c']);
  });
});
