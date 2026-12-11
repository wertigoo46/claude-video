import type { BottomTabBarProps } from 'expo-router/tabs';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { Icon, type IconName } from '@/components/icons/Icon';
import { Text } from '@/components/ui/Text';
import { colors, radius, spacing } from '@/theme';

/** Route name (file name in src/app/(tabs)) -> icon. */
const TAB_ICONS: Record<string, IconName> = {
  index: 'home',
  workout: 'dumbbell',
  nutrition: 'nutrition',
  progress: 'progress',
  profile: 'profile',
};

/**
 * NUVIO bottom navigation. The active tab gets a gold icon on a soft gold tile and a gold label.
 * Press handling follows the built-in bar: emit `tabPress` (so screens can intercept it), then
 * navigate unless prevented.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]} accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        const descriptor = descriptors[route.key];
        const label = descriptor?.options.title ?? route.name;
        const focused = index === state.index;
        const tint = focused ? colors.accent : colors.textMuted;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            if (Platform.OS !== 'web') void Haptics.selectionAsync();
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            aria-selected={focused}
            accessibilityLabel={`${label}, tab ${index + 1} of ${state.routes.length}`}
            testID={`tab-${route.name}`}
            onPress={onPress}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            style={styles.item}
          >
            <View style={[styles.iconTile, focused && styles.iconTileActive]}>
              <Icon name={TAB_ICONS[route.name] ?? 'home'} size={22} color={tint} strokeWidth={focused ? 2 : 1.75} />
            </View>
            <Text variant="caption" style={{ color: tint }} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceInset,
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  item: { flex: 1, alignItems: 'center', gap: 2, minHeight: 52 },
  iconTile: { width: 44, height: 32, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  iconTileActive: { backgroundColor: colors.accentSubtle },
});
