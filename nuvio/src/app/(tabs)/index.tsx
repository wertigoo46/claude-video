import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BarChart } from '@/components/charts/BarChart';
import { LineChart } from '@/components/charts/LineChart';
import { MacroBar } from '@/components/charts/MacroBar';
import { ProgressRing } from '@/components/charts/ProgressRing';
import { UpcomingFeature } from '@/components/dev/UpcomingFeature';
import { LogoMark } from '@/components/icons/Logo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen, SectionTitle } from '@/components/ui/Screen';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { useDayNutrition, useWeekSessions, useWeightHistory } from '@/features/dashboard/api';
import {
  caloriesLeft,
  changeIsProgress,
  dayTotals,
  formatWeightChange,
  shortDate,
  startOfWeek,
  todayTraining,
  weekActivity,
  weightTrend,
} from '@/features/dashboard/derive';
import { useProfile } from '@/features/profile/api';
import { goalTargets } from '@/features/profile/forms';
import { formatWeight, type UnitSystem } from '@/features/profile/units';
import { toISODate } from '@/lib/dates';
import { formatInt, greetingFor } from '@/lib/format';
import { colors, spacing } from '@/theme';
import type { FitnessGoalRow } from '@/types/database';

export default function HomeScreen() {
  const { data: bundle } = useProfile();
  const today = new Date();
  const todayIso = toISODate(today);
  const weekStart = startOfWeek(today);

  const nutrition = useDayNutrition(todayIso);
  const weights = useWeightHistory(today);
  const sessions = useWeekSessions(weekStart);

  const firstName = bundle?.profile.display_name?.trim().split(/\s+/)[0] ?? '';
  const units = bundle?.profile.unit_system ?? 'metric';
  const goal = bundle?.goal ?? null;
  const refreshing = nutrition.isRefetching || weights.isRefetching || sessions.isRefetching;

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={() => {
        void nutrition.refetch();
        void weights.refetch();
        void sessions.refetch();
      }}
    >
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text variant="callout" color="textSecondary">
            {greetingFor(today)}
            {firstName ? `, ${firstName}` : ''}
          </Text>
          <Text variant="title1" accessibilityRole="header">
            {today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
          </Text>
        </View>
        <LogoMark size={36} />
      </View>

      <SectionTitle>Today</SectionTitle>
      <TodayCard goal={goal} query={nutrition} />

      <SectionTitle>Body weight</SectionTitle>
      <WeightCard query={weights} units={units} goal={goal} today={today} />

      <SectionTitle>This week</SectionTitle>
      <TrainingCard query={sessions} weekStart={weekStart} today={today} />

      <UpcomingFeature
        phase={6}
        icon="scan"
        title="AI Food Scanner"
        description="Snap a photo of your meal to get an estimated breakdown of calories, protein, carbs and fat, then save it to your diary."
        items={['Quick scan from Home', 'Results are estimates you can edit before saving']}
      />
    </Screen>
  );
}

// ---------------------------------------------------------------------------
// Cards
// ---------------------------------------------------------------------------
type QueryState<T> = { data: T | undefined; isPending: boolean; isError: boolean; error: unknown; refetch: () => unknown };

function CardError({ error, onRetry }: { error: unknown; onRetry: () => unknown }) {
  return (
    <Card>
      <ErrorState title="Couldn't load this" message={friendlyError(error)} onRetry={() => void onRetry()} />
    </Card>
  );
}

function TodayCard({ goal, query }: { goal: FitnessGoalRow | null; query: QueryState<Parameters<typeof dayTotals>[0]> }) {
  const router = useRouter();
  if (query.isError) return <CardError error={query.error} onRetry={query.refetch} />;
  if (query.isPending || !goal) {
    return (
      <Card variant="accent">
        <View style={styles.todayRow}>
          <Skeleton width={136} height={136} rounded={68} />
          <View style={styles.flex}>
            <Skeleton height={14} />
            <Skeleton height={14} width="70%" style={styles.gapTop} />
          </View>
        </View>
      </Card>
    );
  }
  const target = goalTargets(goal);
  const eaten = dayTotals(query.data);
  const { left, over } = caloriesLeft(eaten.calories, target.calories);

  return (
    <Card variant="accent">
      <View style={styles.todayRow}>
        <ProgressRing
          value={eaten.calories}
          target={target.calories}
          size={136}
          strokeWidth={11}
          color={over ? colors.warning : undefined}
          accessibilityLabel={`${formatInt(eaten.calories)} of ${formatInt(target.calories)} calories eaten today`}
        >
          <Text variant="metric" color={over ? 'warning' : 'text'}>
            {formatInt(Math.abs(left))}
          </Text>
          <Text variant="caption" color="textSecondary">
            {over ? 'kcal over' : 'kcal left'}
          </Text>
        </ProgressRing>
        <View style={[styles.flex, styles.todayStats]}>
          <Stat label="Eaten" value={`${formatInt(eaten.calories)} kcal`} />
          <Stat label="Daily target" value={`${formatInt(target.calories)} kcal`} />
        </View>
      </View>
      <View style={styles.macros}>
        <MacroBar label="Protein" value={eaten.proteinG} target={target.proteinG} color={colors.protein} />
        <MacroBar label="Carbs" value={eaten.carbsG} target={target.carbsG} color={colors.carbs} />
        <MacroBar label="Fat" value={eaten.fatG} target={target.fatG} color={colors.fat} />
      </View>
      {eaten.entries === 0 ? (
        <Text variant="footnote" color="textMuted" style={styles.gapTop}>
          Nothing logged yet today.
        </Text>
      ) : null}
      <Button
        label="Log food"
        icon="plus"
        variant="secondary"
        style={styles.gapTop}
        onPress={() => router.push({ pathname: '/food/add', params: { date: toISODate(new Date()) } })}
      />
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="caption" color="textSecondary">
        {label}
      </Text>
      <Text variant="headline">{value}</Text>
    </View>
  );
}

