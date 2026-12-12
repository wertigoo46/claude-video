import {
  caloriesLookOff,
  dayParam,
  dayTitle,
  emptyFoodDraft,
  foodToDraft,
  formatMacros,
  formatServing,
  groupByMeal,
  isMealType,
  mealForTime,
  parseAmount,
  recentFoodIds,
  rescaleEntry,
  resolveServings,
  scaleMacros,
  shiftDay,
  sumMacros,
  validateFoodDraft,
  validateQuickAdd,
} from './derive';
import type { FoodRow } from '@/types/database';

const roti: FoodRow = {
  id: 'f1', owner_id: null, name: 'Roti canai (plain)', brand: null, serving_label: '1 piece (95 g)', serving_grams: 95,
  calories: 302, protein_g: 6, carbs_g: 38, fat_g: 14, fiber_g: null, barcode: null, source: 'system', created_at: '',
};

describe('serving maths', () => {
  it('scales per-serving values', () => {
    expect(scaleMacros(roti, 1.5)).toEqual({ calories: 453, protein_g: 9, carbs_g: 57, fat_g: 21 });
    expect(scaleMacros(roti, 0.33)).toEqual({ calories: 99.7, protein_g: 2, carbs_g: 12.5, fat_g: 4.6 });
  });

  it('rescales a logged entry in proportion', () => {
    const entry = { servings: 2, calories: 604, protein_g: 12, carbs_g: 76, fat_g: 28 };
    expect(rescaleEntry(entry, 1)).toEqual({ calories: 302, protein_g: 6, carbs_g: 38, fat_g: 14 });
    expect(rescaleEntry(entry, 3)).toEqual({ calories: 906, protein_g: 18, carbs_g: 114, fat_g: 42 });
  });

  it('sums totals', () => {
    expect(sumMacros([])).toEqual({ calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 });
    expect(sumMacros([
      { calories: 100.4, protein_g: 1.25, carbs_g: 2, fat_g: 3 },
      { calories: 200.4, protein_g: 1.25, carbs_g: 0, fat_g: 0.04 },
    ])).toEqual({ calories: 301, protein_g: 2.5, carbs_g: 2, fat_g: 3 });
  });

  it('parses typed amounts', () => {
    expect(parseAmount('1.5')).toBe(1.5);
    expect(parseAmount(' 1,5 ')).toBe(1.5);
    expect(parseAmount('.5')).toBe(0.5);
    expect(parseAmount('2.')).toBe(2);
    expect(parseAmount('0')).toBeNull();
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('-1')).toBeNull();
    expect(parseAmount('1e3')).toBeNull();
    expect(parseAmount('abc')).toBeNull();
  });

  it('turns servings or grams into servings', () => {
    expect(resolveServings('servings', '2', roti)).toEqual({ servings: 2, error: null });
    expect(resolveServings('grams', '190', roti)).toEqual({ servings: 2, error: null });
    expect(resolveServings('grams', '50', roti)).toEqual({ servings: 0.53, error: null });
    expect(resolveServings('grams', '100', { serving_grams: null }).error).toMatch(/no serving weight/);
    expect(resolveServings('servings', '0', roti).error).toMatch(/how many/);
    expect(resolveServings('servings', '51', roti).error).toMatch(/more than 50/);
    expect(resolveServings('grams', '0.1', roti).error).toMatch(/too small/);
  });

  it('formats servings and macros', () => {
    expect(formatServing(1, '1 piece (95 g)')).toBe('1 piece (95 g)');
    expect(formatServing(1.5, '1 piece (95 g)')).toBe('1.5 × 1 piece (95 g)');
    expect(formatServing(1, null)).toBe('1 serving');
    expect(formatServing(2, null)).toBe('2 servings');
    expect(formatMacros({ protein_g: 9.4, carbs_g: 57, fat_g: 20.6 })).toBe('P 9 g · C 57 g · F 21 g');
  });
});

