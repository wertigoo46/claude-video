import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';

type CardProps = {
  children: ReactNode;
  /** `accent` adds a gold hairline: use it for the one card that matters most on a screen. */
  variant?: 'default' | 'raised' | 'accent';
  padding?: keyof typeof spacing;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, variant = 'default', padding = 'lg', onPress, accessibilityLabel, style }: CardProps) {
  const base = [
    styles.card,
    variant === 'raised' && styles.raised,
    variant === 'accent' && styles.accent,
    { padding: spacing[padding] },
  ];

  if (!onPress) {
    return <View style={[base, style]}>{children}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [base, pressed && styles.pressed, style]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border,
  },
  raised: { backgroundColor: colors.surfaceRaised },
  accent: { borderColor: colors.accentDark },
  pressed: { backgroundColor: colors.surfacePressed, transform: [{ scale: 0.99 }] },
});
