import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { confirmAsync } from '@/components/ui/Feedback';
import { ErrorState } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { spacing } from '@/theme';
import type { ExerciseRow } from '@/types/database';

import { useActiveSession, useStartSession, WorkoutInProgressError, type PlanWithItems } from './api';
import { planSummary, SPLIT_LABELS } from './derive';

/** A plan in a list: name, split, size and the first few exercises. */
export function PlanCard({ plan, exercises, onPress }: { plan: PlanWithItems; exercises: Map<string, ExerciseRow>; onPress: () => void }) {
  const names = plan.items.map((i) => exercises.get(i.exercise_id)?.name).filter(Boolean) as string[];
  const preview = names.slice(0, 3).join(', ') + (names.length > 3 ? ` +${names.length - 3} more` : '');
  return (
    <Card onPress={onPress} accessibilityLabel={`${plan.name}, ${planSummary(plan.items)}`}>
      <View style={styles.planHead}>
        <Text variant="headline" numberOfLines={1} style={styles.flex}>
          {plan.name}
        </Text>
        <Badge label={SPLIT_LABELS[plan.split_type]} tone={plan.user_id ? 'accent' : 'neutral'} />
      </View>
      <Text variant="footnote" color="textSecondary" style={styles.gap}>
        {planSummary(plan.items)}
      </Text>
      {preview ? (
        <Text variant="footnote" color="textMuted" numberOfLines={1} style={styles.gap}>
          {preview}
        </Text>
      ) : null}
    </Card>
  );
}

/** Error inside a card, with a retry button. */
export function CardError({ error, onRetry }: { error: unknown; onRetry: () => unknown }) {
  return (
    <Card>
      <ErrorState title="Couldn't load this" message={friendlyError(error)} onRetry={() => void onRetry()} />
    </Card>
  );
}

/**
 * Starts a workout and opens it. If one is already in progress the user is offered that one
 * instead, because only one workout can run at a time.
 */
export function useStartWorkout() {
  const router = useRouter();
  const active = useActiveSession();
  const start = useStartSession();

  const run = async (planId: string | null) => {
    const current = active.data;
    if (current) {
      const open = await confirmAsync(
        'Workout in progress',
        `Finish or discard “${current.name}” before starting another one.`,
        'Open it',
        { destructive: false },
      );
      if (open) router.push({ pathname: '/training/session/[id]', params: { id: current.id } });
      return;
    }
    start.mutate(
      { planId },
      {
        onSuccess: (id) => router.push({ pathname: '/training/session/[id]', params: { id } }),
        onError: (e) => {
          if (e instanceof WorkoutInProgressError) void active.refetch();
        },
      },
    );
  };

  return { run, isPending: start.isPending, error: start.error, reset: start.reset };
}

const styles = StyleSheet.create({
  planHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  gap: { marginTop: spacing.xs },
});
