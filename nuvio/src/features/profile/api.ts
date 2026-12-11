import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { deviceTimeZone, todayISO } from '@/lib/dates';
import { getSupabase } from '@/lib/supabase';
import type { FitnessGoalRow, ProfileRow, WeightLogRow } from '@/types/database';

import type { ActivityLevel, ExperienceLevel, GoalType, Sex, Targets } from './targets';
import type { UnitSystem } from './units';

export type ProfileBundle = {
  email: string;
  profile: ProfileRow;
  goal: FitnessGoalRow | null;
  latestWeight: WeightLogRow | null;
};

export const profileKey = (userId: string | undefined) => ['profile', userId] as const;

async function fetchProfileBundle(userId: string, email: string): Promise<ProfileBundle> {
  const supabase = getSupabase();
  const [profile, goal, weight] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('fitness_goals').select('*').eq('user_id', userId).eq('is_active', true).maybeSingle(),
    supabase
      .from('weight_logs')
      .select('*')
      .eq('user_id', userId)
      .order('measured_on', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (profile.error) throw profile.error;
  if (goal.error) throw goal.error;
  if (weight.error) throw weight.error;
  return { email, profile: profile.data, goal: goal.data, latestWeight: weight.data };
}

/** The signed-in user's profile, active goal and latest weight. */
export function useProfile() {
  const { session } = useAuth();
  const userId = session?.user.id;
  return useQuery({
    queryKey: profileKey(userId),
    queryFn: () => fetchProfileBundle(userId!, session?.user.email ?? ''),
    enabled: !!userId,
  });
}

function useInvalidateProfile() {
  const qc = useQueryClient();
  const { session } = useAuth();
  return () => qc.invalidateQueries({ queryKey: profileKey(session?.user.id) });
}

export type OnboardingPayload = {
  displayName: string;
  dateOfBirth: string;
  gender: Sex | null;
  heightCm: number;
  units: UnitSystem;
  weightKg: number;
  targetWeightKg: number | null;
  goal: GoalType;
  activity: ActivityLevel;
  experience: ExperienceLevel;
  targets: Pick<Targets, 'calories' | 'proteinG' | 'carbsG' | 'fatG'>;
  custom: boolean;
};

export function useCompleteOnboarding() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: async (p: OnboardingPayload) => {
      const { error } = await getSupabase().rpc('complete_onboarding', {
        p_display_name: p.displayName,
        p_date_of_birth: p.dateOfBirth,
        p_gender: p.gender,
        p_height_cm: p.heightCm,
        p_unit_system: p.units,
        p_timezone: deviceTimeZone(),
        p_today: todayISO(),
        p_weight_kg: p.weightKg,
        p_target_weight_kg: p.targetWeightKg,
        p_goal_type: p.goal,
        p_activity_level: p.activity,
        p_experience_level: p.experience,
        p_calorie_target: p.targets.calories,
        p_protein_g: p.targets.proteinG,
        p_carbs_g: p.targets.carbsG,
        p_fat_g: p.targets.fatG,
        p_targets_source: p.custom ? 'custom' : 'calculated',
      });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export type ProfileUpdate = Pick<ProfileRow, 'display_name' | 'date_of_birth' | 'gender' | 'height_cm' | 'unit_system'>;

export function useUpdateProfile() {
  const invalidate = useInvalidateProfile();
  const { session } = useAuth();
  return useMutation({
    mutationFn: async (update: ProfileUpdate) => {
      const { error } = await getSupabase().from('profiles').update(update).eq('id', session!.user.id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export type GoalChange = {
  goal: GoalType;
  activity: ActivityLevel;
  experience: ExperienceLevel;
  weightKg: number;
  targetWeightKg: number | null;
  targets: Pick<Targets, 'calories' | 'proteinG' | 'carbsG' | 'fatG'>;
  /** Log `weightKg` as today's weigh-in (when the user changed it). */
  logWeight: boolean;
};

export function useChangeGoal() {
  const invalidate = useInvalidateProfile();
  const { session } = useAuth();
  return useMutation({
    mutationFn: async (c: GoalChange) => {
      const supabase = getSupabase();
      if (c.logWeight) {
        const { error } = await supabase
          .from('weight_logs')
          .upsert({ user_id: session!.user.id, measured_on: todayISO(), weight_kg: c.weightKg }, { onConflict: 'user_id,measured_on' });
        if (error) throw error;
      }
      const { error } = await supabase.rpc('set_fitness_goal', {
        p_goal_type: c.goal,
        p_activity_level: c.activity,
        p_experience_level: c.experience,
        p_start_weight_kg: c.weightKg,
        p_target_weight_kg: c.targetWeightKg,
        p_calorie_target: c.targets.calories,
        p_protein_g: c.targets.proteinG,
        p_carbs_g: c.targets.carbsG,
        p_fat_g: c.targets.fatG,
        p_targets_source: 'calculated',
      });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useUpdateTargets() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: async (input: { goalId: string; targets: Pick<Targets, 'calories' | 'proteinG' | 'carbsG' | 'fatG'>; custom: boolean }) => {
      const { error } = await getSupabase()
        .from('fitness_goals')
        .update({
          calorie_target: input.targets.calories,
          protein_g: input.targets.proteinG,
          carbs_g: input.targets.carbsG,
          fat_g: input.targets.fatG,
          targets_source: input.custom ? 'custom' : 'calculated',
        })
        .eq('id', input.goalId);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}
