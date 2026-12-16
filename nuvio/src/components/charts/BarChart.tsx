import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { colors, radius, spacing } from '@/theme';

import { barHeights, labelGroups } from './geometry';

type Bar = { label: string; value: number };

type BarChartProps = {
  data: readonly Bar[];
  height?: number;
  /** Index of the bar to highlight in gold (e.g. today). Others are neutral. */
  highlightIndex?: number;
  /** Optional target drawn as a dashed line. */
  target?: number;
  /** Label only every n-th bar (counted from the first), for charts with many bars. Default 1. */
  labelEvery?: number;
  accessibilityLabel: string;
};

export function BarChart({ data, height = 120, highlightIndex, target, labelEvery = 1, accessibilityLabel }: BarChartProps) {
  const max = Math.max(target ?? 0, ...data.map((d) => d.value));
  const heights = barHeights(
    data.map((d) => d.value),
    height,
    max,
  );
  const targetY = target && max > 0 ? height - (target / max) * height : null;

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={[styles.plot, { height }]}>
        {targetY !== null ? <View style={[styles.target, { top: targetY }]} /> : null}
        {data.map((d, i) => (
          <View key={i} style={styles.column}>
            <View
              style={[
                styles.bar,
                { height: Math.max(heights[i] ?? 0, 3) },
                { backgroundColor: i === highlightIndex ? colors.accent : colors.surfacePressed },
              ]}
            />
          </View>
        ))}
      </View>
      {labelEvery > 1 ? (
        // Groups of `labelEvery` bars counted back from the newest, each labelled under its last
        // bar (so the newest bar always has a label). A short leftover group stays unlabelled.
        <View style={styles.labels}>
          {labelGroups(data.length, labelEvery).map(({ last, size }) => (
            <Text
              key={last}
              variant="caption"
              color={last === highlightIndex ? 'accentLight' : 'textMuted'}
              numberOfLines={1}
              style={[styles.groupLabel, { flex: size }]}
            >
              {size * 2 >= labelEvery ? data[last]!.label : ''}
            </Text>
          ))}
        </View>
      ) : (
        <View style={styles.labels}>
          {data.map((d, i) => (
            <Text key={i} variant="caption" color={i === highlightIndex ? 'accentLight' : 'textMuted'} style={styles.label}>
              {d.label}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  bar: { width: '70%', maxWidth: 22, borderRadius: radius.sm },
  target: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.accentDark,
  },
  labels: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  label: { flex: 1, textAlign: 'center' },
  groupLabel: { textAlign: 'right' },
});
