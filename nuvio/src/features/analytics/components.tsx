import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { formatWeight, type UnitSystem } from '@/features/profile/units';
import { colors, radius, spacing } from '@/theme';

import { formatChange, type Bucket, type LiftRow, type MuscleShare } from './derive';

/** How many bars to skip between labels so they don't crowd: week and quarter labels are wider. */
export function labelEveryFor(bucket: Bucket, bars: number): number {
  const fit = bucket === 'week' || bucket === 'quarter' ? 4 : 7;
  return Math.max(1, Math.ceil(bars / fit));
}

export function Loading() {
  return (
    <Card>
      <Skeleton height={30} width="45%" />
      <Skeleton height={90} style={styles.gapTop} />
    </Card>
  );
}

export function Stat({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="caption" color="textSecondary">
        {label}
      </Text>
      <Text variant="headline">{value}</Text>
      {detail ? (
        <Text variant="caption" color="textMuted">
          {detail}
        </Text>
      ) : null}
    </View>
  );
}

export function Stats({ children }: { children: React.ReactNode }) {
  return <View style={[styles.stats, styles.gapTop]}>{children}</View>;
}

/** "+12% vs previous 13 weeks". Nothing when there is nothing to compare with. */
export function ChangeBadge({ pct, against }: { pct: number | null; against: string }) {
  const label = formatChange(pct);
  if (label === null) return null;
  return <Badge label={`${label} vs ${against}`} tone={pct !== null && pct > 0 ? 'success' : 'neutral'} />;
}

/** Share of working sets per muscle as thin bars. */
export function MuscleBars({ shares }: { shares: readonly MuscleShare[] }) {
  return (
    <View style={styles.bars}>
      {shares.map((m) => (
        <View
          key={m.muscle}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`${m.label}: ${m.sets} sets, ${m.pct}%`}
          accessibilityValue={{ min: 0, max: 100, now: m.pct }}
        >
          <View style={styles.barHead}>
            <Text variant="subhead">{m.label}</Text>
            <Text variant="caption" color="textSecondary">
              {`${m.sets} ${m.sets === 1 ? 'set' : 'sets'} · ${m.pct}%`}
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.max(m.pct, 2)}%` }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** One exercise: name on the left, a figure and an optional badge on the right. */
export function LiftLine({ lift, detail, right }: { lift: Pick<LiftRow, 'name'>; detail: string; right?: React.ReactNode }) {
  return (
    <View style={styles.line}>
      <View style={styles.flex}>
        <Text variant="bodyMedium" numberOfLines={1}>
          {lift.name}
        </Text>
        <Text variant="footnote" color="textSecondary">
          {detail}
        </Text>
      </View>
      {right}
    </View>
  );
}

export const e1rm = (kg: number, units: UnitSystem) => formatWeight(kg, units);

export const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, gap: 2 },
  gapTop: { marginTop: spacing.md },
  gapTopSm: { marginTop: spacing.sm },
  flex: { flex: 1 },
  bars: { gap: spacing.md },
  barHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  track: { height: 6, borderRadius: radius.pill, backgroundColor: colors.surfacePressed, overflow: 'hidden' },
  fill: { height: 6, borderRadius: radius.pill, backgroundColor: colors.accent },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
});
