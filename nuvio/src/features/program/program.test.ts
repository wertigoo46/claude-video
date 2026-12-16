import { readFileSync } from 'fs';
import { join } from 'path';

import type { ExperienceLevel, GoalType } from '@/features/profile/targets';
import type { Equipment, MuscleGroup } from '@/types/database';

import {
  dayMinutes,
  DAYS_CHOICES,
  defaultProgramName,
  generateProgram,
  missingExercises,
  MINUTES_CHOICES,
  PATTERNS,
  ProgramError,
  PROGRAM_EXERCISE_NAMES,
  suggestedWeek,
  swapExercise,
  toSavePayload,
  type LibraryExercise,
  type ProgramEquipment,
  type ProgramSettings,
} from './generate';
import { describeSuggestion, increment, suggestedSet, suggestNext, workoutsOf, type HistorySet } from './progression';

/** The built-in exercise library, read from the migration that seeds it. */
function library(): (LibraryExercise & { primary_muscle: MuscleGroup })[] {
  const sql = readFileSync(join(__dirname, '../../../supabase/migrations/20261214000000_workouts.sql'), 'utf8');
  const re = /^\('((?:[^']|'')+)', '([a-z_]+)', '[^']*', '([a-z]+)', (?:true|false),/gm;
  return [...sql.matchAll(re)].map((m, i) => ({
    id: `ex-${i}`,
    name: m[1]!.replace(/''/g, "'"),
    primary_muscle: m[2] as MuscleGroup,
    equipment: m[3] as Equipment,
  }));
}

const lib = library();
const base: ProgramSettings = { goal: 'build_muscle', experience: 'intermediate', daysPerWeek: 4, minutes: 60, equipment: 'gym' };
const GOALS: GoalType[] = ['lose_fat', 'maintain', 'build_muscle'];
const LEVELS: ExperienceLevel[] = ['beginner', 'intermediate', 'advanced'];
const KITS: ProgramEquipment[] = ['gym', 'dumbbells', 'bodyweight'];

