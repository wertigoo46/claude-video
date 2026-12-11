import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { confirmAsync, Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { useProfile } from '@/features/profile/api';
import { useDeleteSession, useExerciseMap, useSession } from '@/features/workout/api';
import { CardError } from '@/features/workout/components';
import {
  bestSet,
  formatMinutes,
  formatSet,
  formatVolume,
  minutesBetween,
  sessionExerciseOrder,
  setsByExercise,
  totalVolume,
} from '@/features/workout/derive';
import { spacing } from '@/theme';

/** Summary of a finished workout. */
export default function WorkoutSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const query = useSession(id);
  const exercises = useExerciseMap();
  const units = useProfile().data?.profile.unit_system ?? 'metric';
  const remove = useDeleteSession();

  if (query.isError) {
    return (
      <Screen>
        <ScreenHeader title="Workout" back />
        <CardError error={query.error} onRetry={query.refetch} />
      </Screen>
    );
  }
  if (query.isPending) {
    return (
      <Screen>
        <ScreenHeader title="Workout" back />
        <Skeleton height={120} rounded={20} />
        <Skeleton height={240} rounded={20} />
      </Screen>
    );
  }
  if (!query.data) {
    return (
      <Screen>
        <ScreenHeader title="Workout" back />
        <EmptyState icon="calendar" title="Workout not found" message="It may have been deleted." action={{ label: 'Back to Workout', onPress: () => router.replace('/workout') }} />
      </Screen>
    );
  }

  const { session, sets } = query.data;
  const grouped = setsByExercise(sets);
  const order = sessionExerciseOrder(session, sets).filter((x) => grouped.has(x));
  const minutes = minutesBetween(session.started_at, session.completed_at ?? new Date());
  const volume = totalVolume(sets);
  const started = new Date(session.started_at);

  const onDelete = async () => {
    const ok = await confirmAsync('Delete this workout?', 'It and all its sets will be removed from your history.', 'Delete');
    if (ok) remove.mutate(session.id, { onSuccess: () => (router.canGoBack() ? router.back() : router.replace('/workout')) });
  };

  return (
    <Screen>
      <ScreenHeader
        title={session.name}
        subtitle={started.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ` · ${started.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`}
        back
      />
      {session.status === 'in_progress' ? (
        <Notice tone="info" message="This workout is still in progress." />
      ) : null}
      <Card variant="accent">
        <View style={styles.stats}>
          <Stat label="Duration" value={formatMinutes(minutes)} />
          <Stat label="Sets" value={String(sets.length)} />
          <Stat label="Volume" value={volume > 0 ? formatVolume(volume, units) : '—'} />
        </View>
      </Card>

      <SectionTitle>Exercises</SectionTitle>
      {order.length === 0 ? (
        <Card>
          <Text variant="callout" color="textSecondary">
            No sets were logged in this workout.
          </Text>
        </Card>
      ) : (
        order.map((exerciseId) => {
          const list = grouped.get(exerciseId) ?? [];
          const best = bestSet(list);
          return (
            <Card key={exerciseId} padding="md">
              <Text variant="headline">{exercises.map.get(exerciseId)?.name ?? 'Exercise'}</Text>
              <View style={styles.sets}>
                {list.map((s, i) => (
                  <View key={s.id} style={styles.setRow}>
                    <Text variant="numeric" color="textMuted" style={styles.setNo}>
                      {i + 1}
                    </Text>
                    <Text variant="callout" style={styles.flex}>
                      {formatSet(Number(s.weight_kg), s.reps, units)}
                    </Text>
                    {best && s.id === best.id && list.length > 1 ? (
                      <Text variant="caption" color="accentLight">
                        Best set
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            </Card>
          );
        })
      )}

      {remove.isError ? <Notice message={friendlyError(remove.error)} /> : null}
      <Button label="Delete workout" icon="trash" variant="destructive" onPress={() => void onDelete()} loading={remove.isPending} />
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
      <Text variant="headline" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, gap: 2, minWidth: 0 },
  sets: { marginTop: spacing.sm, gap: spacing.xs },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  setNo: { width: 20 },
  flex: { flex: 1 },
});