describe('diary grouping', () => {
  it('groups entries by meal in the order logged', () => {
    const e = (id: string, meal: 'breakfast' | 'lunch' | 'dinner' | 'snack', at: string) => ({ id, meal_type: meal, created_at: at });
    const g = groupByMeal([e('b', 'lunch', '2026-12-10T05:00'), e('a', 'lunch', '2026-12-10T04:00'), e('c', 'snack', '2026-12-10T01:00')]);
    expect(g.lunch.map((x) => x.id)).toEqual(['a', 'b']);
    expect(g.snack.map((x) => x.id)).toEqual(['c']);
    expect(g.breakfast).toEqual([]);
    expect(g.dinner).toEqual([]);
  });

  it('lists recent foods without repeats', () => {
    expect(recentFoodIds([{ food_id: 'a' }, { food_id: null }, { food_id: 'b' }, { food_id: 'a' }, { food_id: 'c' }], 2)).toEqual(['a', 'b']);
  });

  it('picks a meal for the time of day', () => {
    const at = (h: number) => new Date(2026, 11, 10, h, 30);
    expect(mealForTime(at(7))).toBe('breakfast');
    expect(mealForTime(at(12))).toBe('lunch');
    expect(mealForTime(at(16))).toBe('snack');
    expect(mealForTime(at(19))).toBe('dinner');
    expect(mealForTime(at(23))).toBe('snack');
    expect(isMealType('lunch')).toBe(true);
    expect(isMealType('brunch')).toBe(false);
  });
});

describe('days', () => {
  it('moves between days across months and years', () => {
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDay('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('names days relative to today', () => {
    expect(dayTitle('2026-12-11', '2026-12-11')).toBe('Today');
    expect(dayTitle('2026-12-10', '2026-12-11')).toBe('Yesterday');
    expect(dayTitle('2026-12-12', '2026-12-11')).toBe('Tomorrow');
    expect(dayTitle('2026-12-08', '2026-12-11')).toBe('Tue, 8 Dec');
    expect(dayTitle('2025-12-08', '2026-12-11')).toBe('Mon, 8 Dec 2025');
  });

  it('accepts only real dates from the route', () => {
    expect(dayParam('2026-12-10', 'x')).toBe('2026-12-10');
    expect(dayParam('2026-02-30', 'x')).toBe('x');
    expect(dayParam(['2026-12-10'], 'x')).toBe('x');
    expect(dayParam(undefined, 'x')).toBe('x');
  });
});

describe('forms', () => {
  const draft = { ...emptyFoodDraft, name: '  Mak\'s sambal  ', servingLabel: '', servingGrams: '120', calories: '260', protein: '18', carbs: '', fat: '15,5' };

  it('validates a custom food and fills defaults', () => {
    const { values, errors } = validateFoodDraft(draft);
    expect(errors).toEqual({});
    expect(values).toEqual({
      name: "Mak's sambal", brand: null, serving_label: '1 serving', serving_grams: 120,
      calories: 260, protein_g: 18, carbs_g: 0, fat_g: 15.5,
    });
  });

  it('reports each bad field', () => {
    const { values, errors } = validateFoodDraft({ ...draft, name: ' ', servingGrams: '0', calories: '', protein: '600', fat: 'x' });
    expect(values).toBeNull();
    expect(Object.keys(errors).sort()).toEqual(['calories', 'fat', 'name', 'protein', 'servingGrams']);
  });

  it('round-trips a food through the form', () => {
    const { values } = validateFoodDraft(foodToDraft(roti));
    expect(values).toEqual({
      name: roti.name, brand: null, serving_label: roti.serving_label, serving_grams: 95,
      calories: 302, protein_g: 6, carbs_g: 38, fat_g: 14,
    });
  });

  it('flags calories far from the macros, and only then', () => {
    expect(caloriesLookOff({ calories: 302, protein_g: 6, carbs_g: 38, fat_g: 14 })).toBe(false);
    expect(caloriesLookOff({ calories: 30, protein_g: 6, carbs_g: 38, fat_g: 14 })).toBe(true);
    expect(caloriesLookOff({ calories: 150, protein_g: 0, carbs_g: 0, fat_g: 0 })).toBe(false);
  });

  it('validates quick add', () => {
    expect(validateQuickAdd({ name: '', calories: '350', protein: '', carbs: '', fat: '' }).values).toEqual({
      name: 'Quick add', calories: 350, protein_g: 0, carbs_g: 0, fat_g: 0,
    });
    expect(validateQuickAdd({ name: 'x', calories: '', protein: '', carbs: '', fat: '' }).errors.calories).toBeTruthy();
    expect(validateQuickAdd({ name: 'x', calories: '25000', protein: '', carbs: '', fat: '' }).errors.calories).toBeTruthy();
  });
});
