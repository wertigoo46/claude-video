import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { MacroBar } from '@/components/charts/MacroBar';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { formatKcal, formatMacros, formatServing, MEAL_LABELS, type Macros } from '@/features/nutrition/derive';
import { formatInt } from '@/lib/format';
import { colors, spacing } from '@/theme';
import type { MealType } from '@/types/database';

import { percentOff } from './generate';

export type MealCardFood = { key: string; name: string; servings: number; serving_label: string | null; calories: number };

/** One planned meal: what to eat, how much, and its totals. */
export function MealCard({
  meal,
  title,
  foods,
  totals,
  action,
}: {
  meal: MealType;
  title: string;
  foods: readonly MealCardFood[];
  totals: Macros;
  action?: ReactNode;
}) {
  return (
    <Card>
      <View style={styles.head}>
        <Text variant="overline" color="accentLight" style={styles.flex}>
          {MEAL_LABELS[meal]}
        </Text>
        <Text variant="subhead">{formatKcal(totals.calories)}</Text>
      </View>
      <Text variant="headline" style={styles.gapXs}>
        {title}
      </Text>
      <View style={styles.foods}>
        {foods.map((f) => (
          <View key={f.key} style={styles.food}>
            <View style={styles.dot} />
            <Text variant="footnote" color="textSecondary" style={styles.flex}>
              {f.name} · {formatServing(f.servings, f.serving_label)}
            </Text>
            <Text variant="footnote" color="textMuted">
              {Math.round(f.calories)}
            </Text>
          </View>
        ))}
      </View>
      <Text variant="caption" color="textMuted" style={styles.gapSm}>
        {formatMacros(totals)}
      </Text>
      {action ? <View style={styles.gapSm}>{action}</View> : null}
    </Card>
  );
}

/** A day's totals against the targets. Carbs and fat bars only when their targets are known. */
export function DayTotalsCard({ totals, targets }: { totals: Macros; targets: { calories: number; protein_g: number; carbs_g?: number; fat_g?: number } }) {
  const off = percentOff(totals.calories, targets.calories);
  return (
    <Card variant="accent">
      <View style={styles.head}>
        <View style={styles.flex}>
          <Text variant="metric">{formatInt(Math.round(totals.calories))}</Text>
          <Text variant="caption" color="textSecondary">
            kcal planned · target {formatInt(targets.calories)}
          </Text>
        </View>
        <Badge label={off === 0 ? 'On target' : `${off > 0 ? '+' : '−'}${Math.abs(off)}% vs target`} tone={Math.abs(off) <= 5 ? 'success' : 'neutral'} />
      </View>
      <View style={styles.macros}>
        <MacroBar label="Protein" value={totals.protein_g} target={targets.protein_g} color={colors.protein} />
        {targets.carbs_g ? <MacroBar label="Carbs" value={totals.carbs_g} target={targets.carbs_g} color={colors.carbs} /> : null}
        {targets.fat_g ? <MacroBar label="Fat" value={totals.fat_g} target={targets.fat_g} color={colors.fat} /> : null}
      </View>
    </Card>
  );
}

/** Honest label under every plan. */
export function PlanNote() {
  return (
    <Text variant="footnote" color="textMuted">
      Plans are built by NUVIO from its food library to fit your targets. Values are typical estimates, not medical advice; portions
      at stalls and at home vary.
    </Text>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  gapXs: { marginTop: 2 },
  gapSm: { marginTop: spacing.sm },
  foods: { marginTop: spacing.sm, gap: spacing.xs },
  food: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.accentDark },
  macros: { marginTop: spacing.md, gap: spacing.sm },
});
