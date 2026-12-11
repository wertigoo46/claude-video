import { Pressable, StyleSheet } from 'react-native';

import { Icon, type IconName } from '@/components/icons/Icon';
import { colors, hitTarget, radius } from '@/theme';

type IconButtonProps = {
  icon: IconName;
  /** Read by screen readers; there is no visible text. */
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Gold for an active state (e.g. a completed set). */
  active?: boolean;
  tone?: 'default' | 'danger';
};

/** Square icon-only button with a 38 pt face and a hit area close to 48 pt. */
export function IconButton({ icon, label, onPress, disabled, active = false, tone = 'default' }: IconButtonProps) {
  const color = active ? colors.textOnAccent : tone === 'danger' ? colors.danger : colors.textSecondary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled}
      aria-selected={active}
      disabled={disabled}
      onPress={onPress}
      hitSlop={5}
      style={({ pressed }) => [styles.button, active && styles.active, pressed && !active && styles.pressed, disabled && styles.disabled]}
    >
      <Icon name={icon} size={18} color={color} strokeWidth={active ? 2.4 : 1.75} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: hitTarget - 10,
    height: hitTarget - 10,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { backgroundColor: colors.accent },
  pressed: { backgroundColor: colors.surfacePressed },
  disabled: { opacity: 0.3 },
});
