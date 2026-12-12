import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors, radius, spacing } from '@/theme';

import { useScanQuota } from './api';
import { CONFIDENCE_LABELS, scansLeftLabel, type Confidence } from './derive';

/** Entry point to the scanner, used on Home and in the Nutrition tab. */
export function ScanMealCard({ onScan }: { onScan: () => void }) {
  const quota = useScanQuota();
  return (
    <Card>
      <View style={styles.head}>
        <View style={styles.iconTile}>
          <Icon name="scan" size={22} color={colors.accentLight} />
        </View>
        <View style={styles.flex}>
          <Text variant="headline">AI Food Scanner</Text>
          <Text variant="footnote" color="textSecondary">
            {quota.data ? scansLeftLabel(quota.data) : 'Photograph a meal for an estimate'}
          </Text>
        </View>
      </View>
      <Text variant="callout" color="textSecondary" style={styles.body}>
        Snap your meal and get estimated calories, protein, carbs and fat for each food. Check and edit them before saving.
      </Text>
      <Button label="Scan a meal" icon="camera" variant="secondary" onPress={onScan} />
    </Card>
  );
}

export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  const tone = confidence === 'high' ? 'success' : confidence === 'low' ? 'danger' : 'neutral';
  return <Badge label={CONFIDENCE_LABELS[confidence]} tone={tone} />;
}

/** The honest-estimate line shown on every scanner screen. */
export function AiEstimateNote() {
  return (
    <Text variant="footnote" color="textMuted">
      AI results are estimates, not measurements. Portion sizes, oil and sauces are hard to judge from a photo, so check the
      numbers before you save.
    </Text>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  body: { marginVertical: spacing.md },
});
