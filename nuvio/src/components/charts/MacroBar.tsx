import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { colors, radius, spacing } from '@/theme';

import { progressFraction } from './geometry';

type MacroBarProps = {
  label: string;
  value: number;
  target: number;
  unit?: string;
  color: string;
};

/** "Protein  98 / 150 g" with a thin bar underneath. */
export function MacroBar({ label, value, target, unit = 'g', color }: MacroBarProps) {
  const fraction = progressFraction(value, target);
  const over = value > target && target > 0;
  return (
    <View
      style={styles.wrapper}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${label}: ${Math.round(value)} of ${Math.round(target)} ${unit}`}
      accessibilityValue={{ min: 0, max: Math.round(target), now: Math.round(value) }}
    >
      <View style={styles.labels}>
        <View style={styles.labelLeft}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text variant="subhead" color="textSecondary">
            {label}
          </Text>
        </View>
        <Text variant="numeric" color={over ? 'warning' : 'text'}>
          {Math.round(value)}
          <Text variant="footnote" color="textMuted">
            {` / ${Math.round(target)} ${unit}`}
          </Text>
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${fraction * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  labels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  labelLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4 },
  track: { height: 6, borderRadius: radius.pill, backgroundColor: colors.track, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
