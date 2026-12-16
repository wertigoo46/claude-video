import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChipGroup, ChoiceList } from '@/components/ui/ChoiceList';
import { Notice } from '@/components/ui/Feedback';
import { IconButton } from '@/components/ui/IconButton';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { EXPERIENCE_OPTIONS, GOAL_OPTIONS, labelFor } from '@/features/profile/options';
import { useProfile } from '@/features/profile/api';
import { useSaveProgram } from '@/features/program/api';
import {
  dayMinutes,
  DAYS_CHOICES,
  defaultProgramName,
  EQUIPMENT_CHOICES,
  generateProgram,
  missingExercises,
  MINUTES_CHOICES,
  ProgramError,
  suggestedWeek,
  swapExercise,
  type LibraryExercise,
  type ProgramDraft,
  type ProgramEquipment,
  type ProgramSettings,
  type SessionMinutes,
} from '@/features/program/generate';
import { PremiumGate } from '@/features/subscription/components';
import { useExercises } from '@/features/workout/api';
import { CardError } from '@/features/workout/components';
import { EQUIPMENT_LABELS, formatPlanItem } from '@/features/workout/derive';
import { spacing } from '@/theme';
import type { ExperienceLevel, GoalType } from '@/features/profile/targets';

const DAY_OPTIONS = DAYS_CHOICES.map((d) => ({ value: String(d), label: `${d} days` }));
const MINUTE_OPTIONS = MINUTES_CHOICES.map((m) => ({ value: String(m), label: `${m} min` }));

/** Premium: build a weekly programme from the exercise library. */
export default function NewProgramScreen() {
  return (
    <PremiumGate
      title="Personalised programmes"
      description="NUVIO builds a weekly programme from your goal, experience, training days, session length and equipment."
    >
      <Builder />
    </PremiumGate>
  );
}

function Builder() {
  const router = useRouter();
  const profile = useProfile();
  const exercises = useExercises();
  const goal = profile.data?.goal ?? null;

  if (profile.isError || exercises.isError) {
    return (
      <Shell>
        <CardError error={profile.error ?? exercises.error} onRetry={() => void Promise.all([profile.refetch(), exercises.refetch()])} />
      </Shell>
    );
  }
  if (profile.isPending || exercises.isPending) {
    return (
      <Shell>
        <Card>
          <Skeleton height={20} width="60%" />
          <Skeleton height={14} style={styles.gapSm} />
        </Card>
      </Shell>
    );
  }
  if (!goal) {
    return (
      <Shell>
        <Card>
          <EmptyState
            icon="dumbbell"
            title="Set your goal first"
            message="Programmes follow your goal and experience level."
            action={{ label: 'Set goal', onPress: () => router.push('/settings/goal') }}
          />
        </Card>
      </Shell>
    );
  }
  const library = exercises.data.filter((e) => e.owner_id === null).map((e): LibraryExercise => ({ id: e.id, name: e.name, equipment: e.equipment }));
  return <BuilderForm library={library} goal={goal.goal_type} experience={goal.experience_level} />;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <Screen>
      <ScreenHeader title="New programme" back />
      {children}
    </Screen>
  );
}

