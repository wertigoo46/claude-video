import { useRouter } from 'expo-router';

import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { useProfile } from '@/features/profile/api';
import { useHistory } from '@/features/workout/api';
import { CardError } from '@/features/workout/components';
import { formatMinutes, formatVolume, minutesBetween } from '@/features/workout/derive';

const LIMIT = 100;

/** All finished workouts, newest first. */
export default function HistoryScreen() {
  const router = useRouter();
  const history = useHistory(LIMIT);
  const units = useProfile().data?.profile.unit_system ?? 'metric';

  return (
    <Screen refreshing={history.isRefetching} onRefresh={() => void history.refetch()}>
      <ScreenHeader title="Workout history" back />
      {history.isError ? (
        <CardError error={history.error} onRetry={history.refetch} />
      ) : history.isPending ? (
        <Skeleton height={300} rounded={20} />
      ) : history.data.length === 0 ? (
        <EmptyState icon="calendar" title="No workouts yet" message="Finished workouts appear here." />
      ) : (
        <Card padding="sm">
          {history.data.map((s) => (
            <ListRow
              key={s.id}
              icon="dumbbell"
              title={s.name}
              subtitle={`${new Date(s.started_at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}\n${formatMinutes(
                minutesBetween(s.started_at, s.completed_at ?? s.started_at),
              )} · ${s.exerciseCount} exercises · ${s.setCount} sets${s.volumeKg > 0 ? ` · ${formatVolume(s.volumeKg, units)}` : ''}`}
              onPress={() => router.push({ pathname: '/training/history/[id]', params: { id: s.id } })}
            />
          ))}
        </Card>
      )}
    </Screen>
  );
}
