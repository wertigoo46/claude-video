import type { MealType } from '@/types/database';

/** What a meal contains, for the diet filters. Eggs and dairy count as vegetarian. */
export type FoodTag = 'meat' | 'beef' | 'seafood';

export type Diet = 'any' | 'no_beef' | 'no_seafood' | 'vegetarian';

export const DIET_OPTIONS: readonly { value: Diet; label: string }[] = [
  { value: 'any', label: 'Everything' },
  { value: 'no_beef', label: 'No beef' },
  { value: 'no_seafood', label: 'No seafood' },
  { value: 'vegetarian', label: 'Vegetarian' },
];

const EXCLUDED: Record<Diet, readonly FoodTag[]> = {
  any: [],
  no_beef: ['beef'],
  no_seafood: ['seafood'],
  vegetarian: ['meat', 'beef', 'seafood'],
};

export function allowedByDiet(tags: readonly FoodTag[], diet: Diet): boolean {
  return !tags.some((t) => EXCLUDED[diet].includes(t));
}

/**
 * One part of a meal: a built-in food (by its exact library name), its usual servings, the step
 * servings are rounded to (1 for things counted whole: eggs, slices, pieces) and the most that
 * still looks like a normal portion.
 */
export type TemplatePart = { food: string; servings: number; step: number; max: number };

export type MealTemplate = { id: string; meal: MealType; title: string; tags: readonly FoodTag[]; parts: readonly TemplatePart[] };

const p = (food: string, servings: number, step = 0.5, max = 3): TemplatePart => ({ food, servings, step, max });

const RICE = 'Nasi putih (white rice, cooked)';
const BROWN_RICE = 'Brown rice, cooked';
const BROCCOLI = 'Broccoli, cooked';
const SALAD = 'Mixed salad greens';
const KANGKUNG = 'Kangkung belacan';
const OATS = 'Oats, rolled, dry';
const MILK = 'Milk, low fat';
const YOGURT = 'Greek yogurt, plain, non-fat';
const WHEY = 'Whey protein powder';
const BREAD = 'Wholemeal bread';
const EGG = 'Egg, boiled';

/**
 * Everyday meals built only from NUVIO's built-in food library, so every value in a plan comes
 * from the same database the diary uses. Portions are scaled to the user's targets.
 */
