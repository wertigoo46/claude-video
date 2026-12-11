import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { confirmAsync, Notice } from '@/components/ui/Feedback';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { useCopyPlan, useDeletePlan, useExerciseMap, usePlan } from '@/features/workout/api';
import { CardError, useStartWorkout } from '@/features/workout/components';
import { EQUIPMENT_LABELS, formatPlanItem, MUSCLE_LABELS, planSummary, SPLIT_LABELS } from '@/features/workout/derive';
import { spacing } from '@/theme';

export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const plan = usePlan(id);
  const exercises = useExerciseMap();
  const start = useStartWorkout();
  const copy = useCopyPlan();
  const remove = useDeletePlan();

  if (plan.isError) {
    return (
      <Screen>
        <ScreenHeader title="Plan" back />
        <CardError error={plan.error} onRetry={plan.refetch} />
      </Screen>
    );
  }
  if (plan.isPending) {
    return (
      <Screen>
        <ScreenHeader title="Plan" back />
        <Skeleton height={120} rounded={20} />
        <Skeleton height={240} rounded={20} />
      </Screen>
    );
  }
  if (!plan.data) {
    return (
      <Screen>
        <ScreenHeader title="Plan" back />
        <EmptyState icon="dumbbell" title="Plan not found" message="It may have been deleted." action={{ label: 'Back to Workout', onPress: () => router.replace('/workout') }} />
      </Screen>
    );
  }

  const p = plan.data;
  const isTemplate = p.user_id === null;
  const error = start.error ?? copy.error ?? remove.error;

  const onCopy = () =>
    copy.mutate(p.id, {
      onSuccess: (newId) => router.replace({ pathname: '/training/plan/[id]', params: { id: newId } }),
    });

  const onDelete = async () => {
    const ok = await confirmAsync('Delete this plan?', `“${p.name}” will be removed. Workouts you already did with it stay in your history.`, 'Delete');
    if (ok) remove.mutate(p.id, { onSuccess: () => router.back() });
  };

  return (
    <Screen
      footer={
        <>
          {error ? <Notice message={friendlyError(error)} /> : null}
          <Button label="Start workout" icon="play" onPress={() => void start.run(p.id)} loading={start.isPending} />
        </>
      }
    >
      <ScreenHeader title={p.name} back />
      <View style={styles.badges}>
        <Badge label={isTemplate ? 'Template' : 'My plan'} tone={isTemplate ? 'neutral' : 'accent'} />
        <Badge label={SPLIT_LABELS[p.split_type]} />
      </View>
      {p.description ? (
        <Text variant="callout" color="textSecondary">
          {p.description}
        </Text>
      ) : null}
      <Text variant="subhead" color="textSecondary">
        {planSummary(p.items)}
      </Text>

      <SectionTitle>Exercises</SectionTitle>
      <Card padding="sm">
        {p.items.map((item, i) => {
          const ex = exercises.map.get(item.exercise_id);
          return (
            <ListRow
              key={item.id}
              leading={
                <View style={styles.number}>
                  <Text variant="numeric" color="accentLight">
                    {i + 1}
                  </Text>
                </View>
              }
              title={ex?.name ?? 'Exercise'}
              subtitle={`${formatPlanItem(item)}${ex ? `\n${MUSCLE_LABELS[ex.primary_muscle]} · ${EQUIPMENT_LABELS[ex.equipment]}` : ''}`}
              onPress={() => router.push({ pathname: '/training/exercise/[id]', params: { id: item.exercise_id } })}
            />
          );
        })}
      </Card>

      <View style={styles.actions}>
        {isTemplate ? (
          <Button label="Copy to my plans" icon="copy" variant="secondary" onPress={onCopy} loading={copy.isPending} />
        ) : (
          <>
            <Button
              label="Edit plan"
              icon="edit"
              variant="secondary"
              onPress={() => router.push({ pathname: '/training/edit-plan', params: { id: p.id } })}
            />
            <Button label="Duplicate" icon="copy" variant="secondary" onPress={onCopy} loading={copy.isPending} />
            <Button label="Delete plan" icon="trash" variant="destructive" onPress={() => void onDelete()} loading={remove.isPending} />
          </>
        )}
        {isTemplate ? (
          <Text variant="footnote" color="textMuted">
            Templates can’t be changed. Copy this one to adjust the exercises, sets and rest times.
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  number: { width: 28, alignItems: 'center' },
  actions: { gap: spacing.md },
});
