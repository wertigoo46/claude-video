import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import { Text } from '@/components/ui/Text';
import { colors, spacing } from '@/theme';

import { linePoints, toPath } from './geometry';

type LineChartProps = {
  values: readonly number[];
  labels?: readonly string[];
  height?: number;
  color?: string;
  accessibilityLabel: string;
};

/** Trend line with soft fill, used for body weight. Measures its own width. */
export function LineChart({ values, labels, height = 140, color = colors.accent, accessibilityLabel }: LineChartProps) {
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));
  const points = width > 0 ? linePoints(values, width, height, 10) : [];
  const line = toPath(points);
  const last = points[points.length - 1];
  const first = points[0];
  const area = first && last ? `${line} L${last.x} ${height} L${first.x} ${height} Z` : '';

  return (
    <View onLayout={onLayout} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Svg width="100%" height={height}>
        <Defs>
          <LinearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.28} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <Line key={f} x1={0} x2={width} y1={height * f} y2={height * f} stroke={colors.border} strokeDasharray="2 6" />
        ))}
        {area ? <Path d={area} fill="url(#lineFill)" /> : null}
        {line ? <Path d={line} stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" /> : null}
        {points.map((p, i) => (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i === points.length - 1 ? 4.5 : 3}
            fill={i === points.length - 1 ? color : colors.surface}
            stroke={color}
            strokeWidth={1.5}
          />
        ))}
      </Svg>
      {labels ? (
        <View style={styles.labels}>
          {labels.map((l) => (
            <Text key={l} variant="caption" color="textMuted">
              {l}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs, paddingHorizontal: 4 },
});
