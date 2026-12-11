import { useRef, useState, type ComponentRef, type RefObject } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { colors, fonts, radius, spacing, webNoOutline } from '@/theme';

import { Text } from './Text';

type Parts = { day: string; month: string; year: string };
type InputRef = RefObject<ComponentRef<typeof TextInput> | null>;

type DateFieldProps = {
  label: string;
  value: Parts;
  onChange: (value: Parts) => void;
  error?: string;
  helper?: string;
};

/**
 * Day / month / year as three number boxes. Simpler and more reliable than a native date
 * picker for birth dates (no scrolling back decades), and it works the same on every platform.
 * Focus moves to the next box automatically.
 */
export function DateField({ label, value, onChange, error, helper }: DateFieldProps) {
  const monthRef = useRef<ComponentRef<typeof TextInput>>(null);
  const yearRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState<keyof Parts | null>(null);

  const box = (key: keyof Parts, placeholder: string, maxLength: number, flex: number, ref?: InputRef, next?: InputRef) => (
    <TextInput
      ref={ref}
      value={value[key]}
      onChangeText={(t) => {
        const digits = t.replace(/\D/g, '').slice(0, maxLength);
        onChange({ ...value, [key]: digits });
        if (digits.length === maxLength) next?.current?.focus();
      }}
      onFocus={() => setFocused(key)}
      onBlur={() => setFocused(null)}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      keyboardType="number-pad"
      maxLength={maxLength}
      accessibilityLabel={`${label}, ${placeholder === 'DD' ? 'day' : placeholder === 'MM' ? 'month' : 'year'}`}
      selectionColor={colors.accent}
      style={[
        styles.box,
        { flexGrow: flex, borderColor: error ? colors.danger : focused === key ? colors.accent : colors.border },
      ]}
    />
  );

  return (
    <View style={styles.wrapper}>
      <Text variant="subhead" color="textSecondary">
        {label}
      </Text>
      <View style={styles.row}>
        {box('day', 'DD', 2, 1, undefined, monthRef)}
        {box('month', 'MM', 2, 1, monthRef, yearRef)}
        {box('year', 'YYYY', 4, 1.6, yearRef)}
      </View>
      {error ? (
        <Text variant="footnote" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : helper ? (
        <Text variant="footnote" color="textMuted">
          {helper}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  box: {
    // Grow from zero width: web inputs have an intrinsic width that would overflow the row.
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    minHeight: 52,
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: colors.surfaceInset,
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 16,
    textAlign: 'center',
    ...webNoOutline,
  },
});
