/**
 * Pure helpers for the food diary: scaling servings, totals, meal grouping, form validation
 * and day labels. No React or Supabase here, so everything is unit tested.
 */
import { parseISODate, toISODate } from '@/lib/dates';
import type { FoodDiaryEntryRow, FoodRow, MealType } from '@/types/database';

export const MEAL_TYPES: readonly MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
};

export const MEAL_OPTIONS = MEAL_TYPES.map((value) => ({ value, label: MEAL_LABELS[value] }));

export function isMealType(v: unknown): v is MealType {
  return typeof v === 'string' && (MEAL_TYPES as readonly string[]).includes(v);
}

/** The meal most people are eating at this time of day. */
export function mealForTime(d: Date): MealType {
  const h = d.getHours();
  if (h >= 4 && h < 11) return 'breakfast';
  if (h >= 11 && h < 15) return 'lunch';
  if (h >= 18 && h < 22) return 'dinner';
  return 'snack';
}

export type Macros = { calories: number; protein_g: number; carbs_g: number; fat_g: number };

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Calories implied by protein, carbs and fat (4 / 4 / 9 kcal per gram). */
export function macroCalories(m: Pick<Macros, 'protein_g' | 'carbs_g' | 'fat_g'>): number {
  return 4 * m.protein_g + 4 * m.carbs_g + 9 * m.fat_g;
}

/** A food's per-serving values times a number of servings, to one decimal. */
export function scaleMacros(m: Macros, factor: number): Macros {
  return {
    calories: r1(m.calories * factor),
    protein_g: r1(m.protein_g * factor),
    carbs_g: r1(m.carbs_g * factor),
    fat_g: r1(m.fat_g * factor),
  };
}

/** Changes the servings of a logged entry, keeping its values in proportion. */
export function rescaleEntry(entry: Macros & { servings: number }, servings: number): Macros {
  return scaleMacros(entry, servings / entry.servings);
}

export function sumMacros(items: readonly Macros[]): Macros {
  const t = items.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein_g: acc.protein_g + e.protein_g,
      carbs_g: acc.carbs_g + e.carbs_g,
      fat_g: acc.fat_g + e.fat_g,
    }),
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 },
  );
  return { calories: Math.round(t.calories), protein_g: r1(t.protein_g), carbs_g: r1(t.carbs_g), fat_g: r1(t.fat_g) };
}

/** Entries of one day grouped by meal, each meal in the order it was logged. */
export function groupByMeal<T extends Pick<FoodDiaryEntryRow, 'meal_type' | 'created_at'>>(entries: readonly T[]): Record<MealType, T[]> {
  const out: Record<MealType, T[]> = { breakfast: [], lunch: [], dinner: [], snack: [] };
  for (const e of entries) out[e.meal_type].push(e);
  for (const m of MEAL_TYPES) out[m].sort((a, b) => a.created_at.localeCompare(b.created_at));
  return out;
}

