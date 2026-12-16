import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { confirmAsync, Notice } from '@/components/ui/Feedback';
import { IconButton } from '@/components/ui/IconButton';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { EXPERIENCE_OPTIONS, GOAL_OPTIONS, labelFor } from '@/features/profile/options';
import { nextDayIndex, useDeleteProgram, useProgram, type ProgramWithDays } from '@/features/program/api';
import { EQUIPMENT_CHOICES, suggestedWeek } from '@/features/program/generate';
import { usePlan } from '@/features/subscription/api';
import { useExerciseMap } from '@/features/workout/api';
import { CardError, PlanCard, useStartWorkout } from '@/features/workout/components';
import { longDate } from '@/features/progress/derive';
import { toISODate } from '@/lib/dates';
import { spacing } from '@/theme';

/** One programme: its week, the next day to train, and its days as workout plans. */
export default function ProgramScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const query = useProgram(id);

  if (query.isError) {
    return (
      <Screen>
        <ScreenHeader title="Programme" back />
        <CardError error={query.error} onRetry={query.refetch} />
      </Screen>
    );
  }
  if (query.isPending) {
    return (
      <Screen>
        <ScreenHeader title="Programme" back />
        <Skeleton height={120} rounded={20} />
        <Skeleton height={200} rounded={20} />
      </Screen>
    );
  }
  if (!query.data) {
    return (
      <Screen>
        <ScreenHeader title="Programme" back />
        <Card>
          <EmptyState
            icon="dumbbell"
            title="Programme not found"
            message="It may have been deleted."
            action={{ label: 'All programmes', onPress: () => router.replace('/programs') }}
          />
        </Card>
      </Screen>
    );
  }
  return <ProgramView program={query.data} refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />;
}

function ProgramView({ program, refreshing, onRefresh }: { program: ProgramWithDays; refreshing: boolean; onRefresh: () => void }) {
  const router = useRouter();
  const subscription = usePlan();
  const exercises = useExerciseMap();
  const start = useStartWorkout();
  const remove = useDeleteProgram();
  const next = program.days[nextDayIndex(program)];
  const week = suggestedWeek(program.days.length);
  const kit = EQUIPMENT_CHOICES.find((e) => e.value === program.equipment)?.title ?? program.equipment;
  const readOnly = subscription.state != null && subscription.state.kind !== 'premium';

  const onDelete = async () => {
    const ok = await confirmAsync(
      'Delete this programme?',
      `"${program.name}" and its ${program.days.length} workout plans will be removed. Workouts you already did stay in your history.`,
      'Delete',
    );
    if (ok) remove.mutate(program.id, { onSuccess: () => router.back() });
  };

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={onRefresh}
      footer={
        next ? (
          <>
            {start.error ? <Notice message={friendlyError(start.error)} /> : null}
            <Button label={`Start ${next.name}`} icon="play" onPress={() => void start.run(next.id)} loading={start.isPending} />
          </>
        ) : undefined
      }
    >
      <ScreenHeader
        title={program.name}
        subtitle={`Built ${longDate(toISODate(new Date(program.created_at)))}`}
        back
        right={<IconButton icon="trash" label="Delete programme" tone="danger" onPress={() => void onDelete()} disabled={remove.isPending} />}
      />
      {remove.isError ? <Notice message={friendlyError(remove.error)} /> : null}
      {readOnly ? (
        <Notice tone="info" message="This programme stays yours: train and edit its days as usual. Building a new programme needs Premium." />
      ) : null}

      <View style={styles.badges}>
        <Badge label={labelFor(GOAL_OPTIONS, program.goal_type)} tone="accent" />
        <Badge label={labelFor(EXPERIENCE_OPTIONS, program.experience_level)} />
        <Badge label={`${program.days.length} days a week`} />
        <Badge label={`${program.session_minutes} min`} />
        <Badge label={kit} />
      </View>

      {next ? (
        <Card variant="accent">
          <Text variant="overline" color="accentLight">
            Next workout
          </Text>
          <Text variant="title3" style={styles.gapXs}>
            {next.name}
          </Text>
          <Text variant="callout" color="textSecondary" style={styles.gapXs}>
            {program.last?.completed_at
              ? `Last workout of this programme: ${longDate(toISODate(new Date(program.last.completed_at)))}.`
              : 'Start with day 1. NUVIO moves to the next day after each finished workout.'}
          </Text>
        </Card>
      ) : null}

      <SectionTitle>The week</SectionTitle>
      {week.length === program.days.length ? (
        <Text variant="callout" color="textSecondary">
          {`Suggested: ${program.days.map((d, i) => `${week[i]} ${d.name}`).join(' · ')}. If you miss a day, just do the next one.`}
        </Text>
      ) : null}
      {program.days.map((d, i) => (
        <View key={d.id} style={styles.day}>
          <Text variant="caption" color="textMuted">
            {`DAY ${i + 1}${next?.id === d.id ? ' · NEXT' : ''}`}
          </Text>
          <PlanCard plan={d} exercises={exercises.map} onPress={() => router.push({ pathname: '/training/plan/[id]', params: { id: d.id } })} />
        </View>
      ))}
      <Text variant="footnote" color="textMuted">
        Each day is a workout plan: open it to see progression suggestions, edit exercises or start it. General guidance, not medical
        advice.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  gapXs: { marginTop: spacing.xs },
  day: { gap: spacing.xs },
});
