import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Text } from '@/components/ui/Text';
import { useSeries } from '@/features/analytics/api';
import { Loading } from '@/features/analytics/components';
import { periodTitle, periodSummary, recentPeriods } from '@/features/analytics/derive';
import { PremiumGate } from '@/features/subscription/components';
import { CardError } from '@/features/workout/components';
import { toISODate } from '@/lib/dates';

type Kind = 'week' | 'month';
const KIND_OPTIONS: readonly { value: Kind; label: string }[] = [
  { value: 'week', label: 'Weekly' },
  { value: 'month', label: 'Monthly' },
];

/** Premium: the last 12 weeks or months, each opening a report. */
export default function ReportsScreen() {
  return (
    <Screen>
      <ScreenHeader title="Reports" subtitle="Weekly and monthly summaries" back />
      <PremiumGate
        title="Reports"
        description="A summary of each week and month: workouts, personal records, top exercises, eating against your targets and body weight, compared with the period before. Built only from what you log."
      >
        <ReportList />
      </PremiumGate>
    </Screen>
  );
}

function ReportList() {
  const router = useRouter();
  const [kind, setKind] = useState<Kind>('week');
  const today = new Date();
  const periods = recentPeriods(kind, today);
  const series = useSeries(kind, periods[periods.length - 1]!, toISODate(today));
  const byStart = new Map((series.data ?? []).map((r) => [r.period_start, r]));

  return (
    <>
      <SegmentedControl options={KIND_OPTIONS} value={kind} onChange={setKind} accessibilityLabel="Report period" />
      {series.isError ? (
        <CardError error={series.error} onRetry={series.refetch} />
      ) : series.isPending ? (
        <Loading />
      ) : (
        <Card padding="sm">
          {periods.map((start, i) => (
            <ListRow
              key={start}
              icon="calendar"
              title={periodTitle(kind, start)}
              subtitle={periodSummary(byStart.get(start))}
              trailing={i === 0 ? <Badge label={kind === 'week' ? 'This week' : 'This month'} tone="accent" /> : undefined}
              onPress={() => router.push({ pathname: '/analytics/report', params: { kind, start } })}
            />
          ))}
        </Card>
      )}
      <Text variant="footnote" color="textMuted">
        Weeks run Monday to Sunday in your profile’s time zone. Food values are estimates.
      </Text>
    </>
  );
}
