import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/icons/Icon';
import { colors, radius, spacing } from '@/theme';

import { Button } from './Button';
import { Text } from './Text';

type Action = { label: string; onPress: () => void };

/** Shown when a list or screen has no data yet. Always say what will appear and how to get it. */
export function EmptyState({ icon, title, message, action }: { icon: IconName; title: string; message: string; action?: Action }) {
  return (
    <View style={styles.center} accessibilityRole="summary">
      <View style={styles.halo}>
        <Icon name={icon} size={28} color={colors.accentLight} />
      </View>
      <Text variant="title3" align="center">
        {title}
      </Text>
      <Text variant="callout" color="textSecondary" align="center" style={styles.message}>
        {message}
      </Text>
      {action ? <Button label={action.label} onPress={action.onPress} fullWidth={false} size="md" style={styles.action} /> : null}
    </View>
  );
}

/** Shown when loading failed. Give a plain-language reason and, if possible, a retry. */
export function ErrorState({ title = 'Something went wrong', message, onRetry }: { title?: string; message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center} accessibilityRole="alert">
      <View style={[styles.halo, styles.haloDanger]}>
        <Icon name="alert" size={28} color={colors.danger} />
      </View>
      <Text variant="title3" align="center">
        {title}
      </Text>
      <Text variant="callout" color="textSecondary" align="center" style={styles.message}>
        {message}
      </Text>
      {onRetry ? <Button label="Try again" variant="secondary" size="md" fullWidth={false} onPress={onRetry} style={styles.action} /> : null}
    </View>
  );
}

/** Pulsing placeholder that has the shape of the content being loaded. */
export function Skeleton({
  width = '100%',
  height = 16,
  rounded = radius.sm,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  rounded?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [opacity] = useState(() => new Animated.Value(0.5));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityLabel="Loading"
      style={[{ width, height, borderRadius: rounded, backgroundColor: colors.surfacePressed, opacity }, style]}
    />
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxxl, paddingHorizontal: spacing.xl },
  halo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.accentDark,
    marginBottom: spacing.xs,
  },
  haloDanger: { backgroundColor: 'rgba(229,99,106,0.1)', borderColor: 'rgba(229,99,106,0.45)' },
  message: { maxWidth: 320, marginBottom: spacing.sm },
  action: { alignSelf: 'center' },
});
