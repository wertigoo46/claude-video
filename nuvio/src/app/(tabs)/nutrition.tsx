import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';

import { UpcomingFeature } from '@/components/dev/UpcomingFeature';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { useCopyMeal, useDiaryDay } from '@/features/nutrition/api';
import { DaySummaryCard, EstimateNote } from '@/features/nutrition/components';
import { ScanMealCard } from '@/features/scanner/components';
import {
  dayTitle,
  formatKcal,
  formatServing,
  groupByMeal,
  MEAL_LABELS,
  MEAL_TYPES,
  shiftDay,
  sumMacros,
} from '@/features/nutrition/derive';
import { useProfile } from '@/features/profile/api';
import { goalTargets } from '@/features/profile/forms';
import { CardError } from '@/features/workout/components';
import { todayISO } from '@/lib/dates';
import { spacing } from '@/theme';
import type { FoodDiaryEntryRow, MealType } from '@/types/database';

/** The food diary: one day at a time, by meal, with totals against the daily targets. */
export default function NutritionScreen() {
  const router = useRouter();
  const today = todayISO();
  const [day, setDay] = useState(today);
  const { data: bundle } = useProfile();
  const diary = useDiaryDay(day);
  const yesterday = useDiaryDay(shiftDay(day, -1));
  const copy = useCopyMeal();

  const entries = diary.data ?? [];
  const meals = groupByMeal(entries);
  const prevMeals = groupByMeal(yesterday.data ?? []);
  const goal = bundle?.goal ?? null;

  const add = (meal: MealType) => router.push({ pathname: '/food/add', params: { meal, date: day } });
  const copyYesterday = (meal: MealType) =>
    copy.mutate(
      { fromDate: shiftDay(day, -1), fromMeal: meal, toDate: day, toMeal: meal },
      {
        onError: (e) => {
          const msg = friendlyError(e);
          if (Platform.OS === 'web') globalThis.alert?.(msg);
          else Alert.alert("Couldn't copy", msg);
        },
      },
    );

  return (
    <Screen refreshing={diary.isRefetching} onRefresh={() => void diary.refetch()}>
      <ScreenHeader title="Nutrition" subtitle="Food diary and daily targets" />

      <View style={styles.dayBar}>
        <IconButton icon="chevron-left" label="Previous day" onPress={() => setDay(shiftDay(day, -1))} />
        <View style={styles.dayTitle}>
          <Text variant="headline" accessibilityRole="header" accessibilityLabel={`Diary for ${dayTitle(day, today)}`}>
            {dayTitle(day, today)}
          </Text>
          {day !== today ? (
            <Button label="Back to today" variant="ghost" onPress={() => setDay(today)} />
          ) : null}
        </View>
        <IconButton icon="chevron-right" label="Next day" onPress={() => setDay(shiftDay(day, 1))} disabled={day >= shiftDay(today, 7)} />
      </View>

      {diary.isError ? (
        <CardError error={diary.error} onRetry={diary.refetch} />
      ) : diary.isPending || !goal ? (
        <Card variant="accent">
          <Skeleton height={124} />
        </Card>
      ) : (
        <DaySummaryCard totals={sumMacros(entries)} targets={goalTargets(goal)} />
      )}

      {MEAL_TYPES.map((meal) => {
        const list = meals[meal];
        const subtotal = sumMacros(list);
        const canCopy = list.length === 0 && prevMeals[meal].length > 0;
        return (
          <View key={meal} style={styles.meal}>
            <SectionTitle
              right={
                list.length > 0 ? (
                  <Text variant="subhead" color="textSecondary">
                    {formatKcal(subtotal.calories)}
                  </Text>
                ) : undefined
              }
            >
              {MEAL_LABELS[meal]}
            </SectionTitle>
            <Card padding="sm">
              {diary.isPending ? (
                <Skeleton height={44} />
              ) : (
                list.map((e) => <EntryRow key={e.id} entry={e} onPress={() => router.push(`/food/entry/${e.id}`)} />)
              )}
              <ListRow
                title={`Add to ${MEAL_LABELS[meal].toLowerCase()}`}
                icon="plus"
                onPress={() => add(meal)}
                showChevron={false}
              />
              {canCopy ? (
                <ListRow
                  title={`Copy yesterday's ${MEAL_LABELS[meal].toLowerCase()}`}
                  subtitle={`${prevMeals[meal].length} ${prevMeals[meal].length === 1 ? 'item' : 'items'} · ${formatKcal(sumMacros(prevMeals[meal]).calories)}`}
                  icon="copy"
                  onPress={() => copyYesterday(meal)}
                  showChevron={false}
                />
              ) : null}
            </Card>
          </View>
        );
      })}

      <EstimateNote />

      <ScanMealCard onScan={() => router.push({ pathname: '/food/scan', params: { date: day } })} />

      <UpcomingFeature
        phase={6}
        icon="sparkle"
        title="AI Meal Planner"
        description="Meal plans for fat loss, maintenance or muscle gain, built around your targets and the foods you like."
        items={['Uses your calorie and protein targets', 'Every meal can be logged to the diary in one tap']}
      />
    </Screen>
  );
}

function EntryRow({ entry, onPress }: { entry: FoodDiaryEntryRow; onPress: () => void }) {
  return (
    <ListRow
      title={entry.name}
      subtitle={formatServing(entry.servings, entry.serving_label)}
      trailing={
        <Text variant="subhead" color="textSecondary">
          {formatKcal(entry.calories)}
        </Text>
      }
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  dayBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  dayTitle: { flex: 1, alignItems: 'center' },
  meal: { gap: spacing.sm },
});
