/**
 * Daily calorie and macronutrient targets.
 *
 * 1. BMR with the Mifflin-St Jeor equation (the most accurate common formula for adults):
 *      men:   10·kg + 6.25·cm − 5·age + 5
 *      women: 10·kg + 6.25·cm − 5·age − 161
 *    For non-binary / undisclosed users we use the midpoint (−78).
 * 2. TDEE = BMR × activity factor (1.2 to 1.9).
 * 3. Goal adjustment: −20% to lose fat, +5–10% to build muscle (smaller surplus for experienced
 *    lifters, who gain muscle more slowly), none to maintain. Never below a safety floor.
 * 4. Protein per kg of body weight (higher while dieting to protect muscle); when losing fat
 *    we use the target weight so very heavy users don't get unrealistic protein targets.
 * 5. Fat 25% of calories (at least 0.6 g/kg); carbs fill the remaining calories.
 *
 * These are estimates to start from. Real needs vary, so users can override them.
 */
export type Sex = 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type GoalType = 'lose_fat' | 'maintain' | 'build_muscle';

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const SEX_CONSTANT: Record<Sex, number> = { male: 5, female: -161, non_binary: -78, prefer_not_to_say: -78 };
const CALORIE_FLOOR: Record<Sex, number> = { male: 1500, female: 1200, non_binary: 1350, prefer_not_to_say: 1350 };
const SURPLUS: Record<ExperienceLevel, number> = { beginner: 0.1, intermediate: 0.075, advanced: 0.05 };
const PROTEIN_PER_KG: Record<GoalType, number> = { lose_fat: 2.2, maintain: 1.8, build_muscle: 2.0 };

export const KCAL_PER_G = { protein: 4, carbs: 4, fat: 9 } as const;

export type TargetInput = {
  sex: Sex | null;
  ageYears: number;
  heightCm: number;
  weightKg: number;
  targetWeightKg?: number | null;
  activity: ActivityLevel;
  experience: ExperienceLevel;
  goal: GoalType;
};

export type Targets = {
  bmr: number;
  tdee: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

const roundTo = (n: number, step: number) => Math.round(n / step) * step;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function bmrMifflinStJeor(sex: Sex | null, weightKg: number, heightCm: number, ageYears: number): number {
  return 10 * weightKg + 6.25 * heightCm - 5 * ageYears + SEX_CONSTANT[sex ?? 'prefer_not_to_say'];
}

/** Splits a calorie target into grams, keeping protein fixed. Used for calculated and custom targets. */
export function splitMacros(calories: number, proteinG: number, refWeightKg: number): Pick<Targets, 'proteinG' | 'carbsG' | 'fatG'> {
  // Protein may not exceed 40% of calories (keeps very low calorie targets balanced).
  const protein = Math.round(Math.min(proteinG, (calories * 0.4) / KCAL_PER_G.protein));
  const fatFloor = 0.6 * refWeightKg;
  let fat = Math.max((calories * 0.25) / KCAL_PER_G.fat, fatFloor);
  let carbs = (calories - protein * KCAL_PER_G.protein - fat * KCAL_PER_G.fat) / KCAL_PER_G.carbs;
  if (carbs < 0) {
    // Not enough calories left for the fat floor: give fat what remains, carbs get nothing.
    fat = Math.max(0, (calories - protein * KCAL_PER_G.protein) / KCAL_PER_G.fat);
    carbs = 0;
  }
  return { proteinG: protein, carbsG: Math.round(carbs), fatG: Math.round(fat) };
}

export function calculateTargets(input: TargetInput): Targets {
  const sex = input.sex ?? 'prefer_not_to_say';
  const bmr = bmrMifflinStJeor(sex, input.weightKg, input.heightCm, input.ageYears);
  const tdee = bmr * ACTIVITY_FACTORS[input.activity];

  let calories = tdee;
  if (input.goal === 'lose_fat') calories = tdee * 0.8;
  if (input.goal === 'build_muscle') calories = tdee * (1 + SURPLUS[input.experience]);
  calories = clamp(roundTo(Math.max(calories, CALORIE_FLOOR[sex]), 10), 800, 8000);

  const refWeight =
    input.goal === 'lose_fat' && input.targetWeightKg && input.targetWeightKg < input.weightKg
      ? input.targetWeightKg
      : input.weightKg;
  const protein = clamp(PROTEIN_PER_KG[input.goal] * refWeight, 0, 600);

  return { bmr: Math.round(bmr), tdee: Math.round(tdee), calories, ...splitMacros(calories, protein, refWeight) };
}

/** Whole years between a birth date and a reference date (both local calendar dates). */
export function ageOn(dateOfBirth: Date, today: Date): number {
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const m = today.getMonth() - dateOfBirth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dateOfBirth.getDate())) age -= 1;
  return age;
}
