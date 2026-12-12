import { StyleSheet, View } from 'react-native';

import { MacroBar } from '@/components/charts/MacroBar';
import { ProgressRing } from '@/components/charts/ProgressRing';
import { Card } from '@/components/ui/Card';
import { ChipGroup } from '@/components/ui/ChoiceList';
import { ListRow } from '@/components/ui/ListRow';
import { Text } from '@/components/ui/Text';
import { caloriesLeft } from '@/features/dashboard/derive';
import type { SavedTargets } from '@/features/profile/forms';
import { formatInt } from '@/lib/format';
import { colors, spacing } from '@/theme';
import type { FoodRow, MealType } from '@/types/database';

import { formatKcal, MEAL_TYPES, MEAL_LABELS, type Macros } from './derive';

/** Calories left in a ring, with protein / carbs / fat bars, for one day. */
export function DaySummaryCard({ totals, targets }: { totals: Macros; targets: SavedTargets }) {
  const { left, over } = caloriesLeft(totals.calories, targets.calories);
  return (
    <Card variant="accent">
      <View style={styles.row}>
        <ProgressRing
          value={totals.calories}
          target={targets.calories}
          size={124}
          strokeWidth={10}
          color={over ? colors.warning : undefined}
          accessibilityLabel={`${formatInt(totals.calories)} of ${formatInt(targets.calories)} calories eaten`}
        >
          <Text variant="metric" color={over ? 'warning' : 'text'}>
            {formatInt(Math.abs(left))}
          </Text>
          <Text variant="caption" color="textSecondary">
            {over ? 'kcal over' : 'kcal left'}
          </Text>
        </ProgressRing>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text variant="caption" color="textSecondary">
              Eaten
            </Text>
            <Text variant="headline">{formatKcal(totals.calories)}</Text>
          </View>
          <View style={styles.stat}>
            <Text variant="caption" color="textSecondary">
              Daily target
            </Text>
            <Text variant="headline">{formatKcal(targets.calories)}</Text>
          </View>
        </View>
      </View>
      <View style={styles.macros}>
        <MacroBar label="Protein" value={totals.protein_g} target={targets.proteinG} color={colors.protein} />
        <MacroBar label="Carbs" value={totals.carbs_g} target={targets.carbsG} color={colors.carbs} />
        <MacroBar label="Fat" value={totals.fat_g} target={targets.fatG} color={colors.fat} />
      </View>
    </Card>
  );
}

/** A library food in a list: name, serving and calories. */
export function FoodListRow({ food, onPress }: { food: FoodRow; onPress: () => void }) {
  const brand = food.brand ? `${food.brand} · ` : '';
  return (
    <ListRow
      title={food.name}
      subtitle={`${brand}${food.serving_label} · ${formatKcal(food.calories)}`}
      onPress={onPress}
    />
  );
}

const MEAL_CHOICES = MEAL_TYPES.map((value) => ({ value, title: MEAL_LABELS[value] }));

export function MealPicker({ value, onChange }: { value: MealType; onChange: (m: MealType) => void }) {
  return <ChipGroup options={MEAL_CHOICES} value={value} onChange={onChange} accessibilityLabel="Meal" />;
}

/** Shown wherever built-in values appear. */
export function EstimateNote() {
  return (
    <Text variant="footnote" color="textMuted">
      Built-in foods show typical values. Portions at stalls and at home vary, so treat totals as estimates.
    </Text>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  stats: { flex: 1, gap: spacing.md },
  stat: { gap: 2 },
  macros: { gap: spacing.md, marginTop: spacing.lg },
});
