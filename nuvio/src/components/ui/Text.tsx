import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { colors, typography, type ColorToken, type TypographyVariant } from '@/theme';

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  color?: ColorToken;
  align?: 'left' | 'center' | 'right';
};

/** The only text component screens should use, so every string follows the type scale. */
export function Text({ variant = 'body', color = 'text', align, style, ...rest }: TextProps) {
  return (
    <RNText
      style={[typography[variant], { color: colors[color] }, align ? { textAlign: align } : null, style]}
      maxFontSizeMultiplier={1.6}
      {...rest}
    />
  );
}
