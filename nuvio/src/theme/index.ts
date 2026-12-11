import { Platform } from 'react-native';

export { colors, goldGradient } from './colors';
export type { ColorToken } from './colors';
export { fonts, typography } from './typography';
export type { TypographyVariant } from './typography';

/** 4-point spacing scale. Screens use `lg` side padding and `xl` between sections. */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  pill: 999,
} as const;

/** Minimum touch target (Apple HIG 44 pt, Material 48 dp). */
export const hitTarget = 48;

export const motion = {
  fast: 150,
  normal: 240,
  slow: 400,
  ring: 900,
} as const;

export type Spacing = keyof typeof spacing;

/**
 * Removes the browser's focus outline from text inputs on web. Only for inputs whose container
 * already shows focus (a gold border), so keyboard users still see where they are.
 */
export const webNoOutline: object = Platform.OS === 'web' ? { outlineStyle: 'none' } : {};
