import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icons/Icon';
import { colors, radius, spacing, type ColorToken } from '@/theme';

import { Text } from './Text';

type Tone = 'accent' | 'neutral' | 'success' | 'danger';

const tones: Record<Tone, { bg: string; border: string; text: ColorToken }> = {
  accent: { bg: colors.accentSubtle, border: colors.accentDark, text: 'accentLight' },
  neutral: { bg: colors.surfaceRaised, border: colors.border, text: 'textSecondary' },
  success: { bg: 'rgba(127,194,155,0.12)', border: 'rgba(127,194,155,0.4)', text: 'success' },
  danger: { bg: 'rgba(229,99,106,0.12)', border: 'rgba(229,99,106,0.4)', text: 'danger' },
};

export function Badge({ label, tone = 'neutral', icon }: { label: string; tone?: Tone; icon?: IconName }) {
  const t = tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg, borderColor: t.border }]}>
      {icon ? <Icon name={icon} size={13} color={colors[t.text]} strokeWidth={2} /> : null}
      <Text variant="caption" color={t.text}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