function WeightCard({
  query,
  units,
  goal,
  today,
}: {
  query: QueryState<Parameters<typeof weightTrend>[0]>;
  units: UnitSystem;
  goal: FitnessGoalRow | null;
  today: Date;
}) {
  const router = useRouter();
  if (query.isError) return <CardError error={query.error} onRetry={query.refetch} />;
  if (query.isPending) {
    return (
      <Card>
        <Skeleton height={34} width="50%" />
        <Skeleton height={100} style={styles.gapTop} />
      </Card>
    );
  }
  const trend = weightTrend(query.data ?? [], today);
  const recent = trend?.points.slice(-14) ?? [];
  const progress = trend?.change != null ? changeIsProgress(trend.change, goal?.goal_type) : null;

  return (
    <Card>
      {trend ? (
        <>
          <View style={styles.weightHead}>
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
          {recent.length >= 2 ? (
            <View style={styles.gapTop}>
              <LineChart
                values={recent.map((p) => p.kg)}
                labels={[shortDate(recent[0]!.date), shortDate(recent[recent.length - 1]!.date)]}
                height={110}
                accessibilityLabel={`Weight trend: ${recent.length} weigh-ins from ${shortDate(recent[0]!.date)} to ${shortDate(recent[recent.length - 1]!.date)}`}
              />
            </View>
          ) : (
            <Text variant="footnote" color="textMuted" style={styles.gapTop}>
              Log your weight a few times a week to see your trend here.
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
    </Card>
  );
}

function TrainingCard({
  query,
  weekStart,
  today,
}: {
  query: QueryState<Parameters<typeof weekActivity>[0]>;
  weekStart: Date;
  today: Date;
}) {
  if (query.isError) return <CardError error={query.error} onRetry={query.refetch} />;
  if (query.isPending) {
    return (
      <Card>
        <Skeleton height={14} width="60%" />
        <Skeleton height={100} style={styles.gapTop} />
      </Card>
    );
  }
  const sessions = query.data ?? [];
  const days = weekActivity(sessions, weekStart);
  const workouts = days.reduce((n, d) => n + d.workouts, 0);
  const minutes = days.reduce((n, d) => n + d.minutes, 0);
  const todayIndex = days.findIndex((d) => d.date === toISODate(today));
  const now = todayTraining(sessions, today);

  return (
    <Card>
      <View style={styles.weightHead}>
        <View>
          <Text variant="metric">{workouts}</Text>
          <Text variant="caption" color="textSecondary">
            {workouts === 1 ? 'workout' : 'workouts'} · {minutes} min
          </Text>
        </View>
        {now.kind === 'in_progress' ? <Badge label="In progress" tone="accent" icon="timer" /> : null}
        {now.kind === 'done' ? <Badge label="Done today" tone="success" icon="check" /> : null}
      </View>
      <Text variant="footnote" color="textSecondary" style={styles.gapTop}>
        {now.kind === 'in_progress'
          ? `${now.name}, started ${new Date(now.startedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
          : now.kind === 'done'
            ? `${now.name}${now.count > 1 ? ` and ${now.count - 1} more` : ''} · ${now.minutes} min`
            : workouts === 0
              ? 'No workouts yet this week. Workout plans and tracking arrive with the Workout tab (Phase 4).'
              : 'No workout today yet.'}
      </Text>
      {workouts > 0 ? (
        <View style={styles.gapTop}>
          <BarChart
            data={days.map((d) => ({ label: d.label, value: d.minutes }))}
            highlightIndex={todayIndex}
            height={96}
            accessibilityLabel={`Training minutes this week: ${days.map((d) => `${d.label} ${d.minutes}`).join(', ')}`}
          />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  greeting: { gap: 2, flex: 1 },
  flex: { flex: 1 },
  gapTop: { marginTop: spacing.md },
  todayRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  todayStats: { gap: spacing.md },
  stat: { gap: 2 },
  macros: { gap: spacing.md, marginTop: spacing.lg },
  weightHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
});