describe('programme builder', () => {
  it('uses only exercises that exist in the library', () => {
    expect(lib.length).toBe(43);
    expect(missingExercises(lib)).toEqual([]);
    expect(PROGRAM_EXERCISE_NAMES.length).toBeGreaterThan(30);
  });

  it('builds every combination: right number of days, 3+ exercises, no repeats in a day, within the time', () => {
    for (const goal of GOALS)
      for (const experience of LEVELS)
        for (const equipment of KITS)
          for (const daysPerWeek of DAYS_CHOICES)
            for (const minutes of MINUTES_CHOICES) {
              const s = { goal, experience, equipment, daysPerWeek, minutes };
              const p = generateProgram(lib, s);
              expect(p.days).toHaveLength(daysPerWeek);
              for (const d of p.days) {
                expect(d.items.length).toBeGreaterThanOrEqual(3);
                expect(new Set(d.items.map((i) => i.exercise.id)).size).toBe(d.items.length);
                expect(dayMinutes(d)).toBeLessThanOrEqual(minutes + 5);
                for (const i of d.items) {
                  expect(i.rep_min).toBeLessThanOrEqual(i.rep_max);
                  expect(i.target_sets).toBeGreaterThanOrEqual(2);
                  expect(i.target_sets).toBeLessThanOrEqual(4);
                }
              }
            }
  });

  it('respects the equipment', () => {
    const allowed: Record<ProgramEquipment, Equipment[]> = { gym: [], dumbbells: ['dumbbell', 'bodyweight'], bodyweight: ['bodyweight'] };
    for (const equipment of ['dumbbells', 'bodyweight'] as const) {
      for (const daysPerWeek of DAYS_CHOICES) {
        const p = generateProgram(lib, { ...base, equipment, daysPerWeek });
        for (const i of p.days.flatMap((d) => d.items)) expect(allowed[equipment]).toContain(i.exercise.equipment);
      }
    }
  });

  it('chooses the split from days a week and experience', () => {
    const names = (s: Partial<ProgramSettings>) => generateProgram(lib, { ...base, ...s }).days.map((d) => d.name);
    expect(names({ daysPerWeek: 2 })).toEqual(['Full body A', 'Full body B']);
    expect(names({ daysPerWeek: 3, experience: 'beginner' })).toEqual(['Full body A', 'Full body B', 'Full body C']);
    expect(names({ daysPerWeek: 3 })).toEqual(['Push', 'Pull', 'Legs']);
    expect(names({ daysPerWeek: 4 })).toEqual(['Upper A', 'Lower A', 'Upper B', 'Lower B']);
    expect(names({ daysPerWeek: 6 })).toEqual(['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B']);
    expect(names({ daysPerWeek: 3, equipment: 'bodyweight' })).toEqual(['Full body A', 'Full body B', 'Full body C']);
    expect(suggestedWeek(3)).toEqual(['Mon', 'Wed', 'Fri']);
  });

  it('sets reps and rest from the goal and experience', () => {
    const day = (s: Partial<ProgramSettings>) => generateProgram(lib, { ...base, ...s }).days[0]!.items;
    const squat = (s: Partial<ProgramSettings>) => generateProgram(lib, { ...base, ...s }).days[1]!.items.find((i) => i.exercise.name === 'Back Squat')!;
    expect(squat({})).toMatchObject({ rep_min: 5, rep_max: 8, rest_seconds: 150, target_sets: 3 });
    expect(squat({ experience: 'advanced' }).target_sets).toBe(4);
    expect(squat({ experience: 'beginner', daysPerWeek: 4 })).toMatchObject({ rep_min: 6, rep_max: 10 });
    expect(squat({ goal: 'lose_fat' })).toMatchObject({ rep_min: 8, rep_max: 12, rest_seconds: 90 });
    const lateral = day({}).find((i) => i.exercise.name === 'Lateral Raise')!;
    expect(lateral).toMatchObject({ rep_min: 10, rep_max: 15, rest_seconds: 60 });
    const pushups = day({ equipment: 'bodyweight' }).find((i) => i.exercise.name === 'Push-up')!;
    expect(pushups).toMatchObject({ rep_min: 8, rep_max: 15 });
  });

  it('fits more exercises in a longer session', () => {
    const count = (minutes: 30 | 75) => generateProgram(lib, { ...base, minutes }).days[0]!.items.length;
    expect(count(75)).toBeGreaterThan(count(30));
    const short = generateProgram(lib, { ...base, minutes: 30, experience: 'advanced' });
    for (const i of short.days.flatMap((d) => d.items)) {
      expect(i.target_sets).toBeLessThanOrEqual(3);
      expect(i.rest_seconds).toBeLessThanOrEqual(120);
    }
  });

  it('B days use different exercises from A days where the equipment allows', () => {
    const p = generateProgram(lib, base);
    const a = new Set(p.days[0]!.items.map((i) => i.exercise.name));
    const b = p.days[2]!.items.map((i) => i.exercise.name);
    expect(b.filter((n) => !a.has(n)).length).toBeGreaterThanOrEqual(3);
  });

  it('is the same for the same choices', () => {
    expect(generateProgram(lib, base)).toEqual(generateProgram(lib, base));
  });

  it('swaps an exercise for another one of the same movement', () => {
    const p = generateProgram(lib, base);
    const first = p.days[0]!.items[0]!;
    expect(first.exercise.name).toBe('Barbell Bench Press');
    const swapped = swapExercise(lib, base, p, 0, 0)!;
    const now = swapped.days[0]!.items[0]!;
    expect(PATTERNS.h_press.names).toContain(now.exercise.name);
    expect(now.exercise.name).not.toBe('Barbell Bench Press');
    expect(swapped.days[1]).toBe(p.days[1]);
    // Machines only have one leg curl: nothing to swap to.
    const lower = p.days[1]!;
    const curlIndex = lower.items.findIndex((i) => i.exercise.name === 'Leg Curl');
    expect(swapExercise(lib, base, p, 1, curlIndex)).toBeNull();
    // Swapping keeps going round the options without repeating an exercise in the day.
    let d = p;
    const seen = new Set<string>();
    for (let k = 0; k < 6; k++) {
      d = swapExercise(lib, base, d, 0, 0)!;
      seen.add(d.days[0]!.items[0]!.exercise.name);
      expect(new Set(d.days[0]!.items.map((i) => i.exercise.id)).size).toBe(d.days[0]!.items.length);
    }
    expect(seen.size).toBeGreaterThanOrEqual(2);
  });

  it('fails clearly when the library is missing exercises', () => {
    expect(() => generateProgram([], base)).toThrow(ProgramError);
    expect(missingExercises([])).toHaveLength(PROGRAM_EXERCISE_NAMES.length);
  });

  it('builds the save payload and a default name', () => {
    const payload = toSavePayload(generateProgram(lib, base));
    expect(payload).toHaveLength(4);
    expect(Object.keys(payload[0]!.items[0]!).sort()).toEqual(['exercise_id', 'rep_max', 'rep_min', 'rest_seconds', 'target_sets']);
    expect(payload[0]!.split_type).toBe('upper');
    expect(defaultProgramName(base)).toBe('Muscle · 4-day upper / lower');
    expect(defaultProgramName({ ...base, daysPerWeek: 3, experience: 'beginner', goal: 'lose_fat' })).toBe('Fat loss · 3-day full body');
    expect(defaultProgramName({ ...base, equipment: 'bodyweight' })).toBe('Muscle · 4-day bodyweight');
  });
});

