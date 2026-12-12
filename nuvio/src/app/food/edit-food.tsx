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
import { useAuth } from '@/features/auth/AuthProvider';
import { friendlyError } from '@/features/auth/errors';
import { useCreateFood, useDeleteFood, useFood, useUpdateFood } from '@/features/nutrition/api';
import {
  caloriesLookOff,
  emptyFoodDraft,
  foodToDraft,
  formatKcal,
  macroCalories,
  validateFoodDraft,
  type FoodDraft,
  type FoodErrors,
} from '@/features/nutrition/derive';
import { CardError } from '@/features/workout/components';
import { spacing } from '@/theme';

/**
 * Create a food of your own (?meal and ?date: then go straight on to log it), or edit / delete
 * one (?id). Entries already in the diary keep the values they were logged with.
 */
export default function EditFoodScreen() {
  const params = useLocalSearchParams<{ id?: string; meal?: string; date?: string; name?: string }>();
  const editing = typeof params.id === 'string' && params.id.length > 0;
  const router = useRouter();
  const userId = useAuth().session?.user.id;
  const food = useFood(editing ? params.id : undefined);

  if (editing && (food.isPending || food.isError || !food.data || food.data.owner_id !== userId)) {
    return (
      <Screen>
        <ScreenHeader title="Edit food" back />
        {food.isError ? (
          <CardError error={food.error} onRetry={food.refetch} />
        ) : food.isPending ? (
          <Card>
            <Skeleton height={120} />
          </Card>
        ) : (
          <Card>
            <EmptyState icon="lock" title="Can't edit this food" message="Only foods you created can be edited." action={{ label: 'Go back', onPress: () => router.back() }} />
          </Card>
        )}
      </Screen>
    );
  }
  const initial = food.data
    ? foodToDraft(food.data)
    : { ...emptyFoodDraft, name: typeof params.name === 'string' ? params.name.slice(0, 120) : '' };
  return <FoodForm key={food.data?.id ?? 'new'} foodId={editing ? params.id! : null} initial={initial} meal={params.meal} date={params.date} />;
}

function FoodForm({ foodId, initial, meal, date }: { foodId: string | null; initial: FoodDraft; meal?: string; date?: string }) {
  const editing = foodId !== null;
  const router = useRouter();
  const create = useCreateFood();
  const update = useUpdateFood();
  const remove = useDeleteFood();
  const [draft, setDraft] = useState<FoodDraft>(initial);
  const [errors, setErrors] = useState<FoodErrors>({});
  const set = (k: keyof FoodDraft) => (t: string) => {
    setDraft((d) => ({ ...d, [k]: t }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const check = validateFoodDraft(draft);
  const looksOff = check.values ? caloriesLookOff(check.values) : false;

  const onSave = () => {
    setErrors(check.errors);
    const values = check.values;
    if (!values) return;
    if (editing) {
      update.mutate({ id: foodId, values }, { onSuccess: () => router.back() });
    } else {
      create.mutate(values, {
        onSuccess: (row) =>
          router.replace({ pathname: '/food/log/[id]', params: { id: row.id, meal: meal ?? '', date: date ?? '' } }),
      });
    }
  };
  const onDelete = async () => {
    if (await confirmAsync('Delete this food?', 'It will no longer appear in search. Anything you already logged stays in your diary.', 'Delete')) {
      if (!foodId) return;
      // mutateAsync, not mutate: the refetch shows this food as gone and unmounts the form,
      // and callbacks passed to mutate() would then be skipped.
      try {
        await remove.mutateAsync(foodId);
      } catch {
        return; // shown through remove.error
      }
      // Only reachable from the food's own screen, which would now be empty: go back past it.
      router.dismiss(2);
    }
  };

  const error = create.error ?? update.error ?? remove.error;
  return (
    <Screen
      footer={
        <>
          {error ? <Notice message={friendlyError(error)} /> : null}
          <Button label={editing ? 'Save food' : 'Save and log'} icon="check" onPress={onSave} loading={create.isPending || update.isPending} />
        </>
      }
    >
      <ScreenHeader title={editing ? 'Edit food' : 'New food'} back />
      <Text variant="callout" color="textSecondary">
        Your foods are private to you. Copy the values from the label, or your best estimate for a home recipe.
      </Text>
      <TextField label="Name" placeholder="e.g. Mum's chicken curry" value={draft.name} onChangeText={set('name')} error={errors.name} maxLength={120} autoCapitalize="sentences" />
      <TextField label="Brand (optional)" value={draft.brand} onChangeText={set('brand')} error={errors.brand} maxLength={80} />

      <SectionTitle>Serving</SectionTitle>
      <View style={styles.row}>
        <View style={styles.wide}>
          <TextField label="Serving name" placeholder="1 bowl" value={draft.servingLabel} onChangeText={set('servingLabel')} error={errors.servingLabel} maxLength={40} />
        </View>
        <View style={styles.flex}>
          <TextField label="Weight (optional)" value={draft.servingGrams} onChangeText={set('servingGrams')} keyboardType="decimal-pad" suffix="g" error={errors.servingGrams} />
        </View>
      </View>

      <SectionTitle>Per serving</SectionTitle>
      <TextField label="Calories" value={draft.calories} onChangeText={set('calories')} keyboardType="decimal-pad" suffix="kcal" error={errors.calories} />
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
      {looksOff && check.values ? (
        <Notice
          tone="info"
          title="Check the numbers"
          message={`Protein, carbs and fat add up to about ${formatKcal(macroCalories(check.values))}, but calories say ${formatKcal(check.values.calories)}. You can still save if the label says so.`}
        />
      ) : null}

      {editing ? (
        <View style={styles.gap}>
          <Button label="Delete food" icon="trash" variant="destructive" onPress={() => void onDelete()} loading={remove.isPending} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  wide: { flex: 1.6 },
  gap: { marginTop: spacing.md },
});
