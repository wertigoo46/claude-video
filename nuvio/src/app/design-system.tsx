import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BarChart } from '@/components/charts/BarChart';
import { LineChart } from '@/components/charts/LineChart';
import { MacroBar } from '@/components/charts/MacroBar';
import { ProgressRing } from '@/components/charts/ProgressRing';
import { Icon, iconNames } from '@/components/icons/Icon';
import { Logo, LogoMark } from '@/components/icons/Logo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { FeatureList, LockedFeature } from '@/features/subscription/components';
import { PREMIUM_FEATURES } from '@/features/subscription/derive';
import { sampleToday, sampleWeekCalories, sampleWeightTrend } from '@/dev/sampleData';
import { colors, radius, spacing, typography, type ColorToken, type TypographyVariant } from '@/theme';

const swatches: ColorToken[] = [
  'bg', 'surface', 'surfaceRaised', 'border', 'text', 'textSecondary', 'textMuted',
  'accent', 'accentLight', 'accentDark', 'protein', 'carbs', 'fat', 'success', 'danger', 'warning',
];
const typeSamples: TypographyVariant[] = ['display', 'metricXL', 'title1', 'title2', 'title3', 'headline', 'body', 'callout', 'footnote', 'caption', 'overline'];

type Range = 'today' | 'week' | 'library';

function validateWeight(input: string): string | null {
  if (input.trim() === '') return null;
  const n = Number(input.replace(',', '.'));
  if (!Number.isFinite(n)) return 'Enter a number, for example 72.5';
  if (n < 25 || n > 400) return 'Weight must be between 25 and 400 kg';
  return null;
}