describe('progression suggestions', () => {
  const bench = { equipment: 'barbell' as const, primary_muscle: 'chest' as const };
  const squat = { equipment: 'barbell' as const, primary_muscle: 'quads' as const };
  const target = { target_sets: 3, rep_min: 6, rep_max: 8 };
  let t = 0;
  const workout = (session: string, sets: [number, number][], day: number): HistorySet[] =>
    sets.map(([w, r], i) => ({
      session_id: session,
      exercise_id: 'e',
      weight_kg: w,
      reps: r,
      is_warmup: false,
      completed_at: new Date(Date.UTC(2026, 11, day, 10, i, t++ % 60)).toISOString(),
    }));

  it('groups working sets by workout, newest first, without warm-ups or the current workout', () => {
    const sets = [
      ...workout('a', [[60, 8]], 1),
      ...workout('b', [[62.5, 6], [62.5, 6]], 3),
      { ...workout('b', [[20, 10]], 3)[0]!, is_warmup: true },
      ...workout('now', [[65, 5]], 5),
      { ...workout('x', [[50, 8]], 4)[0]!, exercise_id: 'other' },
    ];
    const w = workoutsOf(sets, 'e', 'now');
    expect(w.map((g) => g[0]!.session_id)).toEqual(['b', 'a']);
    expect(w[0]).toHaveLength(2);
  });

  it('says so when nothing is logged', () => {
    const s = suggestNext(target, bench, [], 'metric');
    expect(s).toEqual({ kind: 'start', reps: 8 });
    expect(suggestedSet(s)).toBeNull();
    expect(describeSuggestion(s, target, 'metric').title).toBe('No sets logged yet');
  });

  it('adds weight when every set reached the top of the range', () => {
    const w = workoutsOf(workout('a', [[60, 8], [60, 8], [60, 9]], 1), 'e');
    expect(suggestNext(target, bench, w, 'metric')).toEqual({ kind: 'increase', weightKg: 62.5, fromKg: 60, reps: 6 });
    expect(suggestNext(target, squat, w, 'metric')).toMatchObject({ weightKg: 65 });
    expect(suggestNext(target, { equipment: 'dumbbell', primary_muscle: 'chest' }, w, 'metric')).toMatchObject({ weightKg: 62 });
    expect(describeSuggestion(suggestNext(target, bench, w, 'metric'), target, 'metric').title).toBe('Go up to 62.5 kg');
  });

  it('adds weight in pounds for imperial users', () => {
    const w = workoutsOf(workout('a', [[61.23, 8], [61.23, 8], [61.23, 8]], 1), 'e'); // 135 lb
    const s = suggestNext(target, bench, w, 'imperial');
    expect(s.kind).toBe('increase');
    expect(describeSuggestion(s, target, 'imperial').title).toBe('Go up to 140 lb');
    expect(increment(squat, 'imperial')).toBe(10);
  });

  it('keeps the weight when not every set reached the top, or not every set was done', () => {
    const w = workoutsOf(workout('a', [[60, 8], [60, 7], [60, 6]], 1), 'e');
    expect(suggestNext(target, bench, w, 'metric')).toEqual({ kind: 'repeat', weightKg: 60, reps: 7, setsDone: 3 });
    const two = workoutsOf(workout('a', [[60, 8], [60, 8], [55, 8]], 1), 'e');
    const s = suggestNext(target, bench, two, 'metric');
    expect(s).toMatchObject({ kind: 'repeat', weightKg: 60, setsDone: 2 });
    expect(describeSuggestion(s, target, 'metric').reason).toContain('2 of 3 sets');
  });

  it('suggests a lighter weight after two workouts under the range at the same weight', () => {
    const w = workoutsOf([...workout('a', [[100, 5], [100, 4], [100, 4]], 1), ...workout('b', [[100, 4], [100, 4], [100, 3]], 3)], 'e');
    expect(suggestNext(target, squat, w, 'metric')).toEqual({ kind: 'deload', weightKg: 90, fromKg: 100, reps: 8 });
    // Only once under the range: keep trying.
    const once = workoutsOf([...workout('a', [[100, 6], [100, 6], [100, 6]], 1), ...workout('b', [[100, 4], [100, 4], [100, 3]], 3)], 'e');
    expect(suggestNext(target, squat, once, 'metric').kind).toBe('repeat');
  });

  it('handles bodyweight sets', () => {
    const t2 = { target_sets: 3, rep_min: 8, rep_max: 15 };
    const bw = { equipment: 'bodyweight' as const, primary_muscle: 'chest' as const };
    const top = workoutsOf(workout('a', [[0, 15], [0, 15], [0, 16]], 1), 'e');
    expect(suggestNext(t2, bw, top, 'metric')).toEqual({ kind: 'harder', reps: 15 });
    const mid = workoutsOf(workout('a', [[0, 12], [0, 10], [0, 9]], 1), 'e');
    expect(suggestNext(t2, bw, mid, 'metric')).toMatchObject({ kind: 'repeat', weightKg: 0, reps: 10 });
    expect(describeSuggestion(suggestNext(t2, bw, mid, 'metric'), t2, 'metric').title).toBe('Aim for 10 reps a set');
  });
});
