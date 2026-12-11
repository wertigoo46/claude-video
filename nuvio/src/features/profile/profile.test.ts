import { dateFromParts, parseISODate, toISODate } from '@/lib/dates';
import type { FitnessGoalRow, ProfileRow, WeightLogRow } from '@/types/database';

import type { ProfileBundle } from './api';
import { targetsFromBundle } from './derive';
import { currentWeightKg, profileToForm, referenceWeightKg, weightToInput } from './forms';
import { ageOn, bmrMifflinStJeor, calculateTargets, KCAL_PER_G, splitMacros, type TargetInput } from './targets';
import { cmToFtIn, formatHeight, formatWeight, ftInToCm, kgToLb, lbToKg, parseNumber } from './units';
import {
  emptyOnboardingForm,
  parseForm,
  signUpSchema,
  validateAboutYou,
  validateCustomTargets,
  validateHeight,
  validateWeights,
} from './validation';

const kcalOf = (t: { proteinG: number; carbsG: number; fatG: number }) =>
  t.proteinG * KCAL_PER_G.protein + t.carbsG * KCAL_PER_G.carbs + t.fatG * KCAL_PER_G.fat;

const base: TargetInput = {
  sex: 'male',
  ageYears: 30,
  heightCm: 180,
  weightKg: 80,
  activity: 'moderate',
  experience: 'beginner',
  goal: 'maintain',
};

describe('targets', () => {
  it('computes Mifflin-St Jeor BMR', () => {
    expect(bmrMifflinStJeor('male', 80, 180, 30)).toBe(1780);
    expect(bmrMifflinStJeor('female', 80, 180, 30)).toBe(1614);
    expect(bmrMifflinStJeor(null, 80, 180, 30)).toBe(1697);
  });

  it('maintains at TDEE, rounded to 10 kcal', () => {
    const t = calculateTargets(base);
    expect(t.bmr).toBe(1780);
    expect(t.tdee).toBe(2759);
    expect(t.calories).toBe(2760);
    expect(t.proteinG).toBe(144); // 1.8 g/kg
    expect(Math.abs(kcalOf(t) - t.calories)).toBeLessThanOrEqual(10);
  });

  it('applies a 20% deficit to lose fat and a smaller surplus for experienced lifters', () => {
    expect(calculateTargets({ ...base, goal: 'lose_fat' }).calories).toBe(2210);
    expect(calculateTargets({ ...base, goal: 'build_muscle', experience: 'beginner' }).calories).toBe(3030);
    expect(calculateTargets({ ...base, goal: 'build_muscle', experience: 'advanced' }).calories).toBe(2900);
  });

  it('never goes below the calorie floor', () => {
    const t = calculateTargets({ sex: 'female', ageYears: 60, heightCm: 150, weightKg: 45, activity: 'sedentary', experience: 'beginner', goal: 'lose_fat' });
    expect(t.calories).toBe(1200);
    expect(t.carbsG).toBeGreaterThanOrEqual(0);
  });

  it('bases protein on the target weight when losing fat', () => {
    const t = calculateTargets({ ...base, weightKg: 100, targetWeightKg: 70, goal: 'lose_fat' });
    expect(t.proteinG).toBe(154); // 2.2 × 70
    // A target above the current weight is ignored for protein.
    expect(calculateTargets({ ...base, weightKg: 100, targetWeightKg: 120, goal: 'lose_fat' }).proteinG).toBe(220);
  });

  it('splitMacros caps protein at 40% of calories and keeps grams non-negative', () => {
    const m = splitMacros(1500, 300, 70);
    expect(m.proteinG).toBe(150);
    expect(m.carbsG).toBeGreaterThanOrEqual(0);
    expect(m.fatG).toBeGreaterThanOrEqual(42);
    expect(Math.abs(kcalOf(m) - 1500)).toBeLessThanOrEqual(10);

    const tight = splitMacros(800, 320, 120); // fat floor does not fit
    expect(tight.carbsG).toBe(0);
    expect(kcalOf(tight)).toBeLessThanOrEqual(805);
  });

  it('computes age in whole years around the birthday', () => {
    const dob = new Date(2000, 5, 15);
    expect(ageOn(dob, new Date(2026, 5, 14))).toBe(25);
    expect(ageOn(dob, new Date(2026, 5, 15))).toBe(26);
  });
});

