import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useLifts, useSeries } from '@/features/analytics/api';
import { ChangeBadge, e1rm, LiftLine, Loading, Stat, Stats, styles } from '@/features/analytics/components';
import { change, formatChange, isEmpty, periodTitle, personalRecords, reportWindow, summarize, weeksBetween, type LiftRow, type SeriesRow } from '@/features/analytics/derive';
import { changeIsProgress, formatWeightChange, shortDate } from '@/features/dashboard/derive';
import { useProfile } from '@/features/profile/api';
import { goalTargets } from '@/features/profile/forms';
import { formatWeight, type UnitSystem } from '@/features/profile/units';
import { PremiumGate } from '@/features/subscription/components';
import { CardError } from '@/features/workout/components';
import { formatMinutes, formatVolume } from '@/features/workout/derive';
import { parseISODate, toISODate } from '@/lib/dates';
import { formatInt } from '@/lib/format';
import type { FitnessGoalRow } from '@/types/database';

type Kind = 'week' | 'month';

/** Premium: one week or month compared with the one before. */
export default function ReportScreen() {
  const params = useLocalSearchParams<{ kind?: string; start?: string }>();
  const kind: Kind | null = params.kind === 'week' || params.kind === 'month' ? params.kind : null;
  const start = params.start && parseISODate(params.start) ? params.start : null;

  if (!kind || !start) {
    return (
      <Screen>
        <ScreenHeader title="Report" back />
        <Card>
          <ErrorState title="Report not found" message="This link doesn’t point to a week or month. Go back and pick one from Reports." />
        </Card>
      </Screen>
    );
  }
  const w = reportWindow(kind, start, new Date());
  return (
    <Screen>
      <ScreenHeader title={periodTitle(kind, w.from)} subtitle={`${shortDate(w.from)} – ${shortDate(w.to)}`} back />
      <PremiumGate
        title="Reports"
        description="A summary of each week and month: workouts, personal records, top exercises, eating against your targets and body weight, compared with the period before."
      >
        <Report kind={kind} window={w} />
      </PremiumGate>
    </Screen>
  );
}

function Report({ kind, window: w }: { kind: Kind; window: { from: string; to: string; previousFrom: string } }) {
  const { data: bundle } = useProfile();
  const units = bundle?.profile.unit_system ?? 'metric';
  const goal = bundle?.goal ?? null;
  const series = useSeries(kind, w.previousFrom, w.to);
  const lifts = useLifts(w.from, w.to);

  if (series.isError || lifts.isError) {
    return (
      <CardError
        error={series.error ?? lifts.error}
        onRetry={() => {
          void series.refetch();
          void lifts.refetch();
        }}
      />
    );
  }
  if (series.isPending || lifts.isPending) return <Loading />;
  const current = series.data.find((r) => r.period_start === w.from);
  const previous = series.data.find((r) => r.period_start === w.previousFrom) ?? null;
  if (!current || isEmpty([current])) {
    return (
      <Card>
        <EmptyState
          icon="calendar"
          title="Nothing logged"
          message={`No workouts, food or weigh-ins in this ${kind}. Reports only show what you log.`}
        />
      </Card>
    );
  }
  return <ReportBody kind={kind} window={w} current={current} previous={previous} lifts={lifts.data} units={units} goal={goal} />;
}

