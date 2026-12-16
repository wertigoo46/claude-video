import { readFileSync } from 'fs';
import { join } from 'path';

import { generatePlan, missingFoods, percentOff, swapMeal, toSavePayload, type PlanFood, type PlanOptions, type Targets } from './generate';
import { allowedByDiet, MEAL_TEMPLATES, TEMPLATE_FOOD_NAMES } from './templates';

/** The built-in food library, read from the migration that seeds it. */
function libraryFoods(): PlanFood[] {
  const sql = readFileSync(join(__dirname, '../../../supabase/migrations/20261215000000_nutrition.sql'), 'utf8');
  const re = /^\s+\('((?:[^']|'')+)', '((?:[^']|'')+)', (null|[\d.]+), ([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+)\)/gm;
  const foods: PlanFood[] = [];
  for (const m of sql.matchAll(re)) {
    foods.push({
      id: `food-${foods.length}`,
      name: m[1]!.replace(/''/g, "'"),
      serving_label: m[2]!,
      serving_grams: m[3] === 'null' ? null : Number(m[3]),
      calories: Number(m[4]),
      protein_g: Number(m[5]),
      carbs_g: Number(m[6]),
      fat_g: Number(m[7]),
    });
  }
  return foods;
}

const foods = libraryFoods();
const bulk: Targets = { calories: 2400, protein_g: 140, carbs_g: 290, fat_g: 67 };
const cut: Targets = { calories: 1700, protein_g: 140, carbs_g: 160, fat_g: 55 };
const opts = (o: Partial<PlanOptions> = {}): PlanOptions => ({ days: 1, snacks: true, diet: 'any', seed: 1, ...o });
const kcalOff = (t: Targets) => (d: { totals: { calories: number } }) => Math.abs(percentOff(d.totals.calories, t.calories));

describe('templates', () => {
  it('only use foods that exist in the built-in library', () => {
    expect(foods.length).toBeGreaterThan(90);
    expect(missingFoods(foods)).toEqual([]);
    expect(TEMPLATE_FOOD_NAMES.length).toBeGreaterThan(20);
  });

  it('have options for every meal under every diet', () => {
    for (const diet of ['any', 'no_beef', 'no_seafood', 'vegetarian'] as const) {
      for (const meal of ['breakfast', 'lunch', 'dinner', 'snack'] as const) {
        expect(MEAL_TEMPLATES.filter((t) => t.meal === meal && allowedByDiet(t.tags, diet)).length).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe('generatePlan', () => {
  it('lands each day close to the calorie and protein targets', () => {
    for (const [targets, seed] of [[bulk, 1], [bulk, 7], [cut, 3], [cut, 11]] as const) {
      const plan = generatePlan(foods, targets, opts({ days: 3, seed }));
      expect(plan.days).toHaveLength(3);
      for (const day of plan.days) {
        expect(Math.abs(percentOff(day.totals.calories, targets.calories))).toBeLessThanOrEqual(8);
        expect(percentOff(day.totals.protein_g, targets.protein_g)).toBeGreaterThanOrEqual(-15);
        expect(day.meals.map((m) => m.meal)).toEqual(['breakfast', 'lunch', 'dinner', 'snack']);
      }
    }
  });

  it('works without snacks', () => {
    const plan = generatePlan(foods, bulk, opts({ snacks: false }));
    expect(plan.days[0]!.meals.map((m) => m.meal)).toEqual(['breakfast', 'lunch', 'dinner']);
    expect(plan.days.every((d) => kcalOff(bulk)(d) <= 10)).toBe(true);
  });

  it('respects the diet', () => {
    for (const diet of ['vegetarian', 'no_beef', 'no_seafood'] as const) {
      const plan = generatePlan(foods, bulk, opts({ days: 7, diet, seed: 5 }));
      const ids = plan.days.flatMap((d) => d.meals.map((m) => m.templateId));
      for (const id of ids) expect(allowedByDiet(MEAL_TEMPLATES.find((t) => t.id === id)!.tags, diet)).toBe(true);
    }
  });

  it('is the same for the same seed and varies across days and seeds', () => {
    const a = generatePlan(foods, bulk, opts({ days: 7, seed: 42 }));
    const b = generatePlan(foods, bulk, opts({ days: 7, seed: 42 }));
    expect(toSavePayload(a)).toEqual(toSavePayload(b));
    const lunches = new Set(a.days.map((d) => d.meals[1]!.templateId));
    expect(lunches.size).toBeGreaterThan(2);
    const others = [1, 2, 3, 4, 5].map((seed) => JSON.stringify(toSavePayload(generatePlan(foods, bulk, opts({ seed })))));
    expect(new Set(others).size).toBeGreaterThan(1);
  });

  it('rounds countable foods to whole servings and keeps values consistent', () => {
    const plan = generatePlan(foods, bulk, opts({ days: 7, seed: 9 }));
    for (const m of plan.days.flatMap((d) => d.meals)) {
      const t = MEAL_TEMPLATES.find((x) => x.id === m.templateId)!;
      m.foods.forEach((f, i) => {
        expect(f.servings % t.parts[i]!.step).toBe(0);
        expect(f.servings).toBeLessThanOrEqual(t.parts[i]!.max);
        expect(f.servings).toBeGreaterThan(0);
        expect(f.values.calories).toBeCloseTo(f.food.calories * f.servings, 0);
      });
      expect(m.totals.calories).toBeCloseTo(m.foods.reduce((s, f) => s + f.values.calories, 0), 0);
    }
  });

  it('fails clearly when the library lacks the foods', () => {
    expect(() => generatePlan([], bulk, opts())).toThrow(/No breakfast options/);
  });
});

describe('swapMeal', () => {
  it('replaces one meal with a different one and keeps the rest of the day', () => {
    const o = opts({ seed: 2 });
    const plan = generatePlan(foods, bulk, o);
    const swapped = swapMeal(foods, bulk, o, plan, 0, 1, [])!;
    expect(swapped.days[0]!.meals[1]!.templateId).not.toBe(plan.days[0]!.meals[1]!.templateId);
    expect(swapped.days[0]!.meals[0]).toBe(plan.days[0]!.meals[0]);
    expect(swapped.days[0]!.meals[2]).toBe(plan.days[0]!.meals[2]);
  });

  it('runs out after every option has been tried', () => {
    const o = opts({ diet: 'vegetarian', seed: 2 });
    let plan = generatePlan(foods, bulk, o);
    const tried: string[] = [];
    for (let i = 0; i < 20; i++) {
      tried.push(plan.days[0]!.meals[2]!.templateId);
      const next = swapMeal(foods, bulk, o, plan, 0, 2, tried);
      if (!next) break;
      plan = next;
    }
    const vegDinners = MEAL_TEMPLATES.filter((t) => t.meal === 'dinner' && allowedByDiet(t.tags, 'vegetarian')).length;
    expect(new Set(tried).size).toBe(vegDinners);
  });
});

describe('toSavePayload', () => {
  it('sends only food ids and servings per meal, in day order', () => {
    const plan = generatePlan(foods, bulk, opts({ days: 2, snacks: false }));
    const payload = toSavePayload(plan);
    expect(payload).toHaveLength(6);
    expect(payload[3]).toMatchObject({ day_index: 1, meal_type: 'breakfast', position: 0 });
    expect(Object.keys(payload[0]!.foods[0]!)).toEqual(['food_id', 'servings']);
  });
});

describe('percentOff', () => {
  it('rounds the difference from the target', () => {
    expect(percentOff(2280, 2400)).toBe(-5);
    expect(percentOff(2400, 2400)).toBe(0);
    expect(percentOff(10, 0)).toBe(0);
  });
});
