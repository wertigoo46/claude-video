import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { confirmAsync, Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { useDeleteEntry, useEntry, useUpdateEntry } from '@/features/nutrition/api';
import { MealPicker } from '@/features/nutrition/components';
import {
  dayTitle,
  formatKcal,
  formatMacros,
  formatNumber,
  rescaleEntry,
  resolveServings,
} from '@/features/nutrition/derive';
import { CardError } from '@/features/workout/components';
import { todayISO } from '@/lib/dates';
import { spacing } from '@/theme';
import type { FoodDiaryEntryRow, MealType } from '@/types/database';

/** Change the servings or meal of a logged food, or delete it. */
export default function EntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const entry = useEntry(id);

  if (entry.isError) {
    return (
      <Screen>
        <ScreenHeader title="Logged food" back />
        <CardError error={entry.error} onRetry={entry.refetch} />
      </Screen>
    );
  }
  if (entry.isPending) {
    return (
      <Screen>
        <ScreenHeader title="Logged food" back />
        <Card>
          <Skeleton height={24} width="60%" />
          <Skeleton height={60} style={styles.gap} />
        </Card>
      </Screen>
    );
  }
  if (!entry.data) {
    return (
      <Screen>
        <ScreenHeader title="Logged food" back />
        <Card>
          <EmptyState icon="nutrition" title="Already removed" message="This item is no longer in your diary." action={{ label: 'Go back', onPress: () => router.back() }} />
        </Card>
      </Screen>
    );
  }
  return <EntryForm key={entry.data.id} entry={entry.data} />;
}

function EntryForm({ entry: e }: { entry: FoodDiaryEntryRow }) {
  const router = useRouter();
  const update = useUpdateEntry();
  const remove = useDeleteEntry();
  const [servings, setServings] = useState(formatNumber(e.servings));
  const [meal, setMeal] = useState<MealType>(e.meal_type);

  const resolved = resolveServings('servings', servings, { serving_grams: null });
  const preview = resolved.servings !== null ? rescaleEntry(e, resolved.servings) : null;
  const changed = resolved.servings !== e.servings || meal !== e.meal_type;

  const onSave = () => {
    if (resolved.servings === null) return;
    update.mutate({ entry: e, servings: resolved.servings, meal, dateISO: e.logged_on }, { onSuccess: () => router.back() });
  };
  const onDelete = async () => {
    if (await confirmAsync('Remove from diary?', `${e.name} will be removed from ${dayTitle(e.logged_on, todayISO()).toLowerCase()}.`, 'Remove')) {
      // mutateAsync: the refetch shows the entry as gone and unmounts this form.
      try {
        await remove.mutateAsync(e.id);
      } catch {
        return; // shown through remove.error
      }
      router.back();
    }
  };

  const error = update.error ?? remove.error;
  return (
    <Screen
      footer={
        <>
          {error ? <Notice message={friendlyError(error)} /> : null}
          <Button label="Save changes" icon="check" onPress={onSave} loading={update.isPending} disabled={!changed || resolved.servings === null} />
        </>
      }
    >
      <ScreenHeader title={e.name} subtitle={dayTitle(e.logged_on, todayISO())} back />
      <Card variant="accent">
        <Text variant="metric">{formatKcal(preview?.calories ?? 0)}</Text>
        <Text variant="callout" color="textSecondary">
          {preview ? formatMacros(preview) : 'Enter how many servings.'}
        </Text>
      </Card>

      <SectionTitle>Amount</SectionTitle>
      <TextField
        label="Servings"
        value={servings}
        onChangeText={setServings}
        keyboardType="decimal-pad"
        suffix={e.serving_label ? `× ${e.serving_label}` : undefined}
        error={resolved.error}
        helper="Values change in proportion to what was logged."
        selectTextOnFocus
      />

      <SectionTitle>Meal</SectionTitle>
      <MealPicker value={meal} onChange={setMeal} />

      <View style={styles.gap}>
        <Button label="Remove from diary" icon="trash" variant="destructive" onPress={() => void onDelete()} loading={remove.isPending} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: spacing.md },
});
