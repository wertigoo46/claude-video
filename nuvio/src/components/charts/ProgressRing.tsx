import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { colors, goldGradient, motion } from '@/theme';

import { progressFraction, ringGeometry } from './geometry';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type ProgressRingProps = {
  value: number;
  target: number;
  size?: number;
  strokeWidth?: number;
  /** Solid colour. Leave unset for the gold gradient (hero ring only). */
  color?: string;
  /** Content in the middle, e.g. "620 / 850 kcal". */
  children?: ReactNode;
  accessibilityLabel?: string;
};

export function ProgressRing({ value, target, size = 160, strokeWidth = 12, color, children, accessibilityLabel }: ProgressRingProps) {
  const fraction = progressFraction(value, target);
  const { radius, circumference, center } = ringGeometry(size, strokeWidth, fraction);
  const [animated] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(animated, {
      toValue: fraction,
      duration: motion.ring,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [animated, fraction]);

  const dashOffset = animated.interpolate({ inputRange: [0, 1], outputRange: [circumference, 0] });
  const gradientId = `ring-${size}-${strokeWidth}`;

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: Math.round(target), now: Math.round(value) }}
    >
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={goldGradient[0]} />
            <Stop offset="0.6" stopColor={goldGradient[1]} />
            <Stop offset="1" stopColor={goldGradient[2]} />
          </LinearGradient>
        </Defs>
        <Circle cx={center} cy={center} r={radius} stroke={colors.track} strokeWidth={strokeWidth} fill="none" />
        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          stroke={color ?? `url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
