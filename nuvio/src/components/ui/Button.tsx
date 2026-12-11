import * as Haptics from 'expo-haptics';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View, type PressableProps, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/icons/Icon';
import { colors, hitTarget, radius, spacing, type ColorToken } from '@/theme';

import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type ButtonSize = 'md' | 'lg';

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
};

const variantStyles: Record<ButtonVariant, { bg: string; pressed: string; border: string; text: ColorToken }> = {
  primary: { bg: colors.accent, pressed: colors.accentDark, border: colors.accent, text: 'textOnAccent' },
  secondary: { bg: colors.surfaceRaised, pressed: colors.surfacePressed, border: colors.borderStrong, text: 'text' },
  ghost: { bg: colors.transparent, pressed: colors.surfaceRaised, border: colors.transparent, text: 'accentLight' },
  destructive: { bg: colors.transparent, pressed: colors.surfaceRaised, border: colors.danger, text: 'danger' },
};

/**
 * Buttons. Use one `primary` per screen for the main action (gold); everything else is
 * `secondary` or `ghost`. While `loading`, the button is disabled and shows a spinner, so a
 * double tap can't submit twice.
 */
export function Button({
  label,
  variant = 'primary',
  size = 'lg',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled,
  fullWidth = true,
  onPress,
  style,
  ...rest
}: ButtonProps) {
  const v = variantStyles[variant];
  const isDisabled = disabled || loading;
  const iconNode = icon ? <Icon name={icon} size={18} color={colors[v.text]} strokeWidth={2} /> : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={isDisabled}
      aria-busy={loading}
      disabled={isDisabled}
      onPress={(e) => {
        if (variant === 'primary' && Platform.OS !== 'web') {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress?.(e);
      }}
      style={({ pressed }) => [
        styles.base,
        size === 'lg' ? styles.lg : styles.md,
        { backgroundColor: pressed ? v.pressed : v.bg, borderColor: v.border },
        fullWidth ? styles.fullWidth : styles.inline,
        isDisabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={colors[v.text]} />
      ) : (
        <View style={styles.content}>
          {iconPosition === 'left' ? iconNode : null}
          <Text variant="headline" color={v.text} numberOfLines={1}>
            {label}
          </Text>
          {iconPosition === 'right' ? iconNode : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  lg: { minHeight: 54 },
  md: { minHeight: hitTarget - 4 },
  fullWidth: { alignSelf: 'stretch' },
  inline: { alignSelf: 'flex-start' },
  disabled: { opacity: 0.45 },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
