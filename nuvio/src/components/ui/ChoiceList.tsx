import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icons/Icon';
import { colors, radius, spacing } from '@/theme';

import { Text } from './Text';

type Choice<T extends string> = { value: T; title: string; description?: string; icon?: IconName };

type ChoiceListProps<T extends string> = {
  options: readonly Choice<T>[];
  value: T | null;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  error?: string;
};

/** Large single-choice cards (goal, activity level...). The selected card gets a gold border. */
export function ChoiceList<T extends string>({ options, value, onChange, accessibilityLabel, error }: ChoiceListProps<T>) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            aria-checked={selected}
            accessibilityLabel={o.description ? `${o.title}. ${o.description}` : o.title}
            onPress={() => onChange(o.value)}
            style={({ pressed }) => [styles.card, selected && styles.selected, pressed && styles.pressed]}
          >
            {o.icon ? (
              <View style={[styles.icon, selected && styles.iconSelected]}>
                <Icon name={o.icon} size={20} color={selected ? colors.accent : colors.textSecondary} />
              </View>
            ) : null}
            <View style={styles.text}>
              <Text variant="headline">{o.title}</Text>
              {o.description ? (
                <Text variant="footnote" color="textSecondary">
                  {o.description}
                </Text>
              ) : null}
            </View>
            <View style={[styles.radio, selected && styles.radioSelected]}>
              {selected ? <View style={styles.radioDot} /> : null}
            </View>
          </Pressable>
        );
      })}
      {error ? (
        <Text variant="footnote" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** Compact pill choices for short options (gender, units). */
export function ChipGroup<T extends string>({ options, value, onChange, accessibilityLabel }: Omit<ChoiceListProps<T>, 'error'>) {
  return (
    <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            aria-checked={selected}
            accessibilityLabel={o.title}
            onPress={() => onChange(o.value)}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text variant="subhead" color={selected ? 'textOnAccent' : 'textSecondary'}>
              {o.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    minHeight: 64,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.accent, backgroundColor: colors.surfaceRaised },
  pressed: { backgroundColor: colors.surfacePressed },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  iconSelected: { backgroundColor: colors.accentSubtle },
  text: { flex: 1, gap: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
});
