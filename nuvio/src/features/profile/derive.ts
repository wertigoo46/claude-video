import { parseISODate } from '@/lib/dates';

import type { ProfileBundle } from './api';
import { ageOn, calculateTargets, type ActivityLevel, type ExperienceLevel, type GoalType, type Targets } from './targets';

/** Recalculates targets from the saved profile, optionally with changed goal settings. */
export function targetsFromBundle(
  b: ProfileBundle,
  overrides: Partial<{
    goal: GoalType;
    activity: ActivityLevel;
    experience: ExperienceLevel;
    weightKg: number;
    targetWeightKg: number | null;
    heightCm: number;
    dateOfBirth: string;
    gender: ProfileBundle['profile']['gender'];
  }> = {},
  today = new Date(),
): Targets | null {
  const goal = overrides.goal ?? b.goal?.goal_type;
  const activity = overrides.activity ?? b.goal?.activity_level;
  const experience = overrides.experience ?? b.goal?.experience_level;
  const weightKg = overrides.weightKg ?? b.latestWeight?.weight_kg ?? b.goal?.start_weight_kg ?? null;
  const heightCm = overrides.heightCm ?? b.profile.height_cm;
  const dob = parseISODate(overrides.dateOfBirth ?? b.profile.date_of_birth ?? '');
  if (!goal || !activity || !experience || weightKg == null || heightCm == null || !dob) return null;
  return calculateTargets({
    sex: overrides.gender !== undefined ? overrides.gender : b.profile.gender,
    ageYears: ageOn(dob, today),
    heightCm: Number(heightCm),
    weightKg: Number(weightKg),
    targetWeightKg: overrides.targetWeightKg !== undefined ? overrides.targetWeightKg : b.goal?.target_weight_kg,
    activity,
    experience,
    goal,
  });
}
