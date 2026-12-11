import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChoiceList } from '@/components/ui/ChoiceList';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { useChangeGoal, useProfile, type ProfileBundle } from '@/features/profile/api';
import { TargetsSummary } from '@/features/profile/components';
import { targetsFromBundle } from '@/features/profile/derive';
import { currentWeightKg, weightToInput } from '@/features/profile/forms';
import { ACTIVITY_OPTIONS, EXPERIENCE_OPTIONS, GOAL_OPTIONS } from '@/features/profile/options';
import type { ActivityLevel, ExperienceLevel, GoalType } from '@/features/profile/targets';
import { validateWeights } from '@/features/profile/validation';
import { spacing } from '@/theme';

export default function GoalScreen() {
  const { data } = useProfile();
  if (!data) return null;
  return <GoalForm bundle={data} />;
}

function GoalForm({ bundle }: { bundle: ProfileBundle }) {
  const router = useRouter();
  const change = useChangeGoal();
  const units = bundle.profile.unit_system;
  const savedWeight = currentWeightKg(bundle);
  const [goal, setGoal] = useState<GoalType | null>(bundle.goal?.goal_type ?? null);
  const [activity, setActivity] = useState<ActivityLevel | null>(bundle.goal?.activity_level ?? null);
  const [experience, setExperience] = useState<ExperienceLevel | null>(bundle.goal?.experience_level ?? null);
  const [weight, setWeight] = useState(weightToInput(savedWeight, units));
  const [targetWeight, setTargetWeight] = useState(weightToInput(bundle.goal?.target_weight_kg, units));
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const weights = validateWeights({ units, weight, targetWeight: goal === 'maintain' ? '' : targetWeight }, goal);
  const preview =
    goal && activity && experience && weights.weightKg !== null && !weights.errors.targetWeight
      ? targetsFromBundle(bundle, { goal, activity, experience, weightKg: weights.weightKg, targetWeightKg: weights.targetWeightKg })
      : null;

  const onSave = () => {
    const next: Record<string, string | undefined> = { ...weights.errors };
    if (!goal) next.goal = 'Choose a goal';
    if (!activity) next.activity = 'Choose your activity level';
    if (!experience) next.experience = 'Choose your experience level';
    if (Object.values(next).some(Boolean) || !goal || !activity || !experience || weights.weightKg === null || !preview) {
      setErrors(next);
      return;
    }
    change.mutate(
      {
        goal,
        activity,
        experience,
        weightKg: weights.weightKg,
        targetWeightKg: weights.targetWeightKg,
        targets: preview,
        // Only log a weigh-in when the user actually changed their weight.
        logWeight: savedWeight === null || Math.abs(weights.weightKg - savedWeight) >= 0.05,
      },
      { onSuccess: () => router.back() },
    );
  };

  const weightUnit = units === 'metric' ? 'kg' : 'lb';

  return (
    <Screen>
      <ScreenHeader title="Goal and activity" back />

      <SectionTitle>Main goal</SectionTitle>
      <ChoiceList accessibilityLabel="Main goal" options={GOAL_OPTIONS} value={goal} onChange={(g) => { setGoal(g); setErrors({}); }} error={errors.goal} />

      <SectionTitle>Weight</SectionTitle>
      <TextField label="Current weight" suffix={weightUnit} keyboardType="decimal-pad" value={weight} onChangeText={(t) => { setWeight(t); setErrors({}); }} error={errors.weight} />
      {goal !== 'maintain' ? (
        <TextField
          label="Target weight (optional)"
          suffix={weightUnit}
          keyboardType="decimal-pad"
          value={targetWeight}
          onChangeText={(t) => { setTargetWeight(t); setErrors({}); }}
          error={errors.targetWeight}
        />
      ) : null}

      <SectionTitle>Activity level</SectionTitle>
      <ChoiceList accessibilityLabel="Activity level" options={ACTIVITY_OPTIONS} value={activity} onChange={(a) => { setActivity(a); setErrors({}); }} error={errors.activity} />

      <SectionTitle>Training experience</SectionTitle>
      <ChoiceList accessibilityLabel="Training experience" options={EXPERIENCE_OPTIONS} value={experience} onChange={(e) => { setExperience(e); setErrors({}); }} error={errors.experience} />

      <SectionTitle>New daily targets</SectionTitle>
      {preview ? (
        <Card variant="accent">
          <TargetsSummary targets={preview} />
        </Card>
      ) : (
        <Text variant="footnote" color="textSecondary">
          Fill in every section to see your new targets.
        </Text>
      )}
      <View style={styles.footer}>
        <Text variant="footnote" color="textMuted">
          {bundle.goal?.targets_source === 'custom'
            ? 'Saving recalculates your targets and replaces the custom calories and protein you set.'
            : 'Targets are estimates. Saving replaces your current targets with these.'}
        </Text>
        {Object.values(errors).some(Boolean) ? <Notice message="Check the highlighted answers above." /> : null}
        {change.isError ? <Notice message={friendlyError(change.error)} /> : null}
        <Button label="Save goal" icon="check" onPress={onSave} loading={change.isPending} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.md },
});