function ReportBody({
  kind,
  window: w,
  current,
  previous,
  lifts,
  units,
  goal,
}: {
  kind: Kind;
  window: { from: string; to: string; previousFrom: string };
  current: SeriesRow;
  previous: SeriesRow | null;
  lifts: LiftRow[];
  units: UnitSystem;
  goal: FitnessGoalRow | null;
}) {
  const days = Math.round(weeksBetween(w.from, w.to) * 7);
  const s = summarize([current], days / 7);
  const prevTo = toISODate(new Date(parseISODate(w.from)!.getTime() - 86_400_000));
  const p = previous ? summarize([previous], weeksBetween(w.previousFrom, prevTo)) : null;
  const against = kind === 'week' ? 'week before' : 'month before';
  const prs = personalRecords(lifts);
  const top = lifts.slice(0, 5);
  const target = goal ? goalTargets(goal) : null;
  const weightNow = current.avg_weight_kg;
  const weightBefore = previous?.avg_weight_kg ?? null;
  const weightChange = weightNow !== null && weightBefore !== null ? Math.round((weightNow - weightBefore) * 10) / 10 : null;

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
                  {`${s.workouts === 1 ? 'workout' : 'workouts'} on ${s.activeDays} ${s.activeDays === 1 ? 'day' : 'days'}`}
                </Text>
              </View>
              {p ? <ChangeBadge pct={change(s.workouts, p.workouts)} against={against} /> : null}
            </View>
            <Stats>
              <Stat label="Time" value={formatMinutes(s.minutes)} />
              <Stat label="Working sets" value={formatInt(s.sets)} />
              <Stat
                label="Volume"
                value={formatVolume(s.volumeKg, units)}
                detail={p && change(s.volumeKg, p.volumeKg) !== null ? `${formatChange(change(s.volumeKg, p.volumeKg))} vs ${against}` : undefined}
              />
            </Stats>
          </>
        ) : (
          <Text variant="footnote" color="textSecondary">
            {`No finished workouts this ${kind}.`}
          </Text>
        )}
      </Card>

      {prs.length > 0 ? (
        <>
          <SectionTitle>Personal records</SectionTitle>
          <Card>
            {prs.map((r) => (
              <LiftLine
                key={r.exercise_id}
                lift={r}
                detail={`${formatWeight(r.best_weight_kg, units)} × ${r.best_reps} on ${shortDate(r.best_on)} · est. 1RM ${e1rm(r.best_e1rm, units)} (was ${e1rm(r.previous, units)})`}
                right={<Badge label="PR" tone="accent" icon="star" />}
              />
            ))}
            <Text variant="footnote" color="textMuted" style={styles.gapTop}>
              A record is a higher estimated 1-rep max (Epley formula) than anything you logged before this period.
            </Text>
          </Card>
        </>
      ) : null}

      {top.length > 0 ? (
        <>
          <SectionTitle>Top exercises</SectionTitle>
          <Card>
            {top.map((l) => (
              <LiftLine
                key={l.exercise_id}
                lift={l}
                detail={`${l.sets} ${l.sets === 1 ? 'set' : 'sets'} · ${formatVolume(l.volume_kg, units)} · best ${formatWeight(l.best_weight_kg, units)} × ${l.best_reps}`}
              />
            ))}
          </Card>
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
              <Badge label={`${s.nutritionDays} of ${days} days logged`} tone="neutral" />
            </View>
            <Stats>
              <Stat label="Protein" value={`${s.avgProteinG ?? 0} g`} detail={target ? `target ${target.proteinG} g` : undefined} />
              <Stat label="Protein hit" value={`${s.proteinHitPct ?? 0}%`} detail="of logged days" />
              <Stat label="Near target" value={`${s.nearTargetPct ?? 0}%`} detail="within 10% kcal" />
            </Stats>
            {p && p.avgCalories !== null ? (
              <Text variant="footnote" color="textSecondary" style={styles.gapTop}>
                {`The ${against}: ${formatInt(p.avgCalories)} kcal and ${p.avgProteinG ?? 0} g protein a day on ${p.nutritionDays} logged ${p.nutritionDays === 1 ? 'day' : 'days'}.`}
              </Text>
            ) : null}
            <Text variant="footnote" color="textMuted" style={styles.gapTop}>
              Averages count only days with food logged. Food values are estimates.
            </Text>
          </>
        ) : (
          <Text variant="footnote" color="textSecondary">
            {`No food logged this ${kind}.`}
          </Text>
        )}
      </Card>

      <SectionTitle>Body weight</SectionTitle>
      <Card>
        {current.weigh_ins > 0 && weightNow !== null ? (
          <>
            <View style={styles.head}>
              <View>
                <Text variant="metric">{formatWeight(weightNow, units)}</Text>
                <Text variant="caption" color="textSecondary">
                  {`average of ${current.weigh_ins} ${current.weigh_ins === 1 ? 'weigh-in' : 'weigh-ins'}`}
                </Text>
              </View>
              {weightChange !== null ? (
                <Badge
                  label={`${formatWeightChange(weightChange, units)} vs ${against}`}
                  tone={changeIsProgress(weightChange, goal?.goal_type) === true ? 'success' : 'neutral'}
                />
              ) : null}
            </View>
            {current.last_weight_kg !== null ? (
              <Text variant="footnote" color="textSecondary" style={styles.gapTop}>
                {`Latest weigh-in: ${formatWeight(current.last_weight_kg, units)}.`}
              </Text>
            ) : null}
          </>
        ) : (
          <Text variant="footnote" color="textSecondary">
            {`No weigh-ins this ${kind}.`}
          </Text>
        )}
      </Card>
    </>
  );
}
