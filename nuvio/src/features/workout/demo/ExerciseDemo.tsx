import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { Card } from '@/components/ui/Card';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Text } from '@/components/ui/Text';
import { colors, spacing } from '@/theme';
import type { ExerciseRow } from '@/types/database';

import { MUSCLE_LABELS } from '../derive';
import { cycleProgress, demoViewBox, FLOOR_Y, framePrims, type Demo, type Role } from './geometry';
import { demoFor } from './library';

const PERIOD_MS = 3400;

const ROLE_COLOR: Record<Role, string> = {
  near: colors.text,
  far: colors.textMuted,
  muscle: colors.accent,
  muscleFar: colors.accentDark,
  equipment: colors.textSecondary,
  plate: colors.surfaceRaised,
  bench: colors.borderStrong,
  cable: colors.textMuted,
  floor: colors.surfacePressed,
};

type Mode = 'moving' | 'start' | 'end';
const MODES = [
  { value: 'moving', label: 'Moving' },
  { value: 'start', label: 'Start' },
  { value: 'end', label: 'End' },
] as const;

/**
 * Animated figure showing how an exercise is done, for the built-in exercises. The main muscle
 * is drawn in gold. Respects the system "reduce motion" setting and stops when off screen.
 */
export function ExerciseDemo({ exercise }: { exercise: ExerciseRow }) {
  const demo = demoFor(exercise);
  if (!demo) return null;
  return <DemoCard demo={demo} name={exercise.name} muscle={MUSCLE_LABELS[exercise.primary_muscle]} />;
}

function DemoCard({ demo, name, muscle }: { demo: Demo; name: string; muscle: string }) {
  const [mode, setMode] = useState<Mode>('moving');
  const [focused, setFocused] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (alive && reduce) setMode('start');
    });
    return () => {
      alive = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  useEffect(() => {
    if (mode !== 'moving' || !focused) return;
    let frame = 0;
    let last = 0;
    const started = Date.now();
    const tick = () => {
      const now = Date.now();
      // ~30 frames a second is smooth for this drawing and kind to the battery.
      if (now - last >= 33) {
        last = now;
        setProgress(cycleProgress((now - started) / PERIOD_MS));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [mode, focused]);

  const vb = useMemo(() => demoViewBox(demo), [demo]);
  const k = mode === 'moving' ? progress : mode === 'start' ? 0 : 1;
  const prims = framePrims(demo, k);

  return (
    <Card>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Animated figure showing ${name}, ${mode === 'moving' ? 'moving between the start and end position' : `${mode} position`}. Main muscle highlighted: ${muscle.toLowerCase()}.`}
      >
        <Svg width="100%" height={220} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}>
          {demo.floor !== false ? (
            <Line x1={vb.x} x2={vb.x + vb.w} y1={FLOOR_Y + 1} y2={FLOOR_Y + 1} stroke={ROLE_COLOR.floor} strokeWidth={2} />
          ) : null}
          {prims.map((p, i) =>
            p.kind === 'line' ? (
              <Line key={i} x1={p.a.x} y1={p.a.y} x2={p.b.x} y2={p.b.y} stroke={ROLE_COLOR[p.role]} strokeWidth={p.w} strokeLinecap="round" />
            ) : (
              <Circle
                key={i}
                cx={p.c.x}
                cy={p.c.y}
                r={p.r}
                fill={ROLE_COLOR[p.role]}
                stroke={p.stroke ? ROLE_COLOR[p.stroke] : undefined}
                strokeWidth={p.sw}
              />
            ),
          )}
        </Svg>
      </View>
      <View style={styles.legend}>
        <View style={styles.dot} />
        <Text variant="footnote" color="textSecondary" style={styles.flex}>
          Gold shows the main muscle: {muscle.toLowerCase()}
        </Text>
      </View>
      <SegmentedControl options={MODES} value={mode} onChange={setMode} accessibilityLabel="Demo view" />
    </Card>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm, marginBottom: spacing.md },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  flex: { flex: 1 },
});
