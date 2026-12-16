import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BarChart } from '@/components/charts/BarChart';
import { LineChart } from '@/components/charts/LineChart';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { changeIsProgress, formatWeightChange, shortDate, weightTrend } from '@/features/dashboard/derive';
import { useProfile } from '@/features/profile/api';
import { goalTargets } from '@/features/profile/forms';
import { formatWeight, type UnitSystem } from '@/features/profile/units';
import { useNutritionDays, useTrainingSince, useWeightLog } from '@/features/progress/api';
import { usePlan } from '@/features/subscription/api';
import { calorieBars, nutritionSummary, OVERVIEW_DAYS, trainingSummary, windowRange } from '@/features/progress/derive';
import { CardError } from '@/features/workout/components';
import { formatMinutes, formatVolume } from '@/features/workout/derive';
import { formatInt } from '@/lib/format';
import { spacing } from '@/theme';
import type { FitnessGoalRow, WorkoutSessionRow, WorkoutSetRow } from '@/types/database';

/** Free overview of the last 30 days, with links to the full history lists and the Premium trends and reports. */
export default function ProgressScreen() {
  const router = useRouter();
  const plan = usePlan();
  const premium = plan.state?.kind === 'premium';
  const today = new Date();
  const range = windowRange(today);
  const { data: bundle } = useProfile();
  const weights = useWeightLog();
  const training = useTrainingSince(range.from);
  // The newest logged days; the window filter below keeps only the last 30 calendar days.
  const nutrition = useNutritionDays(OVERVIEW_DAYS * 2);
  const units = bundle?.profile.unit_system ?? 'metric';
  const goal = bundle?.goal ?? null;

  return (
    <Screen
      refreshing={weights.isRefetching || training.isRefetching || nutrition.isRefetching}
      onRefresh={() => {
        void weights.refetch();
        void training.refetch();
        void nutrition.refetch();
      }}
    >
      <ScreenHeader title="Progress" subtitle={`Your last ${OVERVIEW_DAYS} days`} />

      <SectionTitle>Body weight</SectionTitle>
      <WeightSection query={weights} units={units} goal={goal} today={today} />

      <SectionTitle>Training</SectionTitle>
      <TrainingSection query={training} units={units} />

      <SectionTitle>Nutrition</SectionTitle>
      <NutritionSection query={nutrition} goal={goal} today={today} range={range} />

      <SectionTitle>Long-range trends</SectionTitle>
      <Card padding="sm">
        <ListRow
          icon="trend"
          title="Trends"
          subtitle="3 months, 1 year and all time"
          trailing={premium ? undefined : <Badge label="Premium" tone="accent" icon="crown" />}
          onPress={() => router.push('/analytics')}
        />
        <ListRow
          icon="calendar"
          title="Reports"
          subtitle="Weekly and monthly summaries"
          trailing={premium ? undefined : <Badge label="Premium" tone="accent" icon="crown" />}
          onPress={() => router.push('/analytics/reports')}
        />
      </Card>
    </Screen>
  );
}

type Query<T> = { data: T | undefined; isPending: boolean; isError: boolean; error: unknown; refetch: () => unknown };

function Loading() {
  return (
    <Card>
      <Skeleton height={30} width="45%" />
      <Skeleton height={90} style={styles.gapTop} />
    </Card>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="caption" color="textSecondary">
        {label}
      </Text>
      <Text variant="headline">{value}</Text>
      {detail ? (
        <Text variant="caption" color="textMuted">
          {detail}
        </Text>
      ) : null}
    </View>
  );
}

function WeightSection({
  query,
  units,
  goal,
  today,
}: {
  query: Query<Parameters<typeof weightTrend>[0]>;
  units: UnitSystem;
  goal: FitnessGoalRow | null;
  today: Date;
}) {
  const router = useRouter();
  if (query.isError) return <CardError error={query.error} onRetry={query.refetch} />;
  if (query.isPending) return <Loading />;
  const rows = query.data ?? [];
  const trend = weightTrend(rows, today, OVERVIEW_DAYS);
  const from = windowRange(today).from;
  const points = trend?.points.filter((p) => p.date >= from) ?? [];
  const progress = trend?.change != null ? changeIsProgress(trend.change, goal?.goal_type) : null;

  return (
    <Card>
      {trend ? (
        <>
          <View style={styles.head}>
            <View>
              <Text variant="metric">{formatWeight(trend.latest.kg, units)}</Text>
              <Text variant="caption" color="textSecondary">
                {trend.loggedToday ? 'Today' : `Last logged ${shortDate(trend.latest.date)}`}
              </Text>
            </View>
            {trend.change !== null && trend.changeDays ? (
              <Badge
                label={`${formatWeightChange(trend.change, units)} · ${trend.changeDays} ${trend.changeDays === 1 ? 'day' : 'days'}`}
                tone={progress === true ? 'success' : 'neutral'}
              />
            ) : null}
          </View>
          {points.length >= 2 ? (
            <View style={styles.gapTop}>
              <LineChart
                values={points.map((p) => p.kg)}
                labels={[shortDate(points[0]!.date), shortDate(points[points.length - 1]!.date)]}
                height={120}
                accessibilityLabel={`Weight over the last ${OVERVIEW_DAYS} days: ${points.length} weigh-ins`}
              />
            </View>
          ) : (
            <Text variant="footnote" color="textMuted" style={styles.gapTop}>
              Log your weight a few times a week to see a {OVERVIEW_DAYS}-day chart here.
            </Text>
          )}
        </>
      ) : (
        <Text variant="footnote" color="textSecondary">
          No weigh-ins yet. Log your weight to start your trend.
        </Text>
      )}
      <Button
        label={trend?.loggedToday ? 'Update today’s weight' : 'Log today’s weight'}
        variant="secondary"
        size="md"
        icon="scale"
        onPress={() => router.push('/log-weight')}
        style={styles.gapTop}
      />
      {rows.length > 0 ? (
        <ListRow
          icon="calendar"
          title="All weigh-ins"
          subtitle={`${rows.length} ${rows.length === 1 ? 'entry' : 'entries'}`}
          onPress={() => router.push('/history/weight')}
        />
      ) : null}
    </Card>
  );
}

