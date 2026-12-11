import { parseISODate } from '@/lib/dates';
import type { FitnessGoalRow, ProfileRow } from '@/types/database';

import type { ProfileBundle } from './api';
import type { Targets } from './targets';
import { cmToFtIn, kgToLb, round1, type UnitSystem } from './units';
import type { ProfileForm } from './validation';

const pad2 = (n: number) => String(n).padStart(2, '0');

/** A stored weight (kg) as the text a weight field shows in the user's units. */
export function weightToInput(kg: number | null | undefined, units: UnitSystem): string {
  if (kg == null) return '';
  return String(units === 'metric' ? round1(Number(kg)) : round1(kgToLb(Number(kg))));
}

/** The saved profile as editable form values. */
export function profileToForm(p: ProfileRow): ProfileForm {
  const dob = parseISODate(p.date_of_birth ?? '');
  const cm = p.height_cm == null ? null : Number(p.height_cm);
  const ftIn = cm == null ? null : cmToFtIn(cm);
  return {
    displayName: p.display_name ?? '',
    dobDay: dob ? pad2(dob.getDate()) : '',
    dobMonth: dob ? pad2(dob.getMonth() + 1) : '',
    dobYear: dob ? String(dob.getFullYear()) : '',
    gender: p.gender,
    units: p.unit_system,
    heightCm: cm == null ? '' : String(round1(cm)),
    heightFt: ftIn ? String(ftIn.feet) : '',
    heightIn: ftIn ? String(ftIn.inches) : '',
  };
}

/** The user's current weight: the latest weigh-in, or the weight their goal started from. */
export function currentWeightKg(b: ProfileBundle): number | null {
  const kg = b.latestWeight?.weight_kg ?? b.goal?.start_weight_kg ?? null;
  return kg == null ? null : Number(kg);
}

/** The weight protein and the fat floor are based on (the target weight when losing fat), as in calculateTargets. */
export function referenceWeightKg(b: ProfileBundle): number | null {
  const current = currentWeightKg(b);
  const target = b.goal?.target_weight_kg == null ? null : Number(b.goal.target_weight_kg);
  if (b.goal?.goal_type === 'lose_fat' && target !== null && current !== null && target < current) return target;
  return current;
}

export type SavedTargets = Pick<Targets, 'calories' | 'proteinG' | 'carbsG' | 'fatG'>;

export function goalTargets(g: FitnessGoalRow): SavedTargets {
  return { calories: g.calorie_target, proteinG: g.protein_g, carbsG: g.carbs_g, fatG: g.fat_g };
}
