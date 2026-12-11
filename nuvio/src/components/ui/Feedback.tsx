import { ActivityIndicator, Alert, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons/Icon';
import { LogoMark } from '@/components/icons/Logo';
import { colors, radius, spacing } from '@/theme';

import { Text } from './Text';

type Tone = 'danger' | 'success' | 'info';

/** Inline message above a form: errors after submit, confirmations, hints. */
export function Notice({ tone = 'danger', title, message }: { tone?: Tone; title?: string; message: string }) {
  const color = tone === 'danger' ? colors.danger : tone === 'success' ? colors.success : colors.accentLight;
  return (
    <View
      style={[styles.notice, { borderColor: color }]}
      accessibilityRole={tone === 'danger' ? 'alert' : 'summary'}
      accessibilityLiveRegion="polite"
    >
      <Icon name={tone === 'danger' ? 'alert' : tone === 'success' ? 'check' : 'sparkle'} size={18} color={color} />
      <View style={styles.noticeText}>
        {title ? <Text variant="subhead">{title}</Text> : null}
        <Text variant="footnote" color="textSecondary">
          {message}
        </Text>
      </View>
    </View>
  );
}

/** Shown while the session or profile loads at startup. */
export function FullScreenLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <SafeAreaView style={styles.full} accessibilityLabel={label}>
      <LogoMark size={56} />
      <ActivityIndicator color={colors.accent} style={styles.spinner} />
    </SafeAreaView>
  );
}

/** Thin progress bar for multi-step flows: "Step 2 of 6". */
export function StepProgress({ step, total }: { step: number; total: number }) {
  return (
    <View
      style={styles.steps}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${step} of ${total}`}
      accessibilityValue={{ min: 1, max: total, now: step }}
    >
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.step, i < step && styles.stepDone]} />
      ))}
    </View>
  );
}

/** Asks the user to confirm a consequential action. Native alert on phones, browser confirm on web. */
export function confirmAsync(title: string, message: string, confirmLabel: string, { destructive = true } = {}): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
    ]);
  });
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: colors.surface,
  },
  noticeText: { flex: 1, gap: 2 },
  full: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  spinner: { marginTop: spacing.xxl },
  steps: { flexDirection: 'row', gap: spacing.xs },
  step: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.track },
  stepDone: { backgroundColor: colors.accent },
});