/** Parses a typed amount ("1.5", "1,5", " 2 "). Null when it is not a positive number. */
export function parseAmount(input: string): number | null {
  const s = input.trim().replace(',', '.');
  if (!/^\d*\.?\d+$/.test(s) && !/^\d+\.$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export const MAX_SERVINGS = 50;

export type AmountMode = 'servings' | 'grams';

/**
 * Number of servings from what the user typed, in servings or grams (grams only for foods
 * whose serving weight is known). Returns an error message instead when it is not valid.
 */
export function resolveServings(
  mode: AmountMode,
  input: string,
  food: Pick<FoodRow, 'serving_grams'>,
): { servings: number; error: null } | { servings: null; error: string } {
  const n = parseAmount(input);
  if (n === null) return { servings: null, error: mode === 'grams' ? 'Enter the amount in grams.' : 'Enter how many servings.' };
  let servings = n;
  if (mode === 'grams') {
    if (!food.serving_grams) return { servings: null, error: 'This food has no serving weight. Use servings instead.' };
    servings = n / food.serving_grams;
  }
  servings = Math.round(servings * 100) / 100;
  if (servings <= 0) return { servings: null, error: 'That amount is too small.' };
  if (servings > MAX_SERVINGS) return { servings: null, error: `That is more than ${MAX_SERVINGS} servings.` };
  return { servings, error: null };
}

/** "1 piece (95 g)", "1.5 × 1 piece (95 g)", or "2 servings" when no serving is known. */
export function formatServing(servings: number, label: string | null): string {
  const s = formatNumber(servings);
  if (!label) return servings === 1 ? '1 serving' : `${s} servings`;
  return servings === 1 ? label : `${s} × ${label}`;
}

/** Up to two decimals, without trailing zeros: 1.5, 0.25, 2. */
export function formatNumber(n: number): string {
  return String(Math.round(n * 100) / 100);
}

export function formatKcal(n: number): string {
  return `${Math.round(n).toLocaleString('en-MY')} kcal`;
}

/** "P 12 g · C 40 g · F 9 g" */
export function formatMacros(m: Pick<Macros, 'protein_g' | 'carbs_g' | 'fat_g'>): string {
  const g = (n: number) => `${Math.round(n)} g`;
  return `P ${g(m.protein_g)} · C ${g(m.carbs_g)} · F ${g(m.fat_g)}`;
}

// ---------------------------------------------------------------------------
// Days
// ---------------------------------------------------------------------------

export function shiftDay(iso: string, days: number): string {
  const d = parseISODate(iso);
  if (!d) return iso;
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Today", "Yesterday", "Tomorrow" or "Wed, 10 Dec" (with the year when it differs). */
export function dayTitle(iso: string, todayIso: string): string {
  if (iso === todayIso) return 'Today';
  if (iso === shiftDay(todayIso, -1)) return 'Yesterday';
  if (iso === shiftDay(todayIso, 1)) return 'Tomorrow';
  const d = parseISODate(iso);
  if (!d) return iso;
  const sameYear = iso.slice(0, 4) === todayIso.slice(0, 4);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}${sameYear ? '' : ` ${d.getFullYear()}`}`;
}

/** Valid "YYYY-MM-DD" from a route parameter, or the fallback. */
export function dayParam(v: unknown, fallback: string): string {
  return typeof v === 'string' && parseISODate(v) ? v : fallback;
}

// ---------------------------------------------------------------------------
// Recent foods
// ---------------------------------------------------------------------------

/** Food ids from entries (newest first), without repeats, at most `limit`. */
export function recentFoodIds(entries: readonly Pick<FoodDiaryEntryRow, 'food_id'>[], limit = 20): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const e of entries) {
    if (!e.food_id || seen.has(e.food_id)) continue;
    seen.add(e.food_id);
    out.push(e.food_id);
    if (out.length >= limit) break;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Forms
// ---------------------------------------------------------------------------

export type FoodDraft = {
  name: string;
  brand: string;
  servingLabel: string;
  servingGrams: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
};

export type FoodValues = {
  name: string;
  brand: string | null;
  serving_label: string;
  serving_grams: number | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export type FoodErrors = Partial<Record<keyof FoodDraft, string>>;

export const emptyFoodDraft: FoodDraft = {
  name: '',
  brand: '',
  servingLabel: '1 serving',
  servingGrams: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
};

export function foodToDraft(f: FoodRow): FoodDraft {
  return {
    name: f.name,
    brand: f.brand ?? '',
    servingLabel: f.serving_label,
    servingGrams: f.serving_grams === null ? '' : formatNumber(f.serving_grams),
    calories: formatNumber(f.calories),
    protein: formatNumber(f.protein_g),
    carbs: formatNumber(f.carbs_g),
    fat: formatNumber(f.fat_g),
  };
}

/** A number in [0, max], empty meaning 0 when `optional`. Null when invalid. */
function parseNonNegative(input: string, max: number, optional: boolean): number | null {
  const s = input.trim().replace(',', '.');
  if (s === '') return optional ? 0 : null;
  if (!/^\d*\.?\d+$/.test(s)) return null;
  const n = Number(s);
  return n >= 0 && n <= max ? r1(n) : null;
}

/** Checks a custom food form. Same limits as the database. */
export function validateFoodDraft(d: FoodDraft): { values: FoodValues | null; errors: FoodErrors } {
  const errors: FoodErrors = {};
  const name = d.name.trim();
  const brand = d.brand.trim();
  const servingLabel = d.servingLabel.trim() || '1 serving';
  if (name.length < 1) errors.name = 'Enter a name.';
  else if (name.length > 120) errors.name = 'Keep the name under 120 characters.';
  if (brand.length > 80) errors.brand = 'Keep the brand under 80 characters.';
  if (servingLabel.length > 40) errors.servingLabel = 'Keep the serving under 40 characters.';

  let servingGrams: number | null = null;
  if (d.servingGrams.trim() !== '') {
    const g = parseNonNegative(d.servingGrams, 5000, false);
    if (g === null || g === 0) errors.servingGrams = 'Enter grams between 1 and 5000, or leave empty.';
    else servingGrams = g;
  }
  const calories = parseNonNegative(d.calories, 5000, false);
  if (calories === null) errors.calories = 'Enter calories between 0 and 5000.';
  const protein = parseNonNegative(d.protein, 500, true);
  if (protein === null) errors.protein = 'Enter 0 to 500 g.';
  const carbs = parseNonNegative(d.carbs, 1000, true);
  if (carbs === null) errors.carbs = 'Enter 0 to 1000 g.';
  const fat = parseNonNegative(d.fat, 500, true);
  if (fat === null) errors.fat = 'Enter 0 to 500 g.';

  if (Object.keys(errors).length > 0) return { values: null, errors };
  return {
    values: {
      name,
      brand: brand || null,
      serving_label: servingLabel,
      serving_grams: servingGrams,
      calories: calories!,
      protein_g: protein!,
      carbs_g: carbs!,
      fat_g: fat!,
    },
    errors,
  };
}

/**
 * A gentle check for typing mistakes: true when the calories are far from what protein, carbs
 * and fat add up to. Fibre and alcohol explain small gaps, so only big ones count.
 */
export function caloriesLookOff(v: Pick<Macros, 'calories' | 'protein_g' | 'carbs_g' | 'fat_g'>): boolean {
  const est = macroCalories(v);
  if (est === 0) return false;
  return Math.abs(est - v.calories) > Math.max(40, 0.25 * Math.max(est, v.calories));
}

export type QuickDraft = { name: string; calories: string; protein: string; carbs: string; fat: string };
export type QuickErrors = Partial<Record<keyof QuickDraft, string>>;

/** Quick add: calories (and optionally macros) without a food from the library. */
export function validateQuickAdd(d: QuickDraft): { values: (Macros & { name: string }) | null; errors: QuickErrors } {
  const errors: QuickErrors = {};
  const name = d.name.trim() || 'Quick add';
  if (name.length > 120) errors.name = 'Keep the name under 120 characters.';
  const calories = parseNonNegative(d.calories, 20000, false);
  if (calories === null) errors.calories = 'Enter calories between 0 and 20,000.';
  const protein = parseNonNegative(d.protein, 2000, true);
  if (protein === null) errors.protein = 'Enter 0 to 2000 g.';
  const carbs = parseNonNegative(d.carbs, 4000, true);
  if (carbs === null) errors.carbs = 'Enter 0 to 4000 g.';
  const fat = parseNonNegative(d.fat, 2000, true);
  if (fat === null) errors.fat = 'Enter 0 to 2000 g.';
  if (Object.keys(errors).length > 0) return { values: null, errors };
  return { values: { name, calories: calories!, protein_g: protein!, carbs_g: carbs!, fat_g: fat! }, errors };
}
