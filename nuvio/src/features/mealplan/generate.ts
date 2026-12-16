/**
 * Rule-based meal planner (no AI). Picks one everyday meal per slot from MEAL_TEMPLATES and
 * scales its portions so each day lands close to the user's calorie and macro targets, with a
 * sensible split across the day. Deterministic for a given seed, so "Generate another" (a new
 * seed) gives a different plan and the same seed always gives the same one.
 */
import { scaleMacros, type Macros } from '@/features/nutrition/derive';
import type { FoodRow, MealType } from '@/types/database';

import { allowedByDiet, MEAL_TEMPLATES, TEMPLATE_FOOD_NAMES, type Diet, type MealTemplate } from './templates';

export type PlanFood = Pick<FoodRow, 'id' | 'name' | 'serving_label' | 'serving_grams' | 'calories' | 'protein_g' | 'carbs_g' | 'fat_g'>;
export type Targets = Macros;
export type PlanOptions = { days: number; snacks: boolean; diet: Diet; seed: number };

export type PlannedFood = { food: PlanFood; servings: number; values: Macros };
export type PlannedMeal = { meal: MealType; templateId: string; title: string; foods: PlannedFood[]; totals: Macros };
export type PlannedDay = { meals: PlannedMeal[]; totals: Macros };
export type MealPlanDraft = { days: PlannedDay[] };

/** Portion multipliers tried for every meal. */
const SCALES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3] as const;

/** Share of the day's calories each meal should carry. */
export function mealShares(snacks: boolean): Partial<Record<MealType, number>> {
  return snacks ? { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 } : { breakfast: 0.28, lunch: 0.38, dinner: 0.34 };
}

export const ZERO: Macros = { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 };
const r1 = (n: number) => Math.round(n * 10) / 10;
export function addMacros(a: Macros, b: Macros): Macros {
  return { calories: r1(a.calories + b.calories), protein_g: r1(a.protein_g + b.protein_g), carbs_g: r1(a.carbs_g + b.carbs_g), fat_g: r1(a.fat_g + b.fat_g) };
}
const sum = (list: readonly Macros[]) => list.reduce(addMacros, ZERO);

/** Small seeded random generator (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Library names the templates need that are missing from `foods` (should be none). */
export function missingFoods(foods: readonly PlanFood[]): string[] {
  const have = new Set(foods.map((f) => f.name));
  return TEMPLATE_FOOD_NAMES.filter((n) => !have.has(n));
}

/** The meal at this portion scale; 'missing' if a food isn't in the library, 'too_big' past a part's max. */
function buildMeal(t: MealTemplate, byName: Map<string, PlanFood>, scale: number): PlannedMeal | 'missing' | 'too_big' {
  const foods: PlannedFood[] = [];
  for (const part of t.parts) {
    const food = byName.get(part.food);
    if (!food) return 'missing';
    const servings = Math.max(part.step, Math.round((part.servings * scale) / part.step) * part.step);
    if (servings > part.max) return 'too_big';
    foods.push({ food, servings, values: scaleMacros(food, servings) });
  }
  return { meal: t.meal, templateId: t.id, title: t.title, foods, totals: sum(foods.map((f) => f.values)) };
}

type Slot = { meal: MealType; options: PlannedMeal[] };

/** Every usable (template, portion) choice for each meal of the day, in day order. */
function slotsFor(foods: readonly PlanFood[], options: Pick<PlanOptions, 'snacks' | 'diet'>): Slot[] {
  const byName = new Map(foods.map((f) => [f.name, f]));
  const meals: MealType[] = options.snacks ? ['breakfast', 'lunch', 'dinner', 'snack'] : ['breakfast', 'lunch', 'dinner'];
  return meals.map((meal) => {
    const seen = new Set<string>();
    const list: PlannedMeal[] = [];
    for (const t of MEAL_TEMPLATES) {
      if (t.meal !== meal || !allowedByDiet(t.tags, options.diet)) continue;
      for (const s of SCALES) {
        const m = buildMeal(t, byName, s);
        if (m === 'missing' || m === 'too_big') break; // scales only grow, so stop here
        const key = `${t.id}:${m.foods.map((f) => f.servings).join(',')}`;
        if (seen.has(key)) continue;
        seen.add(key);
        list.push(m);
      }
    }
    return { meal, options: list };
  });
}

const rel = (actual: number, target: number) => (actual - target) / Math.max(target, 1);

