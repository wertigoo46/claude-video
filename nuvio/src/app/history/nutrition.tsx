import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { EstimateNote } from '@/features/nutrition/components';
import { useProfile } from '@/features/profile/api';
import { goalTargets } from '@/features/profile/forms';
import { useNutritionDays } from '@/features/progress/api';
import { longDate } from '@/features/progress/derive';
import { CardError } from '@/features/workout/components';
import { formatInt } from '@/lib/format';
import { spacing } from '@/theme';

const PAGE = 60;

/** Daily totals for every day with food logged, newest first. */
export default function NutritionHistoryScreen() {
  const [limit, setLimit] = useState(PAGE);
  const days = useNutritionDays(limit);
  const { data: bundle } = useProfile();
  const target = bundle?.goal ? goalTargets(bundle.goal).calories : null;
  const rows = days.data ?? [];
  const more = rows.length >= limit;

  return (
    <Screen refreshing={days.isRefetching} onRefresh={() => void days.refetch()}>
      <ScreenHeader title="Nutrition history" subtitle="Daily totals of every logged day" back />
      {days.isError ? (
        <CardError error={days.error} onRetry={days.refetch} />
      ) : days.isPending ? (
        <Card>
          <Skeleton height={18} />
          <Skeleton height={18} width="70%" style={styles.gap} />
          <Skeleton height={18} width="85%" style={styles.gap} />
        </Card>
      ) : rows.length === 0 ? (
        <Card>
          <EmptyState icon="nutrition" title="Nothing logged yet" message="Days you log food in the Nutrition tab appear here with their totals." />
        </Card>
      ) : (
        <>
          {target ? (
            <Text variant="footnote" color="textSecondary">
              Your current target is {formatInt(target)} kcal a day.
            </Text>
          ) : null}
          <Card padding="sm">
            {rows.map((d) => (
              <ListRow
                key={d.logged_on}
                title={longDate(d.logged_on)}
                subtitle={`P ${Math.round(Number(d.protein_g))} g · C ${Math.round(Number(d.carbs_g))} g · F ${Math.round(Number(d.fat_g))} g · ${d.entry_count} ${d.entry_count === 1 ? 'item' : 'items'}`}
                trailing={`${formatInt(Number(d.calories))} kcal`}
              />
            ))}
          </Card>
          {more ? (
            <Button label="Show older days" variant="secondary" loading={days.isFetching} onPress={() => setLimit((n) => n + PAGE)} />
          ) : null}
        </>
      )}
      <EstimateNote />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: spacing.sm },
});
