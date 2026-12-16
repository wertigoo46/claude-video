import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { confirmAsync, Notice } from '@/components/ui/Feedback';
import { IconButton } from '@/components/ui/IconButton';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { useProfile } from '@/features/profile/api';
import { parseNumber, type UnitSystem } from '@/features/profile/units';
import { ProgressionNote, useProgression } from '@/features/program/components';
import { suggestedSet, type Suggestion } from '@/features/program/progression';
import {
  useDeleteSession,
  useDeleteSet,
  useExerciseMap,
  useFinishSession,
  useLogSet,
  usePreviousSets,
  useSession,
  useSetSessionExercises,
  type SessionBundle,
} from '@/features/workout/api';
import { CardError } from '@/features/workout/components';
import {
  formatClock,
  formatRepRange,
  formatSet,
  kgToWeightInput,
  nextSetIndex,
  previousSets,
  sessionExerciseOrder,
  setsByExercise,
  weightInputToKg,
  weightUnit,
} from '@/features/workout/derive';
import { pickExercises } from '@/features/workout/picker';
import { colors, radius, spacing, typography, webNoOutline } from '@/theme';
import type { ExerciseRow, WorkoutPlanExerciseRow, WorkoutSetRow } from '@/types/database';

const DEFAULT_REST = 90;
const DEFAULT_ROWS = 3;

function haptic(kind: 'tap' | 'success' | 'done') {
  if (Platform.OS === 'web') return;
  if (kind === 'tap') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  else void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
}

/** A live workout: log sets as you go, with a rest timer between them. */
export default function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const query = useSession(id);

  // A finished workout opens as a summary instead.
  const finished = query.data && query.data.session.status !== 'in_progress';
  useEffect(() => {
    if (finished) router.replace({ pathname: '/training/history/[id]', params: { id } });
  }, [finished, id, router]);

  if (query.isError) {
    return (
      <Screen>
        <ScreenHeader title="Workout" back />
        <CardError error={query.error} onRetry={query.refetch} />
      </Screen>
    );
  }
  if (query.isPending || finished) {
    return (
      <Screen>
        <ScreenHeader title="Workout" back />
        <Skeleton height={220} rounded={20} />
        <Skeleton height={220} rounded={20} />
      </Screen>
    );
  }
  if (!query.data) {
    return (
      <Screen>
        <ScreenHeader title="Workout" back />
        <EmptyState icon="dumbbell" title="Workout not found" message="It may have been discarded." action={{ label: 'Back to Workout', onPress: () => router.replace('/workout') }} />
      </Screen>
    );
  }
  return <LiveWorkout bundle={query.data} />;
}

type Rest = { endsAt: number; total: number };

