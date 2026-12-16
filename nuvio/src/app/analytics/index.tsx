import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { BarChart } from '@/components/charts/BarChart';
import { LineChart } from '@/components/charts/LineChart';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EmptyState } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useLifts, useSeries } from '@/features/analytics/api';
import { ChangeBadge, e1rm, labelEveryFor, LiftLine, Loading, MuscleBars, Stat, Stats, styles } from '@/features/analytics/components';
import {
  change,
  chartBucket,
  consistency,
  formatChange,
  isEmpty,
  muscleSplit,
  periodLabel,
  RANGE_OPTIONS,
  rangeWindows,
  strengthTrends,
  summarize,
  weeksBetween,
  weightTrend,
  type Bucket,
  type LiftRow,
  type Range,
  type SeriesRow,
} from '@/features/analytics/derive';
import { changeIsProgress, formatWeightChange } from '@/features/dashboard/derive';
import { useProfile } from '@/features/profile/api';
import { goalTargets } from '@/features/profile/forms';
import { formatWeight, type UnitSystem } from '@/features/profile/units';
import { PremiumGate } from '@/features/subscription/components';
import { CardError } from '@/features/workout/components';
import { formatMinutes, formatVolume } from '@/features/workout/derive';
import { formatInt } from '@/lib/format';
import type { FitnessGoalRow } from '@/types/database';

const AGAINST: Record<Range, string> = { '3m': 'previous 13 weeks', '1y': 'previous 12 months', all: '' };
const BUCKET_WORD: Record<Bucket, string> = { week: 'week', month: 'month', quarter: 'quarter', year: 'year' };

/** Premium: training, strength, nutrition and body trends over 3 months, 1 year or all time. */
export default function TrendsScreen() {
  const router = useRouter();
  return (
    <Screen>
      <ScreenHeader title="Trends" subtitle="Training, eating and body over time" back />
      <PremiumGate
        title="Advanced analytics"
        description="See your workouts, strength, eating and body weight over 3 months, 1 year and all time: consistency, streaks, estimated 1-rep max trends, muscle balance and comparisons with the period before. Built only from what you log."
      >
        <Trends />
      </PremiumGate>
      <ListRow icon="calendar" title="Reports" subtitle="Weekly and monthly summaries" onPress={() => router.push('/analytics/reports')} />
    </Screen>
  );
}

function Trends() {
  const [range, setRange] = useState<Range>('3m');
  const today = new Date();
  const { current, previous } = rangeWindows(range, today);
  const { data: bundle } = useProfile();
  const units = bundle?.profile.unit_system ?? 'metric';
  const goal = bundle?.goal ?? null;

  const weekly = useSeries('week', current.from, current.to);
  const first = weekly.data?.[0]?.period_start ?? null;
  const bucket = chartBucket(range, first, today);
  const chart = useSeries(bucket, current.from, current.to, bucket !== 'week' && weekly.isSuccess);
  const before = useSeries('week', previous?.from ?? null, previous?.to ?? current.to, !!previous);
  const lifts = useLifts(current.from, current.to);

  const chartRows = bucket === 'week' ? weekly.data : chart.data;
  const loading = weekly.isPending || (bucket !== 'week' && chart.isPending) || lifts.isPending;
  const error = weekly.error ?? chart.error ?? lifts.error;
  const retry = () => {
    void weekly.refetch();
    void chart.refetch();
    void lifts.refetch();
  };

  return (
    <>
      <SegmentedControl options={RANGE_OPTIONS} value={range} onChange={setRange} accessibilityLabel="Time range" />
      {error ? (
        <CardError error={error} onRetry={retry} />
      ) : loading || !chartRows ? (
        <Loading />
      ) : isEmpty(weekly.data ?? []) ? (
        <Card>
          <EmptyState
            icon="trend"
            title="Nothing logged in this range"
            message="Trends appear once you finish workouts, log food or weigh in. Nothing here is estimated without your data."
          />
        </Card>
      ) : (
        <TrendsBody
          range={range}
          bucket={bucket}
          weekly={weekly.data ?? []}
          chartRows={chartRows}
          previous={previous ? (before.data ?? null) : null}
          previousWeeks={previous ? weeksBetween(previous.from!, previous.to) : 0}
          weeks={weeksBetween(range === 'all' ? (first ?? current.to) : current.from!, current.to)}
          lifts={lifts.data ?? []}
          units={units}
          goal={goal}
        />
      )}
    </>
  );
}