export const MEAL_TEMPLATES: readonly MealTemplate[] = [
  // Breakfast
  { id: 'b-oats', meal: 'breakfast', title: 'Oats with milk and banana', tags: [], parts: [p(OATS, 1, 0.5, 2.5), p(MILK, 1, 0.5, 2), p('Banana', 1, 0.5, 2)] },
  { id: 'b-eggs-toast', meal: 'breakfast', title: 'Boiled eggs on wholemeal toast', tags: [], parts: [p(EGG, 2, 1, 4), p(BREAD, 2, 1, 3), p('Orange', 1, 1, 2)] },
  { id: 'b-yogurt', meal: 'breakfast', title: 'Greek yogurt with oats and banana', tags: [], parts: [p(YOGURT, 1, 0.5, 2), p(OATS, 0.5, 0.5, 1.5), p('Banana', 1, 0.5, 2)] },
  { id: 'b-roti', meal: 'breakfast', title: 'Roti canai with dhal', tags: [], parts: [p('Roti canai (plain)', 1, 1, 2), p('Dhal curry', 1)] },
  { id: 'b-thosai', meal: 'breakfast', title: 'Thosai with dhal', tags: [], parts: [p('Thosai (plain)', 2, 1, 3), p('Dhal curry', 1)] },
  { id: 'b-bubur', meal: 'breakfast', title: 'Bubur ayam', tags: ['meat'], parts: [p('Bubur ayam (chicken porridge)', 1, 0.5, 1.5)] },
  { id: 'b-egg-white', meal: 'breakfast', title: 'Egg whites, toast and milk', tags: [], parts: [p('Egg white', 4, 1, 6), p(BREAD, 2, 1, 3), p(MILK, 1, 0.5, 2)] },
  { id: 'b-protein-oats', meal: 'breakfast', title: 'Protein oats', tags: [], parts: [p(OATS, 1, 0.5, 2.5), p(WHEY, 1, 0.5, 2), p('Banana', 1, 0.5, 2)] },
  // Lunch
  { id: 'l-chicken-rice', meal: 'lunch', title: 'Chicken breast, rice and broccoli', tags: ['meat'], parts: [p(RICE, 1), p('Chicken breast, cooked, skinless', 1.5), p(BROCCOLI, 1)] },
  { id: 'l-ikan-bakar', meal: 'lunch', title: 'Ikan bakar with brown rice and kangkung', tags: ['seafood'], parts: [p(BROWN_RICE, 1), p('Ikan bakar (grilled fish)', 1), p(KANGKUNG, 1)] },
  { id: 'l-nasi-ayam', meal: 'lunch', title: 'Nasi ayam', tags: ['meat'], parts: [p('Nasi ayam (chicken rice, roasted)', 1, 0.5, 1.5)] },
  { id: 'l-nasi-campur', meal: 'lunch', title: 'Nasi campur', tags: ['meat'], parts: [p('Nasi campur (rice, 2 vegetables, 1 meat)', 1, 0.5, 1.5)] },
  { id: 'l-tofu', meal: 'lunch', title: 'Tofu with brown rice and salad', tags: [], parts: [p(BROWN_RICE, 1), p('Tofu, firm', 1.5), p(SALAD, 1), p('Olive oil', 0.5, 0.5, 1)] },
  { id: 'l-tuna-pasta', meal: 'lunch', title: 'Tuna pasta salad', tags: ['seafood'], parts: [p('Pasta, cooked', 1), p('Tuna, canned in water, drained', 1), p(SALAD, 1), p('Olive oil', 0.5, 0.5, 1)] },
  { id: 'l-ytf', meal: 'lunch', title: 'Yong tau foo soup', tags: ['seafood'], parts: [p('Yong tau foo soup (7 pieces)', 1, 0.5, 1.5)] },
  { id: 'l-rendang', meal: 'lunch', title: 'Beef rendang with rice and kangkung', tags: ['meat', 'beef'], parts: [p(RICE, 1), p('Rendang daging (beef rendang)', 1), p(KANGKUNG, 1)] },
  { id: 'l-tempeh', meal: 'lunch', title: 'Tempeh with rice and broccoli', tags: [], parts: [p(RICE, 1), p('Tempe goreng (fried tempeh)', 1), p(BROCCOLI, 1)] },
  // Dinner
  { id: 'd-salmon', meal: 'dinner', title: 'Salmon, sweet potato and broccoli', tags: ['seafood'], parts: [p('Salmon, cooked', 1.5), p('Sweet potato, baked', 1), p(BROCCOLI, 1)] },
  { id: 'd-chicken-thigh', meal: 'dinner', title: 'Chicken thigh with brown rice and salad', tags: ['meat'], parts: [p(BROWN_RICE, 1), p('Chicken thigh, cooked, skinless', 1.5), p(SALAD, 1)] },
  { id: 'd-beef-potato', meal: 'dinner', title: 'Lean beef, potato and broccoli', tags: ['meat', 'beef'], parts: [p('Beef, lean, cooked', 1.5), p('Potato, boiled', 1), p(BROCCOLI, 1)] },
  { id: 'd-kembung', meal: 'dinner', title: 'Grilled ikan kembung with rice and kangkung', tags: ['seafood'], parts: [p(RICE, 1), p('Ikan kembung (mackerel), grilled', 1.5), p(KANGKUNG, 1)] },
  { id: 'd-prawns', meal: 'dinner', title: 'Prawns with brown rice and broccoli', tags: ['seafood'], parts: [p(BROWN_RICE, 1), p('Prawns, cooked', 1.5), p(BROCCOLI, 1)] },
  { id: 'd-satay', meal: 'dinner', title: 'Chicken satay with rice and salad', tags: ['meat'], parts: [p('Satay ayam (chicken satay, no sauce)', 1, 0.5, 2), p(RICE, 1), p(SALAD, 1)] },
  { id: 'd-tofu', meal: 'dinner', title: 'Tofu and broccoli with rice', tags: [], parts: [p(RICE, 1), p('Tofu, firm', 2), p(BROCCOLI, 1), p('Cooking oil (palm)', 0.5, 0.5, 1)] },
  { id: 'd-eggs-potato', meal: 'dinner', title: 'Eggs, sweet potato and salad', tags: [], parts: [p(EGG, 3, 1, 4), p('Sweet potato, baked', 1), p(SALAD, 1)] },
  // Snacks
  { id: 's-yogurt-apple', meal: 'snack', title: 'Greek yogurt and an apple', tags: [], parts: [p(YOGURT, 1, 0.5, 2), p('Apple', 1, 1, 1)] },
  { id: 's-shake', meal: 'snack', title: 'Protein shake with milk', tags: [], parts: [p(WHEY, 1, 0.5, 2), p(MILK, 1, 0.5, 2)] },
  { id: 's-almonds', meal: 'snack', title: 'Almonds and an apple', tags: [], parts: [p('Almonds', 1, 0.5, 2), p('Apple', 1, 1, 1)] },
  { id: 's-eggs', meal: 'snack', title: 'Boiled eggs', tags: [], parts: [p(EGG, 2, 1, 4)] },
  { id: 's-pb-toast', meal: 'snack', title: 'Peanut butter toast', tags: [], parts: [p(BREAD, 1, 1, 2), p('Peanut butter', 1, 0.5, 2)] },
  { id: 's-soy-dates', meal: 'snack', title: 'Soy milk and dates', tags: [], parts: [p('Soy milk, unsweetened', 1, 0.5, 2), p('Dates (kurma)', 1, 0.5, 2)] },
  { id: 's-banana-peanuts', meal: 'snack', title: 'Banana and peanuts', tags: [], parts: [p('Banana', 1, 1, 2), p('Peanuts, roasted', 1, 0.5, 2)] },
];

/** Every library food the templates use (fetched once to build plans). */
export const TEMPLATE_FOOD_NAMES: readonly string[] = [...new Set(MEAL_TEMPLATES.flatMap((t) => t.parts.map((x) => x.food)))];