function LiveWorkout({ bundle }: { bundle: SessionBundle }) {
  const router = useRouter();
  const { session, sets, targets } = bundle;
  const units = useProfile().data?.profile.unit_system ?? 'metric';
  const exercises = useExerciseMap();
  const order = sessionExerciseOrder(session, sets);
  const grouped = setsByExercise(sets);
  const previous = usePreviousSets(order, session.id);
  const prevMap = previous.data ? previousSets(previous.data, session.id) : new Map<string, WorkoutSetRow[]>();
  const progression = useProgression([...targets.values()], exercises.map, units, session.id);

  const setExercises = useSetSessionExercises();
  const finish = useFinishSession();
  const discard = useDeleteSession();
  const [rest, setRest] = useState<Rest | null>(null);

  const startRest = (seconds: number) => {
    if (seconds <= 0) return setRest(null);
    setRest({ endsAt: Date.now() + seconds * 1000, total: seconds });
  };

  const addExercises = async () => {
    const ids = await pickExercises();
    const fresh = ids.filter((x) => !order.includes(x));
    if (fresh.length === 0) return;
    setExercises.mutate({ sessionId: session.id, exerciseIds: [...order, ...fresh] });
  };

  const removeExercise = async (exerciseId: string) => {
    const logged = grouped.get(exerciseId)?.length ?? 0;
    const name = exercises.map.get(exerciseId)?.name ?? 'this exercise';
    if (logged > 0) {
      const ok = await confirmAsync(`Remove ${name}?`, `Its ${logged} logged ${logged === 1 ? 'set' : 'sets'} in this workout will be deleted.`, 'Remove');
      if (!ok) return;
    }
    setExercises.mutate({ sessionId: session.id, exerciseIds: order.filter((x) => x !== exerciseId), removeSetsOf: logged > 0 ? exerciseId : undefined });
  };

  const onFinish = async () => {
    if (sets.length === 0) {
      const ok = await confirmAsync('No sets logged', 'Tick at least one set to finish, or discard this workout.', 'Discard workout');
      if (ok) discard.mutate(session.id, { onSuccess: () => router.back() });
      return;
    }
    const ok = await confirmAsync(
      'Finish workout?',
      `${sets.length} ${sets.length === 1 ? 'set' : 'sets'} logged. Sets you didn’t tick are not saved.`,
      'Finish',
      { destructive: false },
    );
    if (!ok) return;
    finish.mutate(session.id, {
      onSuccess: () => {
        haptic('done');
        router.replace({ pathname: '/training/history/[id]', params: { id: session.id } });
      },
    });
  };

  const onDiscard = async () => {
    const ok = await confirmAsync(
      'Discard workout?',
      sets.length > 0 ? `All ${sets.length} logged ${sets.length === 1 ? 'set' : 'sets'} will be deleted.` : 'Nothing has been logged yet.',
      'Discard',
    );
    if (ok) discard.mutate(session.id, { onSuccess: () => router.back() });
  };

  const error = setExercises.error ?? finish.error ?? discard.error;

  return (
    <Screen footer={rest ? <RestTimer rest={rest} onChange={setRest} /> : undefined}>
      <ScreenHeader
        title={session.name}
        back
        right={<Button label="Finish" size="md" fullWidth={false} onPress={() => void onFinish()} loading={finish.isPending} />}
      />
      <View style={styles.summary}>
        <ElapsedClock startedAt={session.started_at} />
        <Text variant="subhead" color="textSecondary">
          {sets.length} {sets.length === 1 ? 'set' : 'sets'} logged
        </Text>
      </View>
      {error ? <Notice message={friendlyError(error)} /> : null}

      {order.length === 0 ? (
        <EmptyState icon="dumbbell" title="Add your first exercise" message="Pick exercises from the library. You can add more at any time." />
      ) : (
        order.map((exerciseId) => (
          <ExerciseBlock
            key={exerciseId}
            sessionId={session.id}
            exercise={exercises.map.get(exerciseId)}
            exerciseId={exerciseId}
            logged={grouped.get(exerciseId) ?? []}
            previous={prevMap.get(exerciseId) ?? []}
            target={targets.get(exerciseId)}
            progression={progression.suggestions.get(exerciseId)}
            units={units}
            onLogged={(restSeconds) => startRest(restSeconds)}
            onRemove={() => void removeExercise(exerciseId)}
            onOpen={() => router.push({ pathname: '/training/exercise/[id]', params: { id: exerciseId } })}
          />
        ))
      )}

      <Button label="Add exercise" icon="plus" variant="secondary" onPress={() => void addExercises()} loading={setExercises.isPending} />
      <Button label="Discard workout" icon="trash" variant="destructive" onPress={() => void onDiscard()} loading={discard.isPending} />
    </Screen>
  );
}

/** Time since the workout started, updated every second. */
function ElapsedClock({ startedAt }: { startedAt: string }) {
  const now = useNow(1000);
  return (
    <Text variant="metric" accessibilityLabel={`Elapsed time ${formatClock((now - Date.parse(startedAt)) / 1000)}`}>
      {formatClock((now - Date.parse(startedAt)) / 1000)}
    </Text>
  );
}

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