/** How far a day is from the targets (lower is better). Calories matter most, then protein. */
export function dayError(meals: readonly PlannedMeal[], targets: Targets, snacks: boolean): number {
  const t = sum(meals.map((m) => m.totals));
  const protein = rel(t.protein_g, targets.protein_g);
  let e = 6 * rel(t.calories, targets.calories) ** 2 + 3 * (protein < 0 ? 1.5 : 1) * protein ** 2;
  e += rel(t.carbs_g, targets.carbs_g) ** 2 + rel(t.fat_g, targets.fat_g) ** 2;
  const shares = mealShares(snacks);
  for (const m of meals) e += (m.totals.calories / Math.max(targets.calories, 1) - (shares[m.meal] ?? 0)) ** 2;
  return e;
}

type Bias = (templateId: string) => number;

function bestDay(slots: Slot[], targets: Targets, snacks: boolean, bias: Bias, random: () => number): PlannedMeal[] {
  const score = (meals: PlannedMeal[]) => dayError(meals, targets, snacks) + meals.reduce((s, m) => s + bias(m.templateId), 0);
  let best: PlannedMeal[] = [];
  let bestScore = Infinity;
  for (let restart = 0; restart < 5; restart++) {
    const pick = slots.map((s) => s.options[Math.floor(random() * s.options.length)]!);
    let current = score(pick);
    for (let round = 0; round < 8; round++) {
      let changed = false;
      slots.forEach((slot, i) => {
        for (const option of slot.options) {
          const trial = pick.slice();
          trial[i] = option;
          const sc = score(trial);
          if (sc < current - 1e-9) {
            pick[i] = option;
            current = sc;
            changed = true;
          }
        }
      });
      if (!changed) break;
    }
    if (current < bestScore) {
      bestScore = current;
      best = pick.slice();
    }
  }
  return best;
}

export class MealPlanError extends Error {}

/** Builds a plan of `options.days` days from the library foods. */
export function generatePlan(foods: readonly PlanFood[], targets: Targets, options: PlanOptions): MealPlanDraft {
  const slots = slotsFor(foods, options);
  const empty = slots.find((s) => s.options.length === 0);
  if (empty) throw new MealPlanError(`No ${empty.meal} options fit this diet with the foods available.`);
  const random = rng(options.seed);
  // A small per-plan preference for each meal, so different seeds give different (equally good) plans.
  const taste = new Map(MEAL_TEMPLATES.map((t) => [t.id, random() * 0.03]));
  const days: PlannedDay[] = [];
  const used = new Map<string, number>();
  for (let d = 0; d < options.days; d++) {
    const previous = new Set(days[d - 1]?.meals.map((m) => m.templateId) ?? []);
    // Variety: avoid repeating yesterday's meal, and meals already used often in this plan.
    const bias: Bias = (id) => (taste.get(id) ?? 0) + (previous.has(id) ? 0.05 : 0) + 0.015 * (used.get(id) ?? 0);
    const meals = bestDay(slots, targets, options.snacks, bias, random);
    meals.forEach((m) => used.set(m.templateId, (used.get(m.templateId) ?? 0) + 1));
    days.push({ meals, totals: sum(meals.map((m) => m.totals)) });
  }
  return { days };
}

/**
 * Replaces one meal with the best alternative not in `tried` (template ids already shown for this
 * slot), keeping the rest of the day. Null when every option has been tried.
 */
export function swapMeal(
  foods: readonly PlanFood[],
  targets: Targets,
  options: PlanOptions,
  draft: MealPlanDraft,
  dayIndex: number,
  mealIndex: number,
  tried: readonly string[],
): MealPlanDraft | null {
  const day = draft.days[dayIndex];
  const current = day?.meals[mealIndex];
  if (!day || !current) return null;
  const slot = slotsFor(foods, options).find((s) => s.meal === current.meal);
  const skip = new Set([...tried, current.templateId]);
  let best: PlannedMeal | null = null;
  let bestScore = Infinity;
  for (const option of slot?.options ?? []) {
    if (skip.has(option.templateId)) continue;
    const trial = day.meals.slice();
    trial[mealIndex] = option;
    const sc = dayError(trial, targets, options.snacks);
    if (sc < bestScore) {
      bestScore = sc;
      best = option;
    }
  }
  if (!best) return null;
  const meals = day.meals.slice();
  meals[mealIndex] = best;
  const days = draft.days.slice();
  days[dayIndex] = { meals, totals: sum(meals.map((m) => m.totals)) };
  return { days };
}

/** Percent difference from the target, rounded (e.g. -3 means 3% under). */
export function percentOff(actual: number, target: number): number {
  return target > 0 ? Math.round(((actual - target) / target) * 100) : 0;
}

/** The meals in the shape save_meal_plan expects (values are recomputed on the server). */
export function toSavePayload(draft: MealPlanDraft) {
  return draft.days.flatMap((day, dayIndex) =>
    day.meals.map((m, position) => ({
      day_index: dayIndex,
      meal_type: m.meal,
      position,
      name: m.title,
      foods: m.foods.map((f) => ({ food_id: f.food.id, servings: f.servings })),
    })),
  );
}