describe('units', () => {
  it('converts weight and height', () => {
    expect(lbToKg(kgToLb(72.5))).toBeCloseTo(72.5, 10);
    expect(lbToKg(100)).toBeCloseTo(45.359, 3);
    expect(ftInToCm(5, 10)).toBeCloseTo(177.8, 5);
    expect(cmToFtIn(177.8)).toEqual({ feet: 5, inches: 10 });
    expect(cmToFtIn(182.5)).toEqual({ feet: 6, inches: 0 });
  });

  it('formats in the chosen units', () => {
    expect(formatWeight(72.46, 'metric')).toBe('72.5 kg');
    expect(formatWeight(72.5, 'imperial')).toBe('160 lb');
    expect(formatHeight(177.8, 'metric')).toBe('178 cm');
    expect(formatHeight(177.8, 'imperial')).toBe('5′ 10″');
  });

  it('parses user input strictly', () => {
    expect(parseNumber('72.5')).toBe(72.5);
    expect(parseNumber(' 72,5 ')).toBe(72.5);
    expect(parseNumber('.5')).toBe(0.5);
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('72kg')).toBeNull();
    expect(parseNumber('1e3')).toBeNull();
  });
});

describe('dates', () => {
  it('rejects impossible dates', () => {
    expect(dateFromParts('29', '2', '2000')).not.toBeNull();
    expect(dateFromParts('29', '2', '2001')).toBeNull();
    expect(dateFromParts('31', '04', '1999')).toBeNull();
    expect(dateFromParts('1', '1', '99')).toBeNull();
    expect(parseISODate('2001-02-30')).toBeNull();
  });

  it('round-trips local ISO dates', () => {
    expect(toISODate(parseISODate('1996-08-14')!)).toBe('1996-08-14');
    expect(toISODate(dateFromParts('4', '7', '1990')!)).toBe('1990-07-04');
  });
});

describe('validation', () => {
  const today = new Date(2026, 11, 11);

  it('validates name and age', () => {
    const ok = validateAboutYou({ displayName: ' Aina ', dobDay: '14', dobMonth: '08', dobYear: '1996' }, today);
    expect(ok.errors).toEqual({});
    expect(ok.dateOfBirth).toBe('1996-08-14');

    const young = validateAboutYou({ displayName: 'A', dobDay: '12', dobMonth: '12', dobYear: '2013' }, today);
    expect(young.errors.dob).toMatch(/13 and over/);
    expect(young.dateOfBirth).toBeNull();
    // Turns 13 today: allowed.
    expect(validateAboutYou({ displayName: 'A', dobDay: '11', dobMonth: '12', dobYear: '2013' }, today).errors).toEqual({});

    expect(validateAboutYou({ displayName: '  ', dobDay: '31', dobMonth: '02', dobYear: '1990' }, today).errors).toEqual({
      displayName: 'Enter your name',
      dob: expect.stringMatching(/real date/),
    });
  });

  it('validates height in both unit systems', () => {
    const f = { ...emptyOnboardingForm };
    expect(validateHeight({ ...f, heightCm: '175' })).toEqual({ heightCm: 175 });
    expect(validateHeight({ ...f, heightCm: '40' }).error).toMatch(/90–250 cm/);
    expect(validateHeight({ ...f, units: 'imperial', heightFt: '5', heightIn: '10' })).toEqual({ heightCm: 177.8 });
    expect(validateHeight({ ...f, units: 'imperial', heightFt: '6', heightIn: '' })).toEqual({ heightCm: 182.9 });
    expect(validateHeight({ ...f, units: 'imperial', heightFt: '5', heightIn: '12' }).error).toBeDefined();
  });

  it('validates weights against the goal', () => {
    const metric = { units: 'metric' as const, weight: '80', targetWeight: '' };
    expect(validateWeights(metric, 'maintain')).toEqual({ errors: {}, weightKg: 80, targetWeightKg: null });
    expect(validateWeights({ ...metric, targetWeight: '85' }, 'lose_fat').errors.targetWeight).toMatch(/below/);
    expect(validateWeights({ ...metric, targetWeight: '75' }, 'build_muscle').errors.targetWeight).toMatch(/not be below/);
    expect(validateWeights({ ...metric, weight: '10' }, null).errors.weight).toMatch(/25–400 kg/);
    const lb = validateWeights({ units: 'imperial', weight: '176', targetWeight: '160' }, 'lose_fat');
    expect(lb.weightKg).toBe(79.8);
    expect(lb.targetWeightKg).toBe(72.6);
  });

  it('validates custom targets with the same protein cap the macro split uses', () => {
    expect(validateCustomTargets('2200', '150')).toEqual({ errors: {}, calories: 2200, protein: 150 });
    expect(validateCustomTargets('2000', '201').errors.protein).toMatch(/40%/);
    expect(validateCustomTargets('2000', '200').errors).toEqual({});
    expect(validateCustomTargets('500', '100').errors.calories).toMatch(/800–8000/);
    expect(validateCustomTargets('2000.5', 'x').errors).toEqual({
      calories: expect.stringMatching(/whole/),
      protein: expect.stringMatching(/whole/),
    });
  });

  it('checks sign-up passwords', () => {
    const r = parseForm(signUpSchema, { displayName: 'Aina', email: 'AINA@Example.com ', password: 'password' });
    expect(r).toEqual({ ok: false, errors: { password: 'Include at least one number' } });
    const ok = parseForm(signUpSchema, { displayName: 'Aina', email: ' AINA@Example.com', password: 'passw0rd!' });
    expect(ok.ok && ok.data.email).toBe('aina@example.com');
  });
});

