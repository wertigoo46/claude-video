import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { EmptyState } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { useProfile, useUpdateTargets, type ProfileBundle } from '@/features/profile/api';
import { TargetsSummary } from '@/features/profile/components';
import { targetsFromBundle } from '@/features/profile/derive';
import { goalTargets, referenceWeightKg, type SavedTargets } from '@/features/profile/forms';
import { splitMacros } from '@/features/profile/targets';
import { validateCustomTargets } from '@/features/profile/validation';
import { formatInt } from '@/lib/format';
import { spacing } from '@/theme';

export default function TargetsScreen() {
  const { data } = useProfile();
  if (!data) return null;
  if (!data.goal) {
    return (
      <Screen>
        <ScreenHeader title="Daily targets" back />
        <EmptyState icon="sliders" title="No goal yet" message="Set your goal first, then your targets are calculated for you." />
      </Screen>
    );
  }
  return <TargetsForm bundle={data} goalId={data.goal.id} saved={goalTargets(data.goal)} />;
}

function TargetsForm({ bundle, goalId, saved }: { bundle: ProfileBundle; goalId: string; saved: SavedTargets }) {
  const router = useRouter();
  const update = useUpdateTargets();
  const [calories, setCalories] = useState(String(saved.calories));
  const [protein, setProtein] = useState(String(saved.proteinG));
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const calculated = targetsFromBundle(bundle);
  const refWeight = referenceWeightKg(bundle) ?? 70;
  const check = validateCustomTargets(calories, protein);
  const preview: SavedTargets | null =
    check.calories !== null && check.protein !== null
      ? { calories: check.calories, ...splitMacros(check.calories, check.protein, refWeight) }
      : null;

  const onSave = () => {
    if (!preview) {
      setErrors(check.errors);
      return;
    }
    update.mutate({ goalId, targets: preview, custom: true }, { onSuccess: () => router.back() });
  };

  const onUseCalculated = () => {
    if (!calculated) return;
    update.mutate({ goalId, targets: calculated, custom: false }, { onSuccess: () => router.back() });
  };

  return (
    <Screen>
      <ScreenHeader title="Daily targets" back />
      <Text variant="callout" color="textSecondary">
        Set your own calories and protein. Carbs and fat are worked out from what is left: fat gets about a quarter of your calories, carbs the
        rest.
      </Text>
      <View style={styles.fields}>
        <TextField label="Daily calories" suffix="kcal" keyboardType="number-pad" value={calories} onChangeText={(t) => { setCalories(t); setErrors({}); }} error={errors.calories} />
        <TextField label="Daily protein" suffix="g" keyboardType="number-pad" value={protein} onChangeText={(t) => { setProtein(t); setErrors({}); }} error={errors.protein} />
      </View>
      {preview ? (
        <Card variant="accent">
          <TargetsSummary targets={preview} />
        </Card>
      ) : null}
      {calculated ? (
        <Text variant="footnote" color="textMuted">
          Calculated for you: {formatInt(calculated.calories)} kcal and {calculated.proteinG} g protein. These are estimates; adjust them as you
          learn how your body responds.
        </Text>
      ) : null}
      {update.isError ? <Notice message={friendlyError(update.error)} /> : null}
      <View style={styles.actions}>
        <Button label="Save my targets" icon="check" onPress={onSave} loading={update.isPending} />
        {calculated ? (
          <Button label="Use calculated targets" variant="secondary" onPress={onUseCalculated} disabled={update.isPending} />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.lg },
  actions: { gap: spacing.sm },
});
