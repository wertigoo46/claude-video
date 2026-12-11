import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChoiceList';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { useCreateExercise } from '@/features/workout/api';
import { EQUIPMENT_OPTIONS, MUSCLE_OPTIONS } from '@/features/workout/derive';
import { spacing } from '@/theme';
import type { Equipment, MuscleGroup } from '@/types/database';

/** Adds an exercise that only this user can see. */
export default function NewExerciseScreen() {
  const router = useRouter();
  const create = useCreateExercise();
  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | null>(null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [sides, setSides] = useState<'both' | 'one'>('both');
  const [errors, setErrors] = useState<{ name?: string; muscle?: string; equipment?: string }>({});

  const onSave = () => {
    const trimmed = name.trim();
    const next = {
      name: trimmed.length < 2 ? 'Use at least 2 characters.' : trimmed.length > 80 ? 'Use 80 characters or fewer.' : undefined,
      muscle: muscle ? undefined : 'Choose the main muscle it works.',
      equipment: equipment ? undefined : 'Choose the equipment.',
    };
    setErrors(next);
    if (next.name || next.muscle || next.equipment || !muscle || !equipment) return;
    create.mutate(
      { name: trimmed, primaryMuscle: muscle, equipment, isUnilateral: sides === 'one' },
      { onSuccess: () => router.back() },
    );
  };

  return (
    <Screen
      footer={
        <>
          {create.isError ? <Notice message={friendlyError(create.error)} /> : null}
          <Button label="Save exercise" icon="check" onPress={onSave} loading={create.isPending} />
        </>
      }
    >
      <ScreenHeader title="New exercise" back />
      <Text variant="callout" color="textSecondary">
        Custom exercises are private to you. You can use them in plans and workouts like any other.
      </Text>
      <TextField
        label="Name"
        placeholder="e.g. Machine Shoulder Press"
        value={name}
        onChangeText={(t) => {
          setName(t);
          setErrors((e) => ({ ...e, name: undefined }));
        }}
        error={errors.name}
        maxLength={80}
        autoCapitalize="words"
      />
      <Field label="Main muscle" error={errors.muscle}>
        <ChipGroup
          options={MUSCLE_OPTIONS}
          value={muscle}
          onChange={(m) => {
            setMuscle(m);
            setErrors((e) => ({ ...e, muscle: undefined }));
          }}
          accessibilityLabel="Main muscle"
        />
      </Field>
      <Field label="Equipment" error={errors.equipment}>
        <ChipGroup
          options={EQUIPMENT_OPTIONS}
          value={equipment}
          onChange={(v) => {
            setEquipment(v);
            setErrors((e) => ({ ...e, equipment: undefined }));
          }}
          accessibilityLabel="Equipment"
        />
      </Field>
      <Field label="Done with">
        <SegmentedControl
          options={[
            { value: 'both', label: 'Both sides together' },
            { value: 'one', label: 'One side at a time' },
          ]}
          value={sides}
          onChange={setSides}
          accessibilityLabel="Done with"
        />
      </Field>
    </Screen>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text variant="subhead" color="textSecondary">
        {label}
      </Text>
      {children}
      {error ? (
        <Text variant="footnote" color="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
});