function BuilderForm({ library, goal, experience }: { library: LibraryExercise[]; goal: GoalType; experience: ExperienceLevel }) {
  const router = useRouter();
  const save = useSaveProgram();
  const [days, setDays] = useState('3');
  const [minutes, setMinutes] = useState('60');
  const [equipment, setEquipment] = useState<ProgramEquipment>('gym');
  const [draft, setDraft] = useState<ProgramDraft | null>(null);
  const [settings, setSettings] = useState<ProgramSettings | null>(null);
  const [dayIndex, setDayIndex] = useState(0);
  const [name, setName] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const missing = missingExercises(library);

  const build = () => {
    const next: ProgramSettings = { goal, experience, daysPerWeek: Number(days), minutes: Number(minutes) as SessionMinutes, equipment };
    try {
      setDraft(generateProgram(library, next));
      setSettings(next);
      setDayIndex(0);
      setName(defaultProgramName(next));
      setProblem(null);
      save.reset();
    } catch (e) {
      setDraft(null);
      setProblem(e instanceof ProgramError ? e.message : friendlyError(e));
    }
  };

  const swap = (itemIndex: number) => {
    if (!draft || !settings) return;
    const next = swapExercise(library, settings, draft, dayIndex, itemIndex);
    if (next) setDraft(next);
  };

  const onSave = () => {
    if (!draft || !settings) return;
    const trimmed = name.trim();
    if (!trimmed) return setProblem('Give the programme a name.');
    setProblem(null);
    save.mutate({ name: trimmed, settings, draft }, { onSuccess: (id) => router.replace({ pathname: '/programs/[id]', params: { id } }) });
  };

  const day = draft?.days[dayIndex];
  const changed = !!settings && (String(settings.daysPerWeek) !== days || String(settings.minutes) !== minutes || settings.equipment !== equipment);

  return (
    <Screen
      footer={
        draft ? (
          <>
            {save.isError ? <Notice message={friendlyError(save.error)} /> : null}
            <Button label="Save programme" icon="check" onPress={onSave} loading={save.isPending} />
          </>
        ) : undefined
      }
    >
      <ScreenHeader title="New programme" subtitle="Built from the NUVIO exercise library" back />

      <Card>
        <Text variant="subhead" color="textSecondary">
          From your goal
        </Text>
        <Text variant="headline" style={styles.gapXs}>
          {`${labelFor(GOAL_OPTIONS, goal)} · ${labelFor(EXPERIENCE_OPTIONS, experience)}`}
        </Text>
        <Text variant="footnote" color="textMuted" style={styles.gapXs}>
          Change them in Profile → Goal and activity.
        </Text>
      </Card>

      <Field label="Training days a week">
        <SegmentedControl options={DAY_OPTIONS} value={days} onChange={setDays} accessibilityLabel="Training days a week" />
      </Field>
      <Field label="Time per workout">
        <SegmentedControl options={MINUTE_OPTIONS} value={minutes} onChange={setMinutes} accessibilityLabel="Time per workout" />
      </Field>
      <Field label="Equipment">
        <ChoiceList options={EQUIPMENT_CHOICES} value={equipment} onChange={setEquipment} accessibilityLabel="Equipment" />
      </Field>

      {missing.length > 0 ? (
        <Notice
          tone="info"
          message={`${missing.length} library ${missing.length === 1 ? 'exercise is' : 'exercises are'} missing, so some choices are left out. Run the workouts migration again to restore them.`}
        />
      ) : null}
      {problem ? <Notice message={problem} /> : null}

      <Button
        label={draft ? (changed ? 'Rebuild with these choices' : 'Rebuild programme') : 'Build programme'}
        icon="sparkle"
        variant={draft && !changed ? 'secondary' : 'primary'}
        onPress={build}
      />

      {draft && day && settings ? (
        <>
          <SectionTitle>Your week</SectionTitle>
          <Text variant="callout" color="textSecondary">
            {`Suggested days: ${suggestedWeek(settings.daysPerWeek).join(' · ')}. Train the days in order; if you miss one, just do the next.`}
          </Text>
          <ChipGroup
            options={draft.days.map((d, i) => ({ value: String(i), title: `${i + 1}. ${d.name}` }))}
            value={String(dayIndex)}
            onChange={(v) => setDayIndex(Number(v))}
            accessibilityLabel="Day"
          />
          <Card>
            <View style={styles.head}>
              <Text variant="title3" style={styles.flex}>
                {day.name}
              </Text>
              <Badge label={`about ${dayMinutes(day)} min`} />
            </View>
            {day.items.map((item, i) => (
              <View key={`${item.exercise.id}-${i}`} style={styles.item}>
                <Text variant="numeric" color="accentLight" style={styles.number}>
                  {i + 1}
                </Text>
                <View style={styles.flex}>
                  <Text variant="headline">{item.exercise.name}</Text>
                  <Text variant="footnote" color="textSecondary">
                    {`${formatPlanItem(item)} · ${EQUIPMENT_LABELS[item.exercise.equipment]}`}
                  </Text>
                </View>
                <IconButton icon="swap" label={`Swap ${item.exercise.name}`} onPress={() => swap(i)} />
              </View>
            ))}
          </Card>
          <Text variant="footnote" color="textMuted">
            Swap changes an exercise for another one that trains the same movement. After saving, every day is a workout plan you can
            also edit like any other.
          </Text>
          <SectionTitle>Save</SectionTitle>
          <TextField label="Programme name" value={name} onChangeText={setName} maxLength={80} />
        </>
      ) : null}
    </Screen>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text variant="subhead" color="textSecondary">
        {label}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  gapXs: { marginTop: 2 },
  gapSm: { marginTop: spacing.sm },
  field: { gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  flex: { flex: 1 },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  number: { width: 22 },
});
