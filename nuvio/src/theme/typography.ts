import type { TextStyle } from 'react-native';

/**
 * Font families. Inter for all UI and numbers (it has tabular figures, so counters don't
 * jitter). Michroma, a wide technical face, only for the wordmark and display headings.
 * Keys match the names registered with useFonts() in src/app/_layout.tsx.
 */
export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  display: 'Michroma_400Regular',
} as const;

const tabular: TextStyle['fontVariant'] = ['tabular-nums'];

/** Type scale. Line heights are roughly 1.25x for headings and 1.45x for body copy. */
export const typography = {
  brand: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: 6 },
  display: { fontFamily: fonts.display, fontSize: 22, lineHeight: 30, letterSpacing: 1.5 },
  metricXL: { fontFamily: fonts.semibold, fontSize: 44, lineHeight: 50, letterSpacing: -1, fontVariant: tabular },
  metric: { fontFamily: fonts.semibold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5, fontVariant: tabular },
  title1: { fontFamily: fonts.semibold, fontSize: 28, lineHeight: 34, letterSpacing: -0.4 },
  title2: { fontFamily: fonts.semibold, fontSize: 22, lineHeight: 28, letterSpacing: -0.2 },
  title3: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24 },
  headline: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 23 },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 23 },
  callout: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21 },
  subhead: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  footnote: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  overline: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 1.6, textTransform: 'uppercase' },
  numeric: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, fontVariant: tabular },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
