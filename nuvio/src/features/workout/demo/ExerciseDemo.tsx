import { useState } from 'react';
import { Image, type ImageSourcePropType, StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Text } from '@/components/ui/Text';
import { colors, radius, spacing } from '@/theme';
import type { ExerciseRow } from '@/types/database';

import { MUSCLE_LABELS } from '../derive';
import { EXERCISE_IMAGES } from './images';

/** Width / height of every exercise picture. */
export const IMAGE_ASPECT = 308 / 273;

/** Start and end pictures for a built-in exercise. Custom exercises have none. */
export function exerciseImages(exercise: Pick<ExerciseRow, 'name' | 'owner_id'>) {
  if (exercise.owner_id !== null) return null;
  return EXERCISE_IMAGES[exercise.name.toLowerCase()] ?? null;
}

type Mode = 'both' | 'start' | 'end';
const MODES = [
  { value: 'both', label: 'Both' },
  { value: 'start', label: 'Start' },
  { value: 'end', label: 'End' },
] as const;

/**
 * Illustrated start and end position of a built-in exercise, side by side, or one of them large.
 * The main muscle glows gold in the pictures.
 */
export function ExerciseDemo({ exercise }: { exercise: ExerciseRow }) {
  const [mode, setMode] = useState<Mode>('both');
  const images = exerciseImages(exercise);
  if (!images) return null;
  const muscle = MUSCLE_LABELS[exercise.primary_muscle].toLowerCase();

  return (
    <Card>
      {mode === 'both' ? (
        <View style={styles.pair}>
          <Frame step={1} label="Start" source={images.start} name={exercise.name} />
          <Frame step={2} label="End" source={images.end} name={exercise.name} />
        </View>
      ) : (
        <Frame
          step={mode === 'start' ? 1 : 2}
          label={mode === 'start' ? 'Start' : 'End'}
          source={mode === 'start' ? images.start : images.end}
          name={exercise.name}
        />
      )}
      <View style={styles.legend}>
        <View style={styles.dot} />
        <Text variant="footnote" color="textSecondary" style={styles.flex}>
          Gold glow shows the main muscle: {muscle}
        </Text>
      </View>
      <SegmentedControl options={MODES} value={mode} onChange={setMode} accessibilityLabel="Picture view" />
    </Card>
  );
}

function Frame({ step, label, source, name }: { step: number; label: string; source: ImageSourcePropType; name: string }) {
  return (
    <View style={styles.frame}>
      <View style={styles.box}>
        <Image
          source={source}
          style={styles.image}
          resizeMode="cover"
          accessible
          accessibilityRole="image"
          accessibilityLabel={`${name}, ${label.toLowerCase()} position`}
        />
      </View>
      <View style={styles.caption}>
        <Text variant="headline" color="accent">
          {step}
        </Text>
        <Text variant="subhead">{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: spacing.sm },
  frame: { flex: 1 },
  box: {
    width: '100%',
    aspectRatio: IMAGE_ASPECT,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.bg,
  },
  image: { width: '100%', height: '100%' },
  caption: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs, marginTop: spacing.sm },
  legend: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md, marginBottom: spacing.md },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  flex: { flex: 1 },
});
