import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icons/Icon';
import { colors, hitTarget, radius, spacing } from '@/theme';

import { Text } from './Text';

type ListRowProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  /** Custom leading element (e.g. a food photo). Overrides `icon`. */
  leading?: ReactNode;
  /** Text or element on the right, e.g. "300 kcal". */
  trailing?: ReactNode;
  onPress?: () => void;
  showChevron?: boolean;
};

export function ListRow({ title, subtitle, icon, leading, trailing, onPress, showChevron = !!onPress }: ListRowProps) {
  const content = (
    <>
      {leading ??
        (icon ? (
          <View style={styles.iconWrap}>
            <Icon name={icon} size={20} color={colors.accentLight} />
          </View>
        ) : null)}
      <View style={styles.text}>
        <Text variant="bodyMedium" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="footnote" color="textSecondary" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {typeof trailing === 'string' ? (
        <Text variant="numeric" color="textSecondary">
          {trailing}
        </Text>
      ) : (
        trailing
      )}
      {showChevron ? <Icon name="chevron-right" size={18} color={colors.textMuted} /> : null}
    </>
  );

  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: hitTarget + 8,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  pressed: { backgroundColor: colors.surfacePressed },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
});
