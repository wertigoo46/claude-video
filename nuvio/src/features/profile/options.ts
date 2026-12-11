import type { IconName } from '@/components/icons/Icon';

import type { ActivityLevel, ExperienceLevel, GoalType, Sex } from './targets';

export type Option<T extends string> = { value: T; title: string; description?: string; icon?: IconName };

export const GOAL_OPTIONS: Option<GoalType>[] = [
  { value: 'lose_fat', title: 'Lose fat', description: 'Eat in a moderate deficit while keeping your muscle', icon: 'flame' },
  { value: 'maintain', title: 'Maintain', description: 'Stay at your weight and improve fitness', icon: 'scale' },
  { value: 'build_muscle', title: 'Build muscle', description: 'Eat in a small surplus to support muscle growth', icon: 'dumbbell' },
];

export const ACTIVITY_OPTIONS: Option<ActivityLevel>[] = [
  { value: 'sedentary', title: 'Mostly sitting', description: 'Desk job, little exercise' },
  { value: 'light', title: 'Lightly active', description: 'Exercise 1–3 days a week' },
  { value: 'moderate', title: 'Moderately active', description: 'Exercise 3–5 days a week' },
  { value: 'active', title: 'Very active', description: 'Hard training 6–7 days a week' },
  { value: 'very_active', title: 'Athlete', description: 'Training twice a day or a physical job' },
];

export const EXPERIENCE_OPTIONS: Option<ExperienceLevel>[] = [
  { value: 'beginner', title: 'Beginner', description: 'Less than 1 year of regular training' },
  { value: 'intermediate', title: 'Intermediate', description: '1–3 years of consistent training' },
  { value: 'advanced', title: 'Advanced', description: 'More than 3 years, following a structured program' },
];

export const GENDER_OPTIONS: Option<Sex>[] = [
  { value: 'male', title: 'Male' },
  { value: 'female', title: 'Female' },
  { value: 'non_binary', title: 'Non-binary' },
  { value: 'prefer_not_to_say', title: 'Prefer not to say' },
];

export function labelFor<T extends string>(options: Option<T>[], value: T | null | undefined): string {
  return options.find((o) => o.value === value)?.title ?? '—';
}
