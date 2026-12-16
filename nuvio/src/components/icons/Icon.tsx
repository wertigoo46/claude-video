import { memo } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

/**
 * NUVIO icon set: 24x24, 1.75 stroke, rounded caps. Drawn for this app (not an icon font),
 * so the line weight matches our typography and nothing extra has to load at startup.
 */
const glyphs = {
  home: (
    <>
      <Path d="M3.5 10.5 12 3.5l8.5 7" />
      <Path d="M5.5 9v10.5a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1V9" />
    </>
  ),
  dumbbell: (
    <>
      <Rect x="4.5" y="6.5" width="3.5" height="11" rx="1.2" />
      <Rect x="16" y="6.5" width="3.5" height="11" rx="1.2" />
      <Path d="M8 12h8M2.5 12h2M19.5 12h2" />
    </>
  ),
  nutrition: (
    <>
      <Path d="M3 12.5h18c0 4.6-4 7.5-9 7.5s-9-2.9-9-7.5Z" />
      <Path d="M12 12.5c0-4.2 2.6-7.4 6.5-8.5-.4 4-2.8 7.2-6.5 8.5Z" />
      <Path d="M8.5 12.5c0-2-1.2-3.6-3-4.3" />
    </>
  ),
  progress: (
    <>
      <Path d="M5 20v-6M10 20V9M15 20v-4M20 20V5" />
    </>
  ),
  profile: (
    <>
      <Circle cx="12" cy="8" r="4" />
      <Path d="M4 20.5c.6-3.9 3.9-6.5 8-6.5s7.4 2.6 8 6.5" />
    </>
  ),
  'chevron-right': <Path d="m9 5 7 7-7 7" />,
  'chevron-left': <Path d="m15 5-7 7 7 7" />,
  plus: <Path d="M12 5v14M5 12h14" />,
  close: <Path d="M6 6l12 12M18 6 6 18" />,
  check: <Path d="m5 12.5 4.5 4.5L19 7.5" />,
  camera: (
    <>
      <Path d="M4 7.5h3l1.8-2.5h6.4L17 7.5h3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1Z" />
      <Circle cx="12" cy="13.5" r="3.5" />
    </>
  ),
  scan: (
    <>
      <Path d="M4 8.5V5a1 1 0 0 1 1-1h3.5M15.5 4H19a1 1 0 0 1 1 1v3.5M20 15.5V19a1 1 0 0 1-1 1h-3.5M8.5 20H5a1 1 0 0 1-1-1v-3.5" />
      <Path d="M7.5 12h9" />
    </>
  ),
  flame: (
    <Path d="M12 3c1 3.4 5 5.6 5 10.4a5 5 0 0 1-10 0c0-2.4 1.2-4 2.5-5 .2 1.8 1 2.8 2 3.3C11 9.4 11 6.1 12 3Z" />
  ),
  scale: (
    <>
      <Rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <Path d="M8 10a5.5 5.5 0 0 1 8 0M12 10l1.6-2" />
    </>
  ),
  calendar: (
    <>
      <Rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <Path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  timer: (
    <>
      <Circle cx="12" cy="13.5" r="7.5" />
      <Path d="M12 13.5v-4M9.5 2.75h5M18.5 6.5l1.2-1.2" />
    </>
  ),
  play: <Path d="M8 5.5v13l10.5-6.5L8 5.5Z" />,
  crown: (
    <>
      <Path d="M4.5 17 3 7.5l5 4 4-6 4 6 5-4-1.5 9.5h-15Z" />
      <Path d="M5 20.5h14" />
    </>
  ),
  sparkle: <Path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3ZM18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />,
  alert: (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 7.5V13M12 16.5v.01" />
    </>
  ),
  search: (
    <>
      <Circle cx="11" cy="11" r="6.5" />
      <Path d="m20 20-4.3-4.3" />
    </>
  ),
  sliders: (
    <>
      <Path d="M4 7h9M17 7h3M4 17h4M12 17h8" />
      <Circle cx="15" cy="7" r="2" />
      <Circle cx="10" cy="17" r="2" />
    </>
  ),
  'arrow-up': <Path d="M12 19V5M6 11l6-6 6 6" />,
  'arrow-down': <Path d="M12 5v14M6 13l6 6 6-6" />,
  copy: (
    <>
      <Rect x={8.5} y={8.5} width={11.5} height={11.5} rx={2.5} />
      <Path d="M15.5 8.5V6A2 2 0 0 0 13.5 4H6A2 2 0 0 0 4 6v7.5a2 2 0 0 0 2 2h2.5" />
    </>
  ),
  trash: <Path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />,
  edit: <Path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" />,
  trend: <Path d="m4 17 5.5-5.5 4 4L20 9M15 9h5v5" />,
  cloud: <Path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4 4 0 0 1 0 10H7Z" />,
  star: <Path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" />,
  swap: <Path d="M4 8.5h13.5M14 5l3.5 3.5L14 12M20 15.5H6.5M10 12l-3.5 3.5L10 19" />,
  lock: (
    <>
      <Rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
} as const;

export type IconName = keyof typeof glyphs;
export const iconNames = Object.keys(glyphs) as IconName[];

const filled: ReadonlySet<IconName> = new Set<IconName>(['play']);

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export const Icon = memo(function Icon({ name, size = 24, color = colors.text, strokeWidth = 1.75 }: IconProps) {
  const isFilled = filled.has(name);
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFilled ? color : 'none'}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
    >
      {glyphs[name]}
    </Svg>
  );
});
