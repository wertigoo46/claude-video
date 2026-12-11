import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChipGroup } from '@/components/ui/ChoiceList';
import { Notice } from '@/components/ui/Feedback';
import { IconButton } from '@/components/ui/IconButton';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { useExerciseMap, usePlan, useSavePlan, type PlanWithItems } from '@/features/workout/api';
import { CardError } from '@/features/workout/components';
import {
  moveItem,
  newDraftItem,
  SPLIT_OPTIONS,
  validatePlanDraft,
  type DraftItem,
  type PlanDraft,
  type PlanErrors,
} from '@/features/workout/derive';
import { pickExercises } from '@/features/workout/picker';
import { colors, spacing } from '@/theme';
import type { ExerciseRow } from '@/types/database';

/** Create a plan (no id) or edit one of the user's plans (?id=...). */
export default function EditPlanScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const plan = usePlan(id);

  if (!id) return <PlanForm initial={null} />;
  if (plan.isError) {
    return (
      <Screen>
        <ScreenHeader title="Edit plan" back />
        <CardError error={plan.error} onRetry={plan.refetch} />
      </Screen>
    );
  }
  if (plan.isPending) {
    return (
      <Screen>
        <ScreenHeader title="Edit plan" back />
        <Skeleton height={52} rounded={16} />
        <Skeleton height={200} rounded={20} />
      </Screen>
    );
  }
  if (!plan.data || plan.data.user_id === null) {
    return (
      <Screen>
        <ScreenHeader title="Edit plan" back />
        <Notice message="This plan can’t be edited. Only your own plans can be changed; copy a template first." />
      </Screen>
    );
  }
  return <PlanForm initial={plan.data} />;
}

function PlanForm({ initial }: { initial: PlanWithItems | null }) {
  const router = useRouter();
  const save = useSavePlan();
  const exercises = useExerciseMap();
  const [draft, setDraft] = useState<PlanDraft>(() => ({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    split: initial?.split_type ?? 'custom',
    items: initial?.items.map((i) => newDraftItem(i.exercise_id, i)) ?? [],
  }));
  const [errors, setErrors] = useState<PlanErrors>({ rows: {} });
  const [submitted, setSubmitted] = useState(false);

  const update = (next: PlanDraft) => {
    setDraft(next);
    // After a failed save, re-check as the user types so errors disappear when fixed.
    if (submitted) setErrors(validatePlanDraft(next).errors);
  };
  const updateItem = (key: string, patch: Partial<DraftItem>) =>
    update({ ...draft, items: draft.items.map((i) => (i.key === key ? { ...i, ...patch } : i)) });

  const addExercises = async () => {
    const ids = await pickExercises();
    if (ids.length === 0) return;
    setDraft((d) => {
      const next = { ...d, items: [...d.items, ...ids.map((exId) => newDraftItem(exId))] };
      if (submitted) setErrors(validatePlanDraft(next).errors);
      return next;
    });
  };

  const onSave = () => {
    setSubmitted(true);
    const result = validatePlanDraft(draft);
    setErrors(result.errors);
    if (!result.items) return;
    save.mutate(
      { planId: initial?.id ?? null, name: draft.name, description: draft.description, split: draft.split, items: result.items },
      {
        onSuccess: (planId) => {
          if (initial) router.back();
          else router.replace({ pathname: '/training/plan/[id]', params: { id: planId } });
        },
      },
    );
  };

  const hasErrors = !!errors.name || !!errors.description || !!errors.items || Object.keys(errors.rows).length > 0;

  return (
    <Screen
      footer={
        <>
          {save.isError ? <Notice message={friendlyError(save.error)} /> : null}
          {hasErrors ? <Notice message="Check the highlighted fields." /> : null}
          <Button label={initial ? 'Save changes' : 'Create plan'} icon="check" onPress={onSave} loading={save.isPending} />
        </>
      }
    >
      <ScreenHeader title={initial ? 'Edit plan' : 'New plan'} back />
      <TextField
        label="Name"
        placeholder="e.g. Upper body A"
        value={draft.name}
        onChangeText={(name) => update({ ...draft, name })}
        error={errors.name}
        maxLength={80}
        autoCapitalize="sentences"
      />
      <TextField
        label="Notes (optional)"
        placeholder="What this plan is for"
        value={draft.description}
        onChangeText={(description) => update({ ...draft, description })}
        error={errors.description}
        maxLength={500}
        multiline
      />
      <View style={styles.field}>
        <Text variant="subhead" color="textSecondary">
          Type
        </Text>
        <ChipGroup options={SPLIT_OPTIONS} value={draft.split} onChange={(split) => update({ ...draft, split })} accessibilityLabel="Plan type" />
      </View>

      <SectionTitle>{`Exercises (${draft.items.length})`}</SectionTitle>
      {errors.items ? <Notice message={errors.items} /> : null}
      {draft.items.map((item, index) => (
        <ItemCard
          key={item.key}
          item={item}
          index={index}
          count={draft.items.length}
          exercise={exercises.map.get(item.exerciseId)}
          error={errors.rows[item.key]}
          onChange={(patch) => updateItem(item.key, patch)}
          onMove={(delta) => update({ ...draft, items: moveItem(draft.items, index, delta) })}
          onRemove={() => update({ ...draft, items: draft.items.filter((i) => i.key !== item.key) })}
        />
      ))}
      <Button label="Add exercises" icon="plus" variant="secondary" onPress={() => void addExercises()} />
    </Screen>
  );
}

type ItemCardProps = {
  item: DraftItem;
  index: number;
  count: number;
  exercise: ExerciseRow | undefined;
  error?: string;
  onChange: (patch: Partial<DraftItem>) => void;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
};

function ItemCard({ item, index, count, exercise, error, onChange, onMove, onRemove }: ItemCardProps) {
  const name = exercise?.name ?? 'Exercise';
  return (
    <Card padding="md" style={error ? styles.cardError : undefined}>
      <View style={styles.itemHead}>
        <Text variant="numeric" color="accentLight">
          {index + 1}
        </Text>
        <Text variant="headline" numberOfLines={2} style={styles.flex}>
          {name}
        </Text>
        <IconButton icon="arrow-up" label={`Move ${name} up`} disabled={index === 0} onPress={() => onMove(-1)} />
        <IconButton icon="arrow-down" label={`Move ${name} down`} disabled={index === count - 1} onPress={() => onMove(1)} />
        <IconButton icon="trash" label={`Remove ${name}`} onPress={onRemove} />
      </View>
      <View style={styles.numbers}>
        <NumberBox label="Sets" value={item.sets} onChange={(sets) => onChange({ sets })} />
        <NumberBox label="Reps from" value={item.repMin} onChange={(repMin) => onChange({ repMin })} />
        <NumberBox label="Reps to" value={item.repMax} onChange={(repMax) => onChange({ repMax })} />
        <NumberBox label="Rest (s)" value={item.rest} onChange={(rest) => onChange({ rest })} />
      </View>
      {error ? (
        <Text variant="footnote" color="danger" style={styles.errorText}>
          {error}
        </Text>
      ) : null}
    </Card>
  );
}

function NumberBox({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <View style={styles.numberBox}>
      <TextField label={label} value={value} onChangeText={onChange} keyboardType="number-pad" maxLength={3} selectTextOnFocus style={styles.numberInput} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  flex: { flex: 1 },
  itemHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  numbers: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  numberBox: { flex: 1, minWidth: 0 },
  numberInput: { textAlign: 'center' },
  errorText: { marginTop: spacing.sm },
  cardError: { borderColor: colors.danger },
});