export default function DesignSystemScreen() {
  const [range, setRange] = useState<Range>('today');
  const [presses, setPresses] = useState(0);
  const [loading, setLoading] = useState(false);
  const [weight, setWeight] = useState('');
  const [retries, setRetries] = useState(0);

  const simulateLoading = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  };

  return (
    <Screen>
      <ScreenHeader title="Design system" back />
      <Badge label="Developer preview · sample data" tone="accent" icon="sliders" />

      <SectionTitle>Brand</SectionTitle>
      <Card style={styles.center}>
        <Logo size={48} showTagline />
        <View style={styles.row}>
          <LogoMark size={20} />
          <LogoMark size={32} />
          <LogoMark size={48} />
        </View>
      </Card>

      <SectionTitle>Colour</SectionTitle>
      <View style={styles.swatches}>
        {swatches.map((token) => (
          <View key={token} style={styles.swatch}>
            <View style={[styles.swatchChip, { backgroundColor: colors[token] }]} />
            <Text variant="caption" color="textSecondary" numberOfLines={1}>
              {token}
            </Text>
          </View>
        ))}
      </View>

      <SectionTitle>Typography</SectionTitle>
      <Card style={styles.stack}>
        {typeSamples.map((v) => (
          <View key={v} style={styles.typeRow}>
            <Text variant="caption" color="textMuted" style={styles.typeLabel}>
              {v} {typography[v].fontSize}
            </Text>
            <Text variant={v} numberOfLines={1} style={styles.flex}>
              {v.startsWith('metric') ? '2,450' : 'Train Smarter'}
            </Text>
          </View>
        ))}
      </Card>

      <SectionTitle>Hero card</SectionTitle>
      <Card variant="accent">
        <Text variant="headline">Today&apos;s Progress</Text>
        <View style={styles.hero}>
          <ProgressRing
            value={sampleToday.calories.value}
            target={sampleToday.calories.target}
            size={150}
            strokeWidth={11}
            accessibilityLabel={`Calories ${sampleToday.calories.value} of ${sampleToday.calories.target}`}
          >
            <Icon name="flame" size={18} color={colors.accent} />
            <Text variant="metric">{sampleToday.calories.value}</Text>
            <Text variant="footnote" color="textSecondary">
              / {sampleToday.calories.target} kcal
            </Text>
          </ProgressRing>
          <View style={styles.macros}>
            <MacroBar label="Protein" {...sampleToday.protein} color={colors.protein} />
            <MacroBar label="Carbs" {...sampleToday.carbs} color={colors.carbs} />
            <MacroBar label="Fat" {...sampleToday.fat} color={colors.fat} />
          </View>
        </View>
      </Card>

      <SectionTitle>Buttons</SectionTitle>
      <Card style={styles.stack}>
        <Button label="Start Workout" icon="play" iconPosition="right" onPress={() => setPresses((n) => n + 1)} />
        <Button label="Save to Diary" variant="secondary" icon="check" onPress={() => setPresses((n) => n + 1)} />
        <Button label={loading ? 'Saving' : 'Simulate loading'} variant="secondary" loading={loading} onPress={simulateLoading} />
        <View style={styles.row}>
          <Button label="Add Meal" icon="plus" size="md" fullWidth={false} variant="ghost" onPress={() => setPresses((n) => n + 1)} />
          <Button label="Delete" icon="trash" size="md" fullWidth={false} variant="destructive" onPress={() => setPresses((n) => n + 1)} />
          <Button label="Disabled" size="md" fullWidth={false} disabled />
        </View>
        <Text variant="footnote" color="textMuted">
          Buttons pressed: {presses}
        </Text>
      </Card>

      <SectionTitle>Controls</SectionTitle>
      <Card style={styles.stack}>
        <SegmentedControl<Range>
          accessibilityLabel="Range"
          value={range}
          onChange={setRange}
          options={[
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This Week' },
            { value: 'library', label: 'Library' },
          ]}
        />
        <TextField
          label="Current weight"
          suffix="kg"
          keyboardType="decimal-pad"
          placeholder="72.5"
          value={weight}
          onChangeText={setWeight}
          error={validateWeight(weight)}
          helper="Used to calculate your daily targets"
        />
      </Card>

      <SectionTitle>Charts</SectionTitle>
      <Card>
        <View style={styles.chartHead}>
          <View>
            <Text variant="subhead" color="textSecondary">
              Weight trend
            </Text>
            <Text variant="metric">
              72.5 <Text variant="callout" color="textSecondary">kg</Text>
            </Text>
          </View>
          <Badge label="+0.4 kg" tone="success" icon="trend" />
        </View>
        <LineChart
          values={sampleWeightTrend.values}
          labels={sampleWeightTrend.labels}
          accessibilityLabel="Weight rising from 70.0 to 72.5 kilograms over seven weeks"
        />
      </Card>
      <Card>
        <Text variant="subhead" color="textSecondary" style={styles.chartTitle}>
          Calories this week
        </Text>
        <BarChart
          data={sampleWeekCalories}
          highlightIndex={2}
          target={2400}
          accessibilityLabel="Daily calories for the week against a 2,400 kcal target"
        />
      </Card>

      <SectionTitle>Lists and badges</SectionTitle>
      <Card padding="sm">
        <ListRow icon="dumbbell" title="Incline Barbell Press" subtitle="4 sets × 8–12 reps" trailing="60 kg" />
        <ListRow icon="nutrition" title="Chicken Breast" subtitle="300 kcal · 62 g protein" trailing="Lunch" />
        <ListRow icon="scale" title="Weigh-in" subtitle="This morning" trailing="72.5 kg" />
      </Card>
      <View style={styles.row}>
        <Badge label="Premium" tone="accent" icon="crown" />
        <Badge label="Estimate" tone="neutral" icon="sparkle" />
        <Badge label="Synced" tone="success" icon="check" />
        <Badge label="Over target" tone="danger" />
      </View>

      <SectionTitle>States</SectionTitle>
      <Card>
        <EmptyState icon="nutrition" title="No meals logged" message="Search for a food or add one manually to start today's diary." />
      </Card>
      <Card>
        <ErrorState
          message={`Couldn't load your diary. Check your connection and try again.${retries ? ` (retried ${retries}×)` : ''}`}
          onRetry={() => setRetries((n) => n + 1)}
        />
      </Card>
      <Card style={styles.stack}>
        <Skeleton height={20} width="55%" />
        <Skeleton height={14} />
        <Skeleton height={14} width="80%" />
        <View style={styles.row}>
          <Skeleton width={56} height={56} rounded={radius.md} />
          <View style={[styles.flex, styles.stackSm]}>
            <Skeleton height={14} />
            <Skeleton height={12} width="60%" />
          </View>
        </View>
      </Card>

      <SectionTitle>Premium</SectionTitle>
      <LockedFeature
        title="Advanced analytics"
        description="Workout, nutrition and body trends over 3 months, 1 year and all time."
        ended={false}
        onSeePremium={() => setPresses((n) => n + 1)}
      />
      <FeatureList features={PREMIUM_FEATURES.slice(0, 2)} />

      <SectionTitle>Icons</SectionTitle>
      <Card style={styles.icons}>
        {iconNames.map((name) => (
          <View key={name} style={styles.iconCell} accessible accessibilityLabel={name}>
            <Icon name={name} color={colors.accentLight} />
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {name}
            </Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', gap: spacing.xl, paddingVertical: spacing.xxl },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  stack: { gap: spacing.md },
  stackSm: { gap: spacing.sm },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  swatch: { width: '21%', gap: spacing.xs },
  swatchChip: { height: 44, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderStrong },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  typeLabel: { width: 84 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl, marginTop: spacing.lg },
  macros: { flex: 1, gap: spacing.lg },
  chartHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.md },
  chartTitle: { marginBottom: spacing.md },
  icons: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg },
  iconCell: { width: '25%', alignItems: 'center', gap: spacing.xs },
});
