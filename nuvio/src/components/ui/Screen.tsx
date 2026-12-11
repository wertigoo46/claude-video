import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons/Icon';
import { colors, hitTarget, spacing } from '@/theme';

import { Text } from './Text';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  /** Pull to refresh (scrolling screens only). */
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Pinned below the content (e.g. a rest timer or a save button), above the home indicator. */
  footer?: ReactNode;
};

/** Base layout for every screen: matte background, safe areas, side padding, optional scroll. */
export function Screen({ children, scroll = true, onRefresh, refreshing = false, footer }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const bottom = spacing.xxl;
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: bottom }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          // Number pads on iOS have no return key: scrolling is how the keyboard gets closed.
          keyboardDismissMode="on-drag"
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} colors={[colors.accent]} progressBackgroundColor={colors.surfaceRaised} />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill, { paddingBottom: bottom }]}>{children}</View>
      )}
      {footer ? <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>{footer}</View> : null}
    </SafeAreaView>
  );
}

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  /** Show a back button (for pushed screens, not tabs). */
  back?: boolean;
  right?: ReactNode;
};

export function ScreenHeader({ title, subtitle, back = false, right }: ScreenHeaderProps) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          hitSlop={8}
          style={styles.back}
        >
          <Icon name="chevron-left" color={colors.text} />
        </Pressable>
      ) : null}
      <View style={styles.headerText}>
        <Text variant={back ? 'title3' : 'title1'} accessibilityRole="header" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="callout" color="textSecondary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** Small uppercase label above a group of content. */
export function SectionTitle({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="overline" color="textSecondary">
        {children}
      </Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.lg },
  fill: { flex: 1 },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: hitTarget, marginBottom: spacing.xs },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginLeft: -spacing.sm },
  headerText: { flex: 1, gap: 2 },
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
});
