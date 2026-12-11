import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LineChart } from '@/components/charts/LineChart';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useProfile } from '@/features/profile/api';
import { useExerciseHistory, useExerciseMap } from '@/features/workout/api';
import { CardError } from '@/features/workout/components';
import { ExerciseDemo } from '@/features/workout/demo/ExerciseDemo';
import {
  bestSet,
  EQUIPMENT_LABELS,
  estimateOneRepMax,
  formatSet,
  kgToWeightInput,
  MUSCLE_LABELS,
  oneRepMaxHistory,
  weightUnit,
} from '@/features/workout/derive';
import type { UnitSystem } from '@/features/profile/units';
import { spacing } from '@/theme';
import type { ExerciseRow, WorkoutSetRow } from '@/types/database';

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const exercises = useExerciseMap();
  const history = useExerciseHistory(id);
  const units = useProfile().data?.profile.unit_system ?? 'metric';

  if (exercises.isError) {
    return (
      <Screen>
        <ScreenHeader title="Exercise" back />
        <CardError error={exercises.error} onRetry={exercises.refetch} />
      </Screen>
    );
  }
  if (exercises.isPending) {
    return (
      <Screen>
        <ScreenHeader title="Exercise" back />
        <Skeleton height={200} rounded={20} />
      </Screen>
    );
  }
  const ex = exercises.map.get(id);
  if (!ex) {
    return (
      <Screen>
        <ScreenHeader title="Exercise" back />
        <EmptyState icon="search" title="Exercise not found" message="It may have been removed." action={{ label: 'Go back', onPress: () => router.back() }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title={ex.name} back />
      <View style={styles.badges}>
        <Badge label={MUSCLE_LABELS[ex.primary_muscle]} tone="accent" />
        <Badge label={EQUIPMENT_LABELS[ex.equipment]} />
        {ex.is_unilateral ? <Badge label="One side at a time" /> : null}
        {ex.owner_id ? <Badge label="Custom" /> : null}
      </View>
      {ex.secondary_muscles.length > 0 ? (
        <Text variant="callout" color="textSecondary">
          Also works: {ex.secondary_muscles.map((m) => MUSCLE_LABELS[m].toLowerCase()).join(', ')}
        </Text>
      ) : null}

      <ExerciseDemo exercise={ex} />

      <SectionTitle>Your progress</SectionTitle>
      {history.isError ? (
        <CardError error={history.error} onRetry={history.refetch} />
      ) : history.isPending ? (
        <Skeleton height={160} rounded={20} />
      ) : (
        <Progress sets={history.data} units={units} />
      )}

      <Instructions exercise={ex} />
    </Screen>
  );
}

function Progress({ sets, units }: { sets: WorkoutSetRow[]; units: UnitSystem }) {
  if (sets.length === 0) {
    return (
      <Card>
        <Text variant="callout" color="textSecondary">
          No sets logged yet. Once you log this exercise in a workout, your best set and progress appear here.
        </Text>
      </Card>
    );
  }
  const best = bestSet(sets);
  const points = oneRepMaxHistory(sets).slice(-20);
  const bestE1rm = best ? estimateOneRepMax(Number(best.weight_kg), best.reps) : 0;
  const sessions = new Set(sets.map((s) => s.session_id)).size;
  return (
    <Card>
      <View style={styles.stats}>
        <Stat label="Best set" value={best ? formatSet(Number(best.weight_kg), best.reps, units) : '—'} />
        <Stat label="Est. 1-rep max" value={bestE1rm > 0 ? `${kgToWeightInput(Math.round(bestE1rm * 2) / 2, units)} ${weightUnit(units)}` : '—'} />
        <Stat label="Workouts" value={String(sessions)} />
      </View>
      {points.length >= 2 ? (
        <View style={styles.chart}>
          <LineChart
            values={points.map((p) => p.value)}
            accessibilityLabel={`Estimated one-rep max over your last ${points.length} workouts`}
          />
          <Text variant="caption" color="textMuted">
            Estimated 1-rep max per workout (Epley formula). An estimate, not a tested maximum.
          </Text>
        </View>
      ) : (
        <Text variant="footnote" color="textMuted" style={styles.chart}>
          Log this exercise in one more workout to see a progress chart.
        </Text>
      )}
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
      <Text variant="numeric" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

function Instructions({ exercise }: { exercise: ExerciseRow }) {
  if (exercise.instructions.length === 0 && exercise.tips.length === 0) return null;
  return (
    <>
      {exercise.instructions.length > 0 ? (
        <>
          <SectionTitle>How to do it</SectionTitle>
          <Card>
            <View style={styles.steps}>
              {exercise.instructions.map((step, i) => (
                <View key={i} style={styles.step}>
                  <Text variant="numeric" color="accentLight" style={styles.stepNo}>
                    {i + 1}
                  </Text>
                  <Text variant="callout" style={styles.flex}>
                    {step}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        </>
      ) : null}
      {exercise.tips.length > 0 ? (
        <>
          <SectionTitle>Tips</SectionTitle>
          <Card variant="raised">
            {exercise.tips.map((tip, i) => (
              <Text key={i} variant="callout" color="textSecondary">
                {tip}
              </Text>
            ))}
          </Card>
        </>
      ) : null}
      <Text variant="footnote" color="textMuted">
        General guidance only. Stop if you feel pain, and ask a qualified coach if you are unsure about your technique.
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, gap: 2, minWidth: 0 },
  chart: { marginTop: spacing.lg, gap: spacing.sm },
  steps: { gap: spacing.md },
  step: { flexDirection: 'row', gap: spacing.md },
  stepNo: { width: 18 },
  flex: { flex: 1 },
});
