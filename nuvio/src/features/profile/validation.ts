import { z } from 'zod';

import { dateFromParts, toISODate } from '@/lib/dates';

import { ageOn, type ActivityLevel, type ExperienceLevel, type GoalType, type Sex } from './targets';
import { ftInToCm, lbToKg, parseNumber, round1, type UnitSystem } from './units';

export const LIMITS = {
  minAge: 13,
  maxAge: 110,
  heightCm: [90, 250] as const,
  weightKg: [25, 400] as const,
  calories: [800, 8000] as const,
  proteinG: [0, 600] as const,
};

// ---------------------------------------------------------------------------
// Account forms
// ---------------------------------------------------------------------------
export const emailSchema = z.string().trim().toLowerCase().email('Enter a valid email address');

export const signUpSchema = z.object({
  displayName: z.string().trim().min(1, 'Enter your name').max(60, 'Use 60 characters or fewer'),
  email: emailSchema,
  password: z
    .string()
    .min(8, 'Use at least 8 characters')
    .max(72, 'Use 72 characters or fewer')
    .regex(/[A-Za-z]/, 'Include at least one letter')
    .regex(/\d/, 'Include at least one number'),
});

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password'),
});

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

/** Runs a zod schema and returns either the parsed value or one message per field. */
export function parseForm<S extends z.ZodType<Record<string, unknown>>>(
  schema: S,
  values: unknown,
): { ok: true; data: z.infer<S> } | { ok: false; errors: Record<string, string> } {
  const result = schema.safeParse(values);
  if (result.success) return { ok: true, data: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? 'form');
    errors[key] ??= issue.message;
  }
  return { ok: false, errors };
}

// ---------------------------------------------------------------------------
// Profile and onboarding
// ---------------------------------------------------------------------------
export type ProfileForm = {
  displayName: string;
  dobDay: string;
  dobMonth: string;
  dobYear: string;
  gender: Sex | null;
  units: UnitSystem;
  heightCm: string;
  heightFt: string;
  heightIn: string;
};

export type BodyForm = {
  units: UnitSystem;
  weight: string;
  targetWeight: string;
};

export type GoalForm = {
  activity: ActivityLevel | null;
  experience: ExperienceLevel | null;
  goal: GoalType | null;
};

export type OnboardingForm = ProfileForm & Omit<BodyForm, 'units'> & GoalForm;

export const emptyOnboardingForm: OnboardingForm = {
  displayName: '',
  dobDay: '',
  dobMonth: '',
  dobYear: '',
  gender: null,
  units: 'metric',
  heightCm: '',
  heightFt: '',
  heightIn: '',
  weight: '',
  targetWeight: '',
  activity: null,
  experience: null,
  goal: null,
};

type AboutErrors = FieldErrors<'displayName' | 'dob'>;

export function validateAboutYou(
  f: Pick<ProfileForm, 'displayName' | 'dobDay' | 'dobMonth' | 'dobYear'>,
  today: Date,
): { errors: AboutErrors; dateOfBirth: string | null } {
  const errors: AboutErrors = {};
  const name = f.displayName.trim();
  if (!name) errors.displayName = 'Enter your name';
  else if (name.length > 60) errors.displayName = 'Use 60 characters or fewer';

  const dob = dateFromParts(f.dobDay.trim(), f.dobMonth.trim(), f.dobYear.trim());
  if (!dob) errors.dob = 'Enter a real date, for example 14 / 08 / 1996';
  else {
    const age = ageOn(dob, today);
    if (age < LIMITS.minAge) errors.dob = `NUVIO is for people aged ${LIMITS.minAge} and over`;
    else if (age > LIMITS.maxAge) errors.dob = 'Check the year of birth';
  }
  return { errors, dateOfBirth: dob && !errors.dob ? toISODate(dob) : null };
}

export function validateHeight(f: Pick<ProfileForm, 'units' | 'heightCm' | 'heightFt' | 'heightIn'>): {
  error?: string;
  heightCm: number | null;
} {
  let cm: number | null;
  if (f.units === 'metric') {
    cm = parseNumber(f.heightCm);
  } else {
    const ft = parseNumber(f.heightFt);
    const inches = f.heightIn.trim() === '' ? 0 : parseNumber(f.heightIn);
    cm = ft === null || inches === null || inches < 0 || inches >= 12 ? null : ftInToCm(ft, inches);
  }
  const [lo, hi] = LIMITS.heightCm;
  if (cm === null) return { error: 'Enter your height', heightCm: null };
  if (cm < lo || cm > hi) {
    return { error: f.units === 'metric' ? `Height must be ${lo}–${hi} cm` : 'Height must be 2′ 11″ – 8′ 2″', heightCm: null };
  }
  return { heightCm: round1(cm) };
}

function toKg(input: string, units: UnitSystem): number | null {
  const n = parseNumber(input);
  if (n === null) return null;
  return round1(units === 'metric' ? n : lbToKg(n));
}

export function validateWeights(f: BodyForm, goal: GoalType | null): {
  errors: FieldErrors<'weight' | 'targetWeight'>;
  weightKg: number | null;
  targetWeightKg: number | null;
} {
  const errors: FieldErrors<'weight' | 'targetWeight'> = {};
  const [lo, hi] = LIMITS.weightKg;
  const range = f.units === 'metric' ? `${lo}–${hi} kg` : '55–880 lb';

  const weightKg = toKg(f.weight, f.units);
  if (weightKg === null) errors.weight = 'Enter your current weight';
  else if (weightKg < lo || weightKg > hi) errors.weight = `Weight must be ${range}`;

  let targetWeightKg: number | null = null;
  if (f.targetWeight.trim() !== '') {
    targetWeightKg = toKg(f.targetWeight, f.units);
    if (targetWeightKg === null) errors.targetWeight = 'Enter a number, or leave this empty';
    else if (targetWeightKg < lo || targetWeightKg > hi) errors.targetWeight = `Target must be ${range}`;
    else if (weightKg !== null && goal === 'lose_fat' && targetWeightKg >= weightKg)
      errors.targetWeight = 'To lose fat, the target should be below your current weight';
    else if (weightKg !== null && goal === 'build_muscle' && targetWeightKg < weightKg)
      errors.targetWeight = 'To build muscle, the target should not be below your current weight';
  }
  return { errors, weightKg: errors.weight ? null : weightKg, targetWeightKg: errors.targetWeight ? null : targetWeightKg };
}

export function validateCustomTargets(calories: string, protein: string): {
  errors: FieldErrors<'calories' | 'protein'>;
  calories: number | null;
  protein: number | null;
} {
  const errors: FieldErrors<'calories' | 'protein'> = {};
  const kcal = parseNumber(calories);
  const p = parseNumber(protein);
  const [cLo, cHi] = LIMITS.calories;
  if (kcal === null || !Number.isInteger(kcal)) errors.calories = 'Enter whole calories, for example 2200';
  else if (kcal < cLo || kcal > cHi) errors.calories = `Calories must be ${cLo}–${cHi}`;
  if (p === null || !Number.isInteger(p)) errors.protein = 'Enter whole grams, for example 140';
  else if (p < LIMITS.proteinG[0] || p > LIMITS.proteinG[1]) errors.protein = 'Protein must be 0–600 g';
  else if (kcal !== null && !errors.calories && p * 4 > kcal * 0.4)
    errors.protein = 'Protein can be at most 40% of your calories';
  return { errors, calories: errors.calories ? null : kcal, protein: errors.protein ? null : p };
}