function TrainingSection({ query, units }: { query: Query<{ sessions: WorkoutSessionRow[]; sets: WorkoutSetRow[] }>; units: UnitSystem }) {
  const router = useRouter();
  if (query.isError) return <CardError error={query.error} onRetry={query.refetch} />;
  if (query.isPending) return <Loading />;
  const s = trainingSummary(query.data?.sessions ?? [], query.data?.sets ?? []);

  return (
    <Card>
      {s.workouts > 0 ? (
        <>
          <View style={styles.head}>
            <View>
              <Text variant="metric">{s.workouts}</Text>
              <Text variant="caption" color="textSecondary">
                {s.workouts === 1 ? 'workout' : 'workouts'} · {s.perWeek} a week
              </Text>
            </View>
            <Badge label={`${s.activeDays} active ${s.activeDays === 1 ? 'day' : 'days'}`} tone="accent" />
          </View>
          <View style={[styles.stats, styles.gapTop]}>
            <Stat label="Time" value={formatMinutes(s.minutes)} />
            <Stat label="Working sets" value={formatInt(s.sets)} />
            <Stat label="Volume" value={formatVolume(s.volumeKg, units)} />
          </View>
        </>
      ) : (
        <Text variant="footnote" color="textSecondary">
          No finished workouts in the last {OVERVIEW_DAYS} days. Start one from the Workout tab.
        </Text>
      )}
      <ListRow icon="dumbbell" title="Workout history" subtitle="Every finished workout" onPress={() => router.push('/training/history')} />
    </Card>
  );
}

function NutritionSection({
  query,
  goal,
  today,
  range,
}: {
  query: Query<Parameters<typeof nutritionSummary>[0]>;
  goal: FitnessGoalRow | null;
  today: Date;
  range: { from: string; to: string };
}) {
  const router = useRouter();
  if (query.isError) return <CardError error={query.error} onRetry={query.refetch} />;
  if (query.isPending || !goal) return <Loading />;
  const rows = query.data ?? [];
  const target = goalTargets(goal);
  const s = nutritionSummary(rows, range.from, range.to, target.calories);
  const bars = calorieBars(rows, today);

  return (
    <Card>
      {s.daysLogged > 0 ? (
        <>
          <View style={styles.head}>
            <View>
              <Text variant="metric">{formatInt(s.avgCalories)}</Text>
              <Text variant="caption" color="textSecondary">
                kcal a day on average · target {formatInt(target.calories)}
              </Text>
            </View>
            <Badge label={`${s.daysLogged} of ${OVERVIEW_DAYS} days logged`} tone="neutral" />
          </View>
          <View style={[styles.stats, styles.gapTop]}>
            <Stat label="Protein" value={`${s.avgProteinG} g`} detail={`target ${target.proteinG} g`} />
            <Stat label="Carbs" value={`${s.avgCarbsG} g`} detail={`target ${target.carbsG} g`} />
            <Stat label="Fat" value={`${s.avgFatG} g`} detail={`target ${target.fatG} g`} />
          </View>
          <Text variant="caption" color="textSecondary" style={styles.gapTop}>
            Last 14 days · line = calorie target
          </Text>
          <View style={styles.gapTopSm}>
            <BarChart
              data={bars}
              target={target.calories}
              highlightIndex={bars.length - 1}
              height={100}
              accessibilityLabel={`Calories for the last 14 days against a target of ${target.calories}`}
            />
          </View>
          <Text variant="footnote" color="textMuted" style={styles.gapTop}>
            {s.daysOnTarget} of {s.daysLogged} logged days were within 10% of your calorie target. Averages count only days with food
            logged, and food values are estimates.
          </Text>
        </>
      ) : (
        <Text variant="footnote" color="textSecondary">
          Nothing logged in the last {OVERVIEW_DAYS} days. Your averages appear once you log food in the Nutrition tab.
        </Text>
      )}
      <ListRow icon="nutrition" title="Nutrition history" subtitle="Daily totals for every logged day" onPress={() => router.push('/history/nutrition')} />
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, gap: 2 },
  gapTop: { marginTop: spacing.md },
  gapTopSm: { marginTop: spacing.sm },
});
