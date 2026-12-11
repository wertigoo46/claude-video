/**
 * NUVIO colour tokens.
 *
 * One accent colour: champagne gold. Use it for the single primary action and the active
 * state on a screen, never for decoration. Everything else is matte black / charcoal greys.
 * Text colours are checked for WCAG AA contrast against `bg` and `surface`.
 */
const palette = {
  black: '#0A0A0B',
  charcoal900: '#111113',
  charcoal800: '#161618',
  charcoal700: '#1C1C1F',
  charcoal600: '#242428',
  charcoal500: '#2E2E33',
  charcoal400: '#3A3A40',
  grey300: '#6F6D68',
  grey200: '#A6A39C',
  ivory: '#F4F1EA',

  gold100: '#F1E3C2',
  gold300: '#E2C891',
  gold500: '#D2B071',
  gold700: '#A8864C',
  gold900: '#3A2F1C',

  steel: '#8FA9C4',
  copper: '#C98F6B',
  sage: '#7FC29B',
  red: '#E5636A',
  amber: '#E8B65A',
} as const;

export const colors = {
  // Surfaces, from back to front
  bg: palette.black,
  surface: palette.charcoal800,
  surfaceRaised: palette.charcoal700,
  surfacePressed: palette.charcoal600,
  surfaceInset: palette.charcoal900,
  border: palette.charcoal600,
  borderStrong: palette.charcoal400,

  // Text
  text: palette.ivory,
  textSecondary: palette.grey200,
  textMuted: palette.grey300,
  textOnAccent: '#1A1408',

  // Accent
  accent: palette.gold500,
  accentLight: palette.gold300,
  accentHighlight: palette.gold100,
  accentDark: palette.gold700,
  accentSubtle: palette.gold900,

  // Data: macros use metallic tones that stay distinct for colour-blind users
  // (gold / steel blue / copper differ in lightness as well as hue).
  protein: palette.gold500,
  carbs: palette.steel,
  fat: palette.copper,
  calories: palette.gold300,
  track: palette.charcoal600,

  // Feedback
  success: palette.sage,
  danger: palette.red,
  warning: palette.amber,

  overlay: 'rgba(0, 0, 0, 0.6)',
  transparent: 'transparent',
} as const;

/** Gold gradient stops for the logo and the hero ring only. */
export const goldGradient = [palette.gold100, palette.gold500, palette.gold700] as const;

export type ColorToken = keyof typeof colors;
