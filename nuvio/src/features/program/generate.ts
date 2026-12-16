/**
 * Premium programme builder: rule-based, from the built-in exercise library. No AI.
 *
 * Inputs are the user's own goal and experience (from their saved goal) plus three choices:
 * training days a week, session length and equipment. Each day follows a split (full body,
 * upper / lower, push / pull / legs). A day is a list of movement slots in priority order
 * (e.g. squat, horizontal press, row, ...); each slot picks the first library exercise the
 * equipment allows, and "B" days pick the next one for variety. Slots are filled until the
 * estimated session length is used up. Sets, reps and rest follow the goal and experience.
 */
import type { ExperienceLevel, GoalType } from '@/features/profile/targets';
import type { Equipment, SplitType } from '@/types/database';

export type ProgramEquipment = 'gym' | 'dumbbells' | 'bodyweight';
export type SessionMinutes = 30 | 45 | 60 | 75;
export type ProgramSettings = {
  goal: GoalType;
  experience: ExperienceLevel;
  daysPerWeek: number;
  minutes: SessionMinutes;
  equipment: ProgramEquipment;
};

/** The library fields the builder needs. */
export type LibraryExercise = { id: string; name: string; equipment: Equipment };

export const EQUIPMENT_CHOICES: readonly { value: ProgramEquipment; title: string; description: string }[] = [
  { value: 'gym', title: 'Full gym', description: 'Barbells, dumbbells, machines and cables' },
  { value: 'dumbbells', title: 'Dumbbells', description: 'Dumbbells, a bench and bodyweight moves; a pull-up bar helps' },
  { value: 'bodyweight', title: 'Bodyweight', description: 'No equipment; a pull-up bar or sturdy table helps' },
];
export const MINUTES_CHOICES: readonly SessionMinutes[] = [30, 45, 60, 75];
export const DAYS_CHOICES: readonly number[] = [2, 3, 4, 5, 6];