function RestTimer({ rest, onChange }: { rest: Rest; onChange: (r: Rest | null) => void }) {
  const now = useNow(250);
  const left = Math.max(0, Math.ceil((rest.endsAt - now) / 1000));
  const done = left === 0;

  useEffect(() => {
    if (!done) return;
    haptic('done');
    const t = setTimeout(() => onChange(null), 2500);
    return () => clearTimeout(t);
  }, [done, onChange]);

  const adjust = (delta: number) => {
    const endsAt = Math.max(Date.now(), rest.endsAt + delta * 1000);
    onChange({ endsAt, total: Math.max(rest.total + delta, 1) });
  };
  const progress = Math.min(1, left / rest.total);

  return (
    <View accessibilityLiveRegion="polite">
      <View style={styles.restRow}>
        <View style={styles.flex}>
          <Text variant="caption" color="textMuted">
            {done ? 'Rest over' : 'Rest'}
          </Text>
          <Text variant="metric" color={done ? 'success' : 'accentLight'}>
            {done ? 'Next set' : formatClock(left)}
          </Text>
        </View>
        <SmallButton label="−15 s" onPress={() => adjust(-15)} />
        <SmallButton label="+15 s" onPress={() => adjust(15)} />
        <SmallButton label="Skip" onPress={() => onChange(null)} />
      </View>
      <View style={styles.restTrack}>
        <View style={[styles.restFill, { width: `${progress * 100}%` }]} />
      </View>
    </View>
  );
}

function SmallButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.small, pressed && styles.smallPressed]}>
      <Text variant="subhead">{label}</Text>
    </Pressable>
  );
}

type BlockProps = {
  sessionId: string;
  exerciseId: string;
  exercise: ExerciseRow | undefined;
  logged: WorkoutSetRow[];
  previous: WorkoutSetRow[];
  target: WorkoutPlanExerciseRow | undefined;
  /** Premium: what to do this time, from earlier workouts. */
  progression: Suggestion | undefined;
  units: UnitSystem;
  onLogged: (restSeconds: number) => void;
  onRemove: () => void;
  onOpen: () => void;
};

type Inputs = Record<number, { weight: string; reps: string }>;

