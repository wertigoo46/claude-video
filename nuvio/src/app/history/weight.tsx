import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { changeIsProgress, formatWeightChange } from '@/features/dashboard/derive';
import { useProfile } from '@/features/profile/api';
import { formatWeight } from '@/features/profile/units';
import { useWeightLog } from '@/features/progress/api';
import { longDate, weightHistory } from '@/features/progress/derive';
import { CardError } from '@/features/workout/components';
import { spacing } from '@/theme';

/** Every weigh-in, newest first, with the change since the previous one. */
export default function WeightHistoryScreen() {
  const router = useRouter();
  const { data: bundle } = useProfile();
  const log = useWeightLog();
  const units = bundle?.profile.unit_system ?? 'metric';
  const goal = bundle?.goal?.goal_type;
  const entries = weightHistory(log.data ?? []);

  return (
    <Screen refreshing={log.isRefetching} onRefresh={() => void log.refetch()}>
      <ScreenHeader
        title="Weigh-ins"
        subtitle={log.data ? `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}` : undefined}
        back
      />
      {log.isError ? (
        <CardError error={log.error} onRetry={log.refetch} />
      ) : log.isPending ? (
        <Card>
          <Skeleton height={18} />
          <Skeleton height={18} width="70%" style={styles.gap} />
          <Skeleton height={18} width="85%" style={styles.gap} />
        </Card>
      ) : entries.length === 0 ? (
        <Card>
          <EmptyState
            icon="scale"
            title="No weigh-ins yet"
            message="Log your weight to start your history."
            action={{ label: 'Log today’s weight', onPress: () => router.push('/log-weight') }}
          />
        </Card>
      ) : (
        <Card padding="sm">
          {entries.map((e) => {
            const progress = e.changeKg !== null ? changeIsProgress(e.changeKg, goal) : null;
            return (
              <ListRow
                key={e.id}
                title={formatWeight(e.kg, units)}
                subtitle={longDate(e.date)}
                trailing={
                  e.changeKg === null ? (
                    <Badge label="First" tone="neutral" />
                  ) : (
                    <Badge label={formatWeightChange(e.changeKg, units)} tone={progress === true ? 'success' : 'neutral'} />
                  )
                }
              />
            );
          })}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: spacing.sm },
});