const ALLOWED: Record<ProgramEquipment, readonly Equipment[]> = {
  gym: ['barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 'kettlebell', 'band', 'other'],
  dumbbells: ['dumbbell', 'bodyweight'],
  bodyweight: ['bodyweight'],
};

export type Pattern =
  | 'squat'
  | 'hinge'
  | 'single_leg'
  | 'glute'
  | 'knee_ext'
  | 'leg_curl'
  | 'calves'
  | 'h_press'
  | 'incline'
  | 'v_press'
  | 'h_pull'
  | 'v_pull'
  | 'chest_iso'
  | 'lateral'
  | 'rear_delt'
  | 'biceps'
  | 'triceps'
  | 'core';

/** Library exercises per movement, best first for a full gym. Names match the library exactly. */
export const PATTERNS: Record<Pattern, { compound: boolean; names: readonly string[] }> = {
  squat: { compound: true, names: ['Back Squat', 'Leg Press', 'Goblet Squat', 'Bodyweight Squat'] },
  hinge: { compound: true, names: ['Romanian Deadlift', 'Deadlift', 'Dumbbell Romanian Deadlift', 'Kettlebell Swing', 'Glute Bridge'] },
  single_leg: { compound: true, names: ['Bulgarian Split Squat', 'Walking Lunge', 'Reverse Lunge'] },
  glute: { compound: true, names: ['Hip Thrust', 'Glute Bridge'] },
  knee_ext: { compound: false, names: ['Leg Extension'] },
  leg_curl: { compound: false, names: ['Leg Curl'] },
  calves: { compound: false, names: ['Standing Calf Raise'] },
  h_press: { compound: true, names: ['Barbell Bench Press', 'Dumbbell Bench Press', 'Chest Press Machine', 'Push-up'] },
  incline: { compound: true, names: ['Incline Dumbbell Press', 'Push-up'] },
  v_press: { compound: true, names: ['Overhead Press', 'Dumbbell Shoulder Press'] },
  h_pull: { compound: true, names: ['Barbell Row', 'Seated Cable Row', 'One-Arm Dumbbell Row', 'Inverted Row'] },
  v_pull: { compound: true, names: ['Lat Pulldown', 'Pull-up'] },
  chest_iso: { compound: false, names: ['Cable Fly'] },
  lateral: { compound: false, names: ['Lateral Raise'] },
  rear_delt: { compound: false, names: ['Face Pull', 'Rear Delt Fly'] },
  biceps: { compound: false, names: ['Barbell Curl', 'Dumbbell Curl', 'Hammer Curl'] },
  triceps: { compound: false, names: ['Triceps Pushdown', 'Overhead Triceps Extension', 'Dips'] },
  core: { compound: false, names: ['Hanging Leg Raise', 'Cable Crunch', 'Ab Wheel Rollout', 'Dead Bug'] },
};

export const PROGRAM_EXERCISE_NAMES: readonly string[] = [...new Set(Object.values(PATTERNS).flatMap((p) => p.names))];

/** A slot: a movement and which option to prefer (1 = the second choice, for "B" days). */
type Slot = readonly [Pattern, number?];
type DayTemplate = { name: string; split: SplitType; slots: readonly Slot[] };

const DAY: Record<string, DayTemplate> = {
  fbA: { name: 'Full body A', split: 'full_body', slots: [['squat'], ['h_press'], ['h_pull'], ['hinge'], ['lateral'], ['triceps'], ['core']] },
  fbB: { name: 'Full body B', split: 'full_body', slots: [['hinge', 1], ['v_press'], ['v_pull'], ['single_leg'], ['incline'], ['biceps'], ['core', 1]] },
  fbC: { name: 'Full body C', split: 'full_body', slots: [['single_leg', 1], ['h_press', 1], ['h_pull', 1], ['glute'], ['rear_delt'], ['triceps', 1], ['calves']] },
  upA: { name: 'Upper A', split: 'upper', slots: [['h_press'], ['h_pull'], ['v_press'], ['v_pull'], ['lateral'], ['biceps'], ['triceps']] },
  upB: { name: 'Upper B', split: 'upper', slots: [['incline'], ['v_pull', 1], ['h_pull', 1], ['v_press', 1], ['rear_delt'], ['triceps', 1], ['biceps', 1]] },
  loA: { name: 'Lower A', split: 'lower', slots: [['squat'], ['hinge'], ['single_leg'], ['leg_curl'], ['calves'], ['core']] },
  loB: { name: 'Lower B', split: 'lower', slots: [['hinge', 1], ['squat', 1], ['glute'], ['knee_ext'], ['single_leg', 1], ['core', 1]] },
  push: { name: 'Push', split: 'push', slots: [['h_press'], ['v_press'], ['incline'], ['lateral'], ['triceps'], ['chest_iso'], ['triceps', 1]] },
  pull: { name: 'Pull', split: 'pull', slots: [['v_pull'], ['h_pull'], ['h_pull', 1], ['rear_delt'], ['biceps'], ['biceps', 1], ['core']] },
  legs: { name: 'Legs', split: 'legs', slots: [['squat'], ['hinge'], ['single_leg'], ['leg_curl'], ['knee_ext'], ['calves'], ['core', 1]] },
  pushB: { name: 'Push B', split: 'push', slots: [['v_press'], ['h_press', 1], ['incline'], ['lateral'], ['chest_iso'], ['triceps', 1], ['triceps']] },
  pullB: { name: 'Pull B', split: 'pull', slots: [['h_pull'], ['v_pull', 1], ['h_pull', 1], ['rear_delt', 1], ['biceps', 1], ['biceps', 2], ['core', 1]] },
  legsB: { name: 'Legs B', split: 'legs', slots: [['hinge', 1], ['squat', 1], ['glute'], ['single_leg', 1], ['leg_curl'], ['calves'], ['core']] },
};

/**
 * Which days make up the week, by days a week (and experience for 3 days). Bodyweight has no
 * pressing variety for push days, so it uses full body and upper / lower days instead.
 */
export function splitFor(daysPerWeek: number, experience: ExperienceLevel, equipment: ProgramEquipment): DayTemplate[] {
  if (equipment === 'bodyweight' && daysPerWeek >= 3) {
    const upper = { ...DAY.upA!, name: 'Upper' };
    const lower = { ...DAY.loA!, name: 'Lower' };
    if (daysPerWeek === 3) return [DAY.fbA!, DAY.fbB!, DAY.fbC!];
    if (daysPerWeek === 4) return [DAY.upA!, DAY.loA!, DAY.upB!, DAY.loB!];
    if (daysPerWeek === 5) return [upper, lower, DAY.fbA!, DAY.fbB!, DAY.fbC!];
    if (daysPerWeek === 6) return [DAY.upA!, DAY.loA!, DAY.fbA!, DAY.upB!, DAY.loB!, DAY.fbB!];
  }
  switch (daysPerWeek) {
    case 2:
      return [DAY.fbA!, DAY.fbB!];
    case 3:
      return experience === 'beginner' ? [DAY.fbA!, DAY.fbB!, DAY.fbC!] : [DAY.push!, DAY.pull!, DAY.legs!];
    case 4:
      return [DAY.upA!, DAY.loA!, DAY.upB!, DAY.loB!];
    case 5:
      return [{ ...DAY.upA!, name: 'Upper' }, { ...DAY.loA!, name: 'Lower' }, DAY.push!, DAY.pull!, DAY.legs!];
    case 6:
      return [{ ...DAY.push!, name: 'Push A' }, { ...DAY.pull!, name: 'Pull A' }, { ...DAY.legs!, name: 'Legs A' }, DAY.pushB!, DAY.pullB!, DAY.legsB!];
    default:
      throw new ProgramError('Choose 2 to 6 training days a week.');
  }
}

const WEEKDAYS: Record<number, readonly string[]> = {
  2: ['Mon', 'Thu'],
  3: ['Mon', 'Wed', 'Fri'],
  4: ['Mon', 'Tue', 'Thu', 'Fri'],
  5: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat'],
  6: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};
/** A suggested week, with rest days between where possible. */
export function suggestedWeek(daysPerWeek: number): readonly string[] {
  return WEEKDAYS[daysPerWeek] ?? [];
}

export type Prescription = { target_sets: number; rep_min: number; rep_max: number; rest_seconds: number };

/** Heavy barbell lifts: lower reps and longer rest when the goal is muscle and the lifter has experience. */
const HEAVY = new Set(['Back Squat', 'Deadlift', 'Barbell Bench Press', 'Overhead Press', 'Barbell Row']);
/** Rep ranges that suit bodyweight exercises (a rep range of 6-10 push-ups is too easy for most). */
const BODYWEIGHT_REPS: Record<string, readonly [number, number]> = {
  'Pull-up': [5, 10],
  Dips: [6, 12],
  'Push-up': [8, 15],
  'Inverted Row': [8, 12],
  'Bodyweight Squat': [12, 20],
  'Glute Bridge': [12, 20],
  'Reverse Lunge': [8, 12],
  'Hanging Leg Raise': [8, 15],
  'Dead Bug': [8, 12],
};

/** Sets, reps and rest for one exercise. Short (30 min) sessions use at most 3 sets and 2 min rest. */
export function prescribe(name: string, compound: boolean, s: Pick<ProgramSettings, 'goal' | 'experience' | 'minutes'>): Prescription {
  const p = basePrescription(name, compound, s.goal, s.experience);
  return s.minutes <= 30 ? { ...p, target_sets: Math.min(p.target_sets, 3), rest_seconds: Math.min(p.rest_seconds, 120) } : p;
}

function basePrescription(name: string, compound: boolean, goal: GoalType, experience: ExperienceLevel): Prescription {
  const sets = compound ? (experience === 'advanced' ? 4 : 3) : experience === 'beginner' ? 2 : 3;
  const bw = BODYWEIGHT_REPS[name];
  if (bw) return { target_sets: sets, rep_min: bw[0], rep_max: bw[1], rest_seconds: compound ? 90 : 60 };
  if (!compound) return { target_sets: sets, rep_min: goal === 'build_muscle' ? 10 : 12, rep_max: 15, rest_seconds: 60 };
  if (goal === 'build_muscle') {
    if (HEAVY.has(name) && experience !== 'beginner') return { target_sets: sets, rep_min: 5, rep_max: 8, rest_seconds: name === 'Deadlift' ? 180 : 150 };
    return { target_sets: sets, rep_min: 6, rep_max: 10, rest_seconds: 120 };
  }
  return { target_sets: sets, rep_min: 8, rep_max: 12, rest_seconds: 90 };
}

/** Same estimate as planSummary: about 45 s per set plus the rest after it. */
export function itemSeconds(p: Prescription): number {
  return p.target_sets * (45 + p.rest_seconds);
}

export type ProgramItem = Prescription & { exercise: LibraryExercise; pattern: Pattern };
export type ProgramDay = { name: string; split: SplitType; items: ProgramItem[] };
export type ProgramDraft = { days: ProgramDay[] };

export class ProgramError extends Error {}

/** Library exercises for a movement that the equipment allows, best first. */
export function optionsFor(pattern: Pattern, equipment: ProgramEquipment, library: ReadonlyMap<string, LibraryExercise>): LibraryExercise[] {
  return PATTERNS[pattern].names
    .map((n) => library.get(n))
    .filter((e): e is LibraryExercise => !!e && ALLOWED[equipment].includes(e.equipment));
}

/** Library names the builder uses that are missing (e.g. a migration not run). */
export function missingExercises(library: readonly LibraryExercise[]): string[] {
  const have = new Set(library.map((e) => e.name));
  return PROGRAM_EXERCISE_NAMES.filter((n) => !have.has(n));
}

const MIN_EXERCISES = 3;

/** Builds the week. Throws ProgramError when the choices leave too few exercises for a day. */
export function generateProgram(library: readonly LibraryExercise[], s: ProgramSettings): ProgramDraft {
  const byName = new Map(library.map((e) => [e.name, e]));
  const budget = s.minutes * 60;
  const days = splitFor(s.daysPerWeek, s.experience, s.equipment).map((template): ProgramDay => {
    const items: ProgramItem[] = [];
    let used = 0;
    for (const [pattern, preferred = 0] of template.slots) {
      const options = optionsFor(pattern, s.equipment, byName).filter((e) => !items.some((i) => i.exercise.id === e.id));
      if (options.length === 0) continue;
      const exercise = options[Math.min(preferred, options.length - 1)]!;
      const p = prescribe(exercise.name, PATTERNS[pattern].compound, s);
      // Always keep the first few exercises; after that, only what fits in the session.
      if (items.length >= MIN_EXERCISES && used + itemSeconds(p) > budget) continue;
      items.push({ ...p, exercise, pattern });
      used += itemSeconds(p);
    }
    if (items.length < MIN_EXERCISES) throw new ProgramError(`Not enough exercises for ${template.name} with this equipment.`);
    return { name: template.name, split: template.split, items };
  });
  return { days };
}

/**
 * Replaces one exercise with the next option for the same movement that the day doesn't
 * already use, keeping its sets, reps and rest rules. Null when there is no other option.
 */
export function swapExercise(
  library: readonly LibraryExercise[],
  s: ProgramSettings,
  draft: ProgramDraft,
  dayIndex: number,
  itemIndex: number,
): ProgramDraft | null {
  const day = draft.days[dayIndex];
  const item = day?.items[itemIndex];
  if (!day || !item) return null;
  const options = optionsFor(item.pattern, s.equipment, new Map(library.map((e) => [e.name, e])));
  const at = options.findIndex((e) => e.id === item.exercise.id);
  const taken = new Set(day.items.filter((_, i) => i !== itemIndex).map((i) => i.exercise.id));
  for (let step = 1; step < options.length; step++) {
    const next = options[(at + step) % options.length]!;
    if (taken.has(next.id) || next.id === item.exercise.id) continue;
    const items = day.items.slice();
    items[itemIndex] = { ...prescribe(next.name, PATTERNS[item.pattern].compound, s), exercise: next, pattern: item.pattern };
    const days = draft.days.slice();
    days[dayIndex] = { ...day, items };
    return { days };
  }
  return null;
}

/** Estimated minutes of a day (same rounding as planSummary). */
export function dayMinutes(day: ProgramDay): number {
  const seconds = day.items.reduce((sum, i) => sum + itemSeconds(i), 0);
  return Math.max(5, Math.round(seconds / 60 / 5) * 5);
}

/** The days in the shape save_training_program expects. */
export function toSavePayload(draft: ProgramDraft) {
  return draft.days.map((d) => ({
    name: d.name,
    split_type: d.split,
    items: d.items.map((i) => ({
      exercise_id: i.exercise.id,
      target_sets: i.target_sets,
      rep_min: i.rep_min,
      rep_max: i.rep_max,
      rest_seconds: i.rest_seconds,
    })),
  }));
}

const GOAL_WORDS: Record<GoalType, string> = { lose_fat: 'Fat loss', maintain: 'Fitness', build_muscle: 'Muscle' };
const SPLIT_WORDS: Record<number, string> = { 2: 'full body', 4: 'upper / lower', 5: 'upper / lower + PPL', 6: 'push / pull / legs' };

/** A default name, e.g. "Muscle · 4-day upper / lower". */
export function defaultProgramName(s: ProgramSettings): string {
  if (s.equipment === 'bodyweight') return `${GOAL_WORDS[s.goal]} · ${s.daysPerWeek}-day bodyweight`;
  const split = s.daysPerWeek === 3 ? (s.experience === 'beginner' ? 'full body' : 'push / pull / legs') : SPLIT_WORDS[s.daysPerWeek];
  return `${GOAL_WORDS[s.goal]} · ${s.daysPerWeek}-day ${split}`;
}