function ExerciseBlock({ sessionId, exerciseId, exercise, logged, previous, target, progression, units, onLogged, onRemove, onOpen }: BlockProps) {
  const logSet = useLogSet();
  const deleteSet = useDeleteSet();
  const [extraRows, setExtraRows] = useState(0);
  const [inputs, setInputs] = useState<Inputs>({});
  const [rowError, setRowError] = useState<{ row: number; message: string } | null>(null);

  const baseRows = target?.target_sets ?? DEFAULT_ROWS;
  const rows = Math.max(nextSetIndex(logged), baseRows) + extraRows;
  const byIndex = new Map(logged.map((s) => [s.set_index, s]));
  const name = exercise?.name ?? 'Exercise';
  const unit = weightUnit(units);
  // Bodyweight exercises may be logged without a weight; others need one (typed or suggested).
  const bodyweight = exercise?.equipment === 'bodyweight';

  const planned = progression ? suggestedSet(progression) : null;

  /**
   * What an empty row will save. With a progression suggestion (Premium): this workout's
   * previous set if one is logged, else the suggested weight and reps. Otherwise: the same set
   * last workout, else this workout's previous set, else last workout's final set, else the
   * plan's target.
   */
  const suggestion = (row: number) => {
    if (planned) {
      const earlierToday = [...logged].filter((s) => s.set_index < row).pop();
      if (earlierToday) return { weightKg: Number(earlierToday.weight_kg), reps: earlierToday.reps };
      return planned;
    }
    const prev = previous[row];
    if (prev) return { weightKg: Number(prev.weight_kg), reps: prev.reps };
    const earlier = [...logged].filter((s) => s.set_index < row).pop() ?? previous[previous.length - 1];
    if (earlier) return { weightKg: Number(earlier.weight_kg), reps: earlier.reps };
    if (target) return { weightKg: target.target_weight_kg !== null ? Number(target.target_weight_kg) : null, reps: target.rep_max };
    return { weightKg: null, reps: null };
  };

  const setInput = (row: number, patch: Partial<{ weight: string; reps: string }>) => {
    setInputs((all) => ({ ...all, [row]: { weight: '', reps: '', ...all[row], ...patch } }));
    if (rowError?.row === row) setRowError(null);
  };

  const toggle = (row: number) => {
    const existing = byIndex.get(row);
    if (existing) {
      // Un-tick: delete the set and put its values back in the inputs so they can be corrected.
      setInput(row, { weight: kgToWeightInput(Number(existing.weight_kg), units), reps: String(existing.reps) });
      deleteSet.mutate(existing);
      return;
    }
    const typed = inputs[row] ?? { weight: '', reps: '' };
    const hint = suggestion(row);
    const weightKg =
      typed.weight.trim() !== '' ? weightInputToKg(typed.weight, units) : hint.weightKg !== null ? hint.weightKg : bodyweight ? 0 : undefined;
    const repsNumber = typed.reps.trim() !== '' ? parseNumber(typed.reps) : hint.reps;
    if (weightKg === undefined) return setRowError({ row, message: `Enter the weight in ${unit} (0 if you used none).` });
    if (weightKg === null) return setRowError({ row, message: `Weight: a number from 0 to ${units === 'imperial' ? '2200 lb' : '1000 kg'}.` });
    if (repsNumber === null || !Number.isInteger(repsNumber) || repsNumber < 1 || repsNumber > 200) {
      return setRowError({ row, message: 'Reps: a whole number from 1 to 200.' });
    }
    haptic('success');
    Keyboard.dismiss();
    logSet.mutate(
      { sessionId, exerciseId, setIndex: row, reps: repsNumber, weightKg },
      { onSuccess: () => onLogged(target?.rest_seconds ?? DEFAULT_REST) },
    );
  };

  const busyRow = logSet.isPending ? logSet.variables?.setIndex : deleteSet.isPending ? deleteSet.variables?.id : undefined;
  const error = logSet.error ?? deleteSet.error;

  return (
    <Card padding="md">
      <View style={styles.blockHead}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${name}, open instructions and progress`} onPress={onOpen} style={styles.flex}>
          <Text variant="headline" color="accentLight" numberOfLines={2}>
            {name}
          </Text>
          <Text variant="footnote" color="textMuted">
            {target ? `Target ${target.target_sets} × ${formatRepRange(target.rep_min, target.rep_max)} · ${target.rest_seconds} s rest` : `Rest ${DEFAULT_REST} s`}
            {exercise?.is_unilateral ? ' · reps per side' : ''}
          </Text>
        </Pressable>
        <IconButton icon="trash" label={`Remove ${name} from this workout`} onPress={onRemove} />
      </View>
      {progression && target ? <ProgressionNote suggestion={progression} target={target} units={units} /> : null}

      <View style={[styles.row, styles.headRow]}>
        <Text variant="caption" color="textMuted" style={styles.colSet}>
          SET
        </Text>
        <Text variant="caption" color="textMuted" style={styles.colPrev}>
          PREVIOUS
        </Text>
        <Text variant="caption" color="textMuted" style={styles.colWeight} align="center">
          {unit.toUpperCase()}
        </Text>
        <Text variant="caption" color="textMuted" style={styles.colReps} align="center">
          REPS
        </Text>
        <View style={styles.colCheck} />
      </View>

      {Array.from({ length: rows }, (_, row) => {
        const done = byIndex.get(row);
        const prev = previous[row];
        const hint = suggestion(row);
        const typed = inputs[row];
        const busy = done ? busyRow === done.id : busyRow === row;
        return (
          <View key={row}>
            <View style={[styles.row, done && styles.rowDone]}>
              <Text variant="numeric" color={done ? 'accentLight' : 'textSecondary'} style={styles.colSet}>
                {row + 1}
              </Text>
              <Text variant="footnote" color="textMuted" numberOfLines={1} style={styles.colPrev}>
                {prev ? formatSet(Number(prev.weight_kg), prev.reps, units) : '—'}
              </Text>
              <SetInput
                label={`Set ${row + 1} weight in ${unit}`}
                value={done ? kgToWeightInput(Number(done.weight_kg), units) : (typed?.weight ?? '')}
                placeholder={hint.weightKg !== null ? kgToWeightInput(hint.weightKg, units) : bodyweight ? '0' : '–'}
                onChange={(weight) => setInput(row, { weight })}
                editable={!done}
                keyboardType="decimal-pad"
                style={styles.colWeight}
              />
              <SetInput
                label={`Set ${row + 1} reps`}
                value={done ? String(done.reps) : (typed?.reps ?? '')}
                placeholder={hint.reps !== null ? String(hint.reps) : '–'}
                onChange={(reps) => setInput(row, { reps })}
                editable={!done}
                keyboardType="number-pad"
                style={styles.colReps}
              />
              <View style={styles.colCheck}>
                <IconButton
                  icon="check"
                  label={done ? `Set ${row + 1} done. Tap to undo` : `Log set ${row + 1}`}
                  active={!!done}
                  disabled={busy}
                  onPress={() => toggle(row)}
                />
              </View>
            </View>
            {rowError?.row === row ? (
              <Text variant="footnote" color="danger" style={styles.rowError}>
                {rowError.message}
              </Text>
            ) : null}
          </View>
        );
      })}

      {error ? (
        <View style={styles.blockError}>
          <Notice message={friendlyError(error)} />
        </View>
      ) : null}
      <Button label="Add set" icon="plus" variant="ghost" size="md" onPress={() => setExtraRows((n) => n + 1)} />
    </Card>
  );
}

type SetInputProps = {
  label: string;
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
  editable: boolean;
  keyboardType: 'decimal-pad' | 'number-pad';
  style: object;
};

function SetInput({ label, value, placeholder, onChange, editable, keyboardType, style }: SetInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      accessibilityLabel={label}
      value={value}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      onChangeText={onChange}
      editable={editable}
      keyboardType={keyboardType}
      selectTextOnFocus
      maxLength={6}
      selectionColor={colors.accent}
      cursorColor={colors.accent}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.input, style, focused && styles.inputFocused, !editable && styles.inputDone]}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  summary: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  blockHead: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.md },
  headRow: { paddingVertical: 0 },
  rowDone: { backgroundColor: colors.accentSubtle },
  colSet: { width: 28, textAlign: 'center' },
  colPrev: { flex: 1, minWidth: 0 },
  colWeight: { width: 68 },
  colReps: { width: 54 },
  colCheck: { width: 38, alignItems: 'center' },
  input: {
    ...typography.numeric,
    ...webNoOutline,
    height: 38,
    minWidth: 0,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceInset,
    color: colors.text,
    textAlign: 'center',
    paddingHorizontal: spacing.xs,
  },
  inputFocused: { borderColor: colors.accent },
  inputDone: { backgroundColor: colors.transparent, borderColor: colors.transparent },
  rowError: { marginLeft: 36, marginBottom: spacing.xs },
  blockError: { marginVertical: spacing.sm },
  restRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  restTrack: { height: 4, borderRadius: 2, backgroundColor: colors.track, marginTop: spacing.sm, overflow: 'hidden' },
  restFill: { height: 4, backgroundColor: colors.accent },
  small: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallPressed: { backgroundColor: colors.surfacePressed },
});