describe('profile forms', () => {
  const profile: ProfileRow = {
    id: 'u1',
    display_name: 'Aina Rahman',
    date_of_birth: '1996-08-04',
    gender: 'female',
    height_cm: 162.6,
    unit_system: 'metric',
    timezone: 'Asia/Kuala_Lumpur',
    onboarding_completed_at: '2026-12-01T00:00:00Z',
    created_at: '',
    updated_at: '',
  };
  const goal: FitnessGoalRow = {
    id: 'g1',
    user_id: 'u1',
    goal_type: 'lose_fat',
    activity_level: 'light',
    experience_level: 'beginner',
    start_weight_kg: 70,
    target_weight_kg: 60,
    calorie_target: 1600,
    protein_g: 132,
    carbs_g: 150,
    fat_g: 44,
    targets_source: 'calculated',
    is_active: true,
    created_at: '',
    updated_at: '',
  };
  const weight: WeightLogRow = { id: 'w1', user_id: 'u1', measured_on: '2026-12-10', weight_kg: 68, body_fat_pct: null, note: null, created_at: '' };
  const bundle: ProfileBundle = { email: 'a@example.com', profile, goal, latestWeight: weight };

  it('turns a saved profile into form values', () => {
    expect(profileToForm(profile)).toEqual({
      displayName: 'Aina Rahman',
      dobDay: '04',
      dobMonth: '08',
      dobYear: '1996',
      gender: 'female',
      units: 'metric',
      heightCm: '162.6',
      heightFt: '5',
      heightIn: '4',
    });
    expect(weightToInput(68, 'imperial')).toBe('149.9');
    expect(weightToInput(null, 'metric')).toBe('');
  });

  it('uses the latest weigh-in and the right reference weight', () => {
    expect(currentWeightKg(bundle)).toBe(68);
    expect(currentWeightKg({ ...bundle, latestWeight: null })).toBe(70);
    expect(referenceWeightKg(bundle)).toBe(60);
    expect(referenceWeightKg({ ...bundle, goal: { ...goal, goal_type: 'maintain' } })).toBe(68);
  });

  it('recalculates targets from the saved profile', () => {
    const today = new Date(2026, 11, 11);
    const t = targetsFromBundle(bundle, {}, today);
    expect(t).toEqual(
      calculateTargets({
        sex: 'female',
        ageYears: 30,
        heightCm: 162.6,
        weightKg: 68,
        targetWeightKg: 60,
        activity: 'light',
        experience: 'beginner',
        goal: 'lose_fat',
      }),
    );
    expect(targetsFromBundle(bundle, { goal: 'maintain', targetWeightKg: null }, today)?.calories).toBeGreaterThan(t!.calories);
    expect(targetsFromBundle({ ...bundle, profile: { ...profile, date_of_birth: null } }, {}, today)).toBeNull();
  });
});
