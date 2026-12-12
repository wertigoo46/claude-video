import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { useQuickAdd } from '@/features/nutrition/api';
import { MealPicker } from '@/features/nutrition/components';
import { dayParam, dayTitle, isMealType, MEAL_LABELS, mealForTime, validateQuickAdd, type QuickDraft, type QuickErrors } from '@/features/nutrition/derive';
import { todayISO } from '@/lib/dates';
import { spacing } from '@/theme';
import type { MealType } from '@/types/database';

/** Log calories (and optionally protein, carbs and fat) without choosing a food. */
export default function QuickAddScreen() {
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const router = useRouter();
  const today = todayISO();
  const date = dayParam(params.date, today);
  const quick = useQuickAdd();
  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : mealForTime(new Date()));
  const [draft, setDraft] = useState<QuickDraft>({ name: '', calories: '', protein: '', carbs: '', fat: '' });
  const [errors, setErrors] = useState<QuickErrors>({});
  const set = (k: keyof QuickDraft) => (t: string) => {
    setDraft((d) => ({ ...d, [k]: t }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const onSave = () => {
    const { values, errors: next } = validateQuickAdd(draft);
    setErrors(next);
    if (!values) return;
    quick.mutate({ ...values, meal, dateISO: date }, { onSuccess: () => router.dismissTo('/nutrition') });
  };

  return (
    <Screen
      footer={
        <>
          {quick.isError ? <Notice message={friendlyError(quick.error)} /> : null}
          <Button label={`Add to ${MEAL_LABELS[meal].toLowerCase()}`} icon="plus" onPress={onSave} loading={quick.isPending} />
        </>
      }
    >
      <ScreenHeader title="Quick add" subtitle={dayTitle(date, today)} back />
      <Text variant="callout" color="textSecondary">
        For food that is not in the library, when you already know the calories, for example from a menu or a label.
      </Text>
      <TextField label="Name (optional)" placeholder="e.g. Office party snacks" value={draft.name} onChangeText={set('name')} error={errors.name} maxLength={120} />
      <TextField label="Calories" value={draft.calories} onChangeText={set('calories')} keyboardType="decimal-pad" suffix="kcal" error={errors.calories} />
      <SectionTitle>Macros (optional)</SectionTitle>
      <View style={styles.row}>
        <View style={styles.flex}>
          <TextField label="Protein" value={draft.protein} onChangeText={set('protein')} keyboardType="decimal-pad" suffix="g" error={errors.protein} />
        </View>
        <View style={styles.flex}>
          <TextField label="Carbs" value={draft.carbs} onChangeText={set('carbs')} keyboardType="decimal-pad" suffix="g" error={errors.carbs} />
        </View>
        <View style={styles.flex}>
          <TextField label="Fat" value={draft.fat} onChangeText={set('fat')} keyboardType="decimal-pad" suffix="g" error={errors.fat} />
        </View>
      </View>
      <SectionTitle>Meal</SectionTitle>
      <MealPicker value={meal} onChange={setMeal} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
});
