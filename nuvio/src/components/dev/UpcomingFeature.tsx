import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icons/Icon';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { colors, radius, spacing } from '@/theme';

type UpcomingFeatureProps = {
  phase: number;
  icon: IconName;
  title: string;
  description: string;
  items: readonly string[];
};

/**
 * Development placeholder for a section that is planned but not built yet. It is honest about
 * that, has no buttons, and is deleted as each phase lands. Never ship this in a release build.
 */
export function UpcomingFeature({ phase, icon, title, description, items }: UpcomingFeatureProps) {
  return (
    <Card>
      <View style={styles.head}>
        <View style={styles.iconTile}>
          <Icon name={icon} size={22} color={colors.accentLight} />
        </View>
        <Badge label={`In development · Phase ${phase}`} tone="accent" />
      </View>
      <Text variant="title3" style={styles.title}>
        {title}
      </Text>
      <Text variant="callout" color="textSecondary">
        {description}
      </Text>
      <View style={styles.list}>
        {items.map((item) => (
          <View key={item} style={styles.item}>
            <View style={styles.dot} />
            <Text variant="callout" color="textSecondary" style={styles.itemText}>
              {item}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { marginTop: spacing.lg, marginBottom: spacing.xs },
  list: { marginTop: spacing.md, gap: spacing.sm },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.accent, marginTop: 9 },
  itemText: { flex: 1 },
});
