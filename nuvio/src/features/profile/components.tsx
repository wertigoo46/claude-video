import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { formatInt } from '@/lib/format';
import { colors, radius, spacing } from '@/theme';

import type { Targets } from './targets';
import type { UnitSystem } from './units';

export function UnitsControl({ value, onChange }: { value: UnitSystem; onChange: (u: UnitSystem) => void }) {
  return (
    <SegmentedControl<UnitSystem>
      accessibilityLabel="Units"
      value={value}
      onChange={onChange}
      options={[
        { value: 'metric', label: 'Metric (kg, cm)' },
        { value: 'imperial', label: 'Imperial (lb, ft)' },
      ]}
    />
  );
}

type HeightFieldProps = {
  units: UnitSystem;
  cm: string;
  ft: string;
  inches: string;
  onChange: (v: { cm?: string; ft?: string; inches?: string }) => void;
  error?: string;
};

export function HeightField({ units, cm, ft, inches, onChange, error }: HeightFieldProps) {
  if (units === 'metric') {
    return (
      <TextField label="Height" suffix="cm" keyboardType="decimal-pad" placeholder="170" value={cm} onChangeText={(t) => onChange({ cm: t })} error={error} />
    );
  }
  return (
    <View style={styles.gap}>
      <View style={styles.row}>
        <View style={styles.flex}>
          <TextField label="Height" suffix="ft" keyboardType="number-pad" placeholder="5" value={ft} onChangeText={(t) => onChange({ ft: t })} />
        </View>
        <View style={styles.flex}>
          <TextField label=" " accessibilityLabel="Height, inches" suffix="in" keyboardType="number-pad" placeholder="7" value={inches} onChangeText={(t) => onChange({ inches: t })} />
        </View>
      </View>
      {error ? (
        <Text variant="footnote" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** Calories and macro targets in one block. Shown on the onboarding review and on Profile. */
export function TargetsSummary({ targets }: { targets: Pick<Targets, 'calories' | 'proteinG' | 'carbsG' | 'fatG'> }) {
  return (
    <View style={styles.summary}>
      <View style={styles.kcalRow} accessible accessibilityLabel={`${targets.calories} calories a day`}>
        <View style={styles.flame}>
          <Icon name="flame" size={20} color={colors.accent} />
        </View>
        <Text variant="metricXL">{formatInt(targets.calories)}</Text>
        <Text variant="callout" color="textSecondary" style={styles.kcalUnit}>
          kcal / day
        </Text>
      </View>
      <View style={styles.tiles}>
        <MacroTile label="Protein" grams={targets.proteinG} kcalPerGram={4} calories={targets.calories} color={colors.protein} />
        <MacroTile label="Carbs" grams={targets.carbsG} kcalPerGram={4} calories={targets.calories} color={colors.carbs} />
        <MacroTile label="Fat" grams={targets.fatG} kcalPerGram={9} calories={targets.calories} color={colors.fat} />
      </View>
    </View>
  );
}

function MacroTile({ label, grams, kcalPerGram, calories, color }: { label: string; grams: number; kcalPerGram: number; calories: number; color: string }) {
  const pct = calories > 0 ? Math.round(((grams * kcalPerGram) / calories) * 100) : 0;
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label} ${grams} grams, ${pct} percent of calories`}>
      <View style={styles.tileHead}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text variant="caption" color="textSecondary">
          {label}
        </Text>
      </View>
      <Text variant="title3">
        {grams}
        <Text variant="footnote" color="textSecondary">
          {' '}g
        </Text>
      </Text>
      <Text variant="caption" color="textMuted">
        {pct}% kcal
      </Text>
    </View>
  );
}

/** "Protein 140 g · Carbs 250 g · Fat 70 g" as a compact text line. */
export function macroLine(t: Pick<Targets, 'proteinG' | 'carbsG' | 'fatG'>): string {
  return `Protein ${t.proteinG} g · Carbs ${t.carbsG} g · Fat ${t.fatG} g`;
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  summary: { gap: spacing.lg },
  kcalRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flame: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kcalUnit: { alignSelf: 'flex-end', marginBottom: 8 },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: {
    flex: 1,
    gap: 2,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceInset,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tileHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