function TrendsBody({
  range,
  bucket,
  weekly,
  chartRows,
  previous,
  previousWeeks,
  weeks,
  lifts,
  units,
  goal,
}: {
  range: Range;
  bucket: Bucket;
  weekly: SeriesRow[];
  chartRows: SeriesRow[];
  previous: SeriesRow[] | null;
  previousWeeks: number;
  weeks: number;
  lifts: LiftRow[];
  units: UnitSystem;
  goal: FitnessGoalRow | null;
}) {
  const s = summarize(weekly, weeks);
  const p = previous ? summarize(previous, previousWeeks) : null;
  const c = consistency(weekly);
  const every = labelEveryFor(bucket, chartRows.length);
  const against = AGAINST[range];
  const target = goal ? goalTargets(goal) : null;
  const trends = strengthTrends(lifts);
  const muscles = muscleSplit(lifts);
  const weight = weightTrend(chartRows, bucket);
  const progress = weight ? changeIsProgress(weight.change, goal?.goal_type) : null;
  const toGo = weight && goal?.target_weight_kg ? Math.round((goal.target_weight_kg - weight.last) * 10) / 10 : null;

  return (
    <>
      <SectionTitle>Training</SectionTitle>
      <Card>
        {s.workouts > 0 ? (
          <>
            <View style={styles.head}>
              <View>
                <Text variant="metric">{s.workouts}</Text>
                <Text variant="caption" color="textSecondary">
                  {`${s.workouts === 1 ? 'workout' : 'workouts'} · ${s.perWeek} a week`}
                </Text>
              </View>
              {p ? <ChangeBadge pct={change(s.perWeek, p.perWeek)} against={against} /> : null}
            </View>
            <Stats>
              <Stat label="Consistency" value={`${c.pct}%`} detail={`${c.activeWeeks} of ${c.weeks} weeks`} />
              <Stat label="Streak" value={`${c.streak} ${c.streak === 1 ? 'week' : 'weeks'}`} />
              <Stat label="Time" value={formatMinutes(s.minutes)} />
            </Stats>
            <Stats>
              <Stat label="Working sets" value={formatInt(s.sets)} />
              <Stat label="Volume" value={formatVolume(s.volumeKg, units)} />
              <Stat label="Active days" value={formatInt(s.activeDays)} />
            </Stats>
            <Text variant="caption" color="textSecondary" style={styles.gapTop}>
              {`Workouts per ${BUCKET_WORD[bucket]}`}
            </Text>
            <View style={styles.gapTopSm}>
              <BarChart
                data={chartRows.map((r) => ({ label: periodLabel(bucket, r.period_start), value: r.workouts }))}
                highlightIndex={chartRows.length - 1}
                labelEvery={every}
                height={100}
                accessibilityLabel={`Workouts per ${BUCKET_WORD[bucket]}: ${chartRows.map((r) => r.workouts).join(', ')}`}
              />
            </View>
            <Text variant="footnote" color="textMuted" style={styles.gapTop}>
              Consistency counts the weeks with at least one finished workout. A week still in progress doesn’t break your streak.
            </Text>
          </>
        ) : (
          <Text variant="footnote" color="textSecondary">
            No finished workouts in this range.
          </Text>
        )}
      </Card>

      {s.workouts > 0 ? (
        <>
          <SectionTitle>Strength</SectionTitle>
          <Card>
            {trends.length > 0 ? (
              trends.map((l) => (
                <LiftLine
                  key={l.exercise_id}
                  lift={l}
                  detail={`Est. 1RM ${e1rm(l.first_e1rm, units)} → ${e1rm(l.last_e1rm, units)} · ${l.workouts} workouts`}
                  right={<Badge label={formatChange(l.changePct) ?? 'same'} tone={l.changePct > 0 ? 'success' : 'neutral'} />}
                />
              ))
            ) : (
              <Text variant="footnote" color="textSecondary">
                Do an exercise in at least two workouts in this range to see its trend.
              </Text>
            )}
            <Text variant="footnote" color="textMuted" style={styles.gapTop}>
              Estimated 1-rep max from your best working set in a workout (Epley formula). It is an estimate, not a tested max.
            </Text>
          </Card>

          {muscles.length > 0 ? (
            <>
              <SectionTitle>Muscle balance</SectionTitle>
              <Card>
                <MuscleBars shares={muscles} />
                <Text variant="footnote" color="textMuted" style={styles.gapTop}>
                  Working sets by each exercise’s main muscle.
                </Text>
              </Card>
            </>
          ) : null}
        </>
      ) : null}

      <SectionTitle>Nutrition</SectionTitle>
      <Card>
        {s.nutritionDays > 0 && s.avgCalories !== null ? (
          <>
            <View style={styles.head}>
              <View>
                <Text variant="metric">{formatInt(s.avgCalories)}</Text>
                <Text variant="caption" color="textSecondary">
                  {`kcal a day on average${target ? ` · target ${formatInt(target.calories)}` : ''}`}
                </Text>
              </View>
              <Badge label={`${s.nutritionDays} ${s.nutritionDays === 1 ? 'day' : 'days'} logged`} tone="neutral" />
            </View>
            <Stats>
              <Stat label="Protein" value={`${s.avgProteinG ?? 0} g`} detail={target ? `target ${target.proteinG} g` : undefined} />
              <Stat label="Protein hit" value={`${s.proteinHitPct ?? 0}%`} detail="of logged days" />
              <Stat label="Near target" value={`${s.nearTargetPct ?? 0}%`} detail="within 10% kcal" />
            </Stats>
            <Text variant="caption" color="textSecondary" style={styles.gapTop}>
              {`Average kcal per ${BUCKET_WORD[bucket]}${target ? ' · line = target' : ''}`}
            </Text>
            <View style={styles.gapTopSm}>
              <BarChart
                data={chartRows.map((r) => ({ label: periodLabel(bucket, r.period_start), value: r.avg_calories ?? 0 }))}
                target={target?.calories}
                highlightIndex={chartRows.length - 1}
                labelEvery={every}
                height={100}
                accessibilityLabel={`Average calories per ${BUCKET_WORD[bucket]} on logged days`}
              />
            </View>
            <Text variant="footnote" color="textMuted" style={styles.gapTop}>
              Averages count only days with food logged. Protein hit means at least 90% of your protein target. Food values are
              estimates.
            </Text>
          </>
        ) : (
          <Text variant="footnote" color="textSecondary">
            No food logged in this range.
          </Text>
        )}
      </Card>

      <SectionTitle>Body weight</SectionTitle>
      <Card>
        {weight ? (
          <>
            <View style={styles.head}>
              <View>
                <Text variant="metric">{formatWeight(weight.last, units)}</Text>
                <Text variant="caption" color="textSecondary">
                  {`average of the latest ${BUCKET_WORD[bucket]} with weigh-ins`}
                </Text>
              </View>
              <Badge label={formatWeightChange(weight.change, units)} tone={progress === true ? 'success' : 'neutral'} />
            </View>
            <View style={styles.gapTop}>
              <LineChart
                values={weight.values}
                labels={weight.labels}
                height={120}
                accessibilityLabel={`Average weight per ${BUCKET_WORD[bucket]}: ${weight.values.length} points`}
              />
            </View>
            <Stats>
              <Stat label="Change" value={formatWeightChange(weight.change, units)} />
              <Stat label="Per week" value={formatWeightChange(weight.perWeek, units)} />
              <Stat
                label="Target"
                value={goal?.target_weight_kg ? formatWeight(goal.target_weight_kg, units) : 'Not set'}
                detail={toGo !== null ? (Math.abs(toGo) < 0.05 ? 'reached' : `${formatWeight(Math.abs(toGo), units)} to go`) : undefined}
              />
            </Stats>
          </>
        ) : (
          <Text variant="footnote" color="textSecondary">
            {`Weigh in during at least two different ${BUCKET_WORD[bucket]}s in this range to see a trend.`}
          </Text>
        )}
      </Card>
    </>
  );
}
