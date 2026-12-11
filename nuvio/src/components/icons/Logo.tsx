import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Stop } from 'react-native-svg';

import { colors, goldGradient, typography } from '@/theme';

/**
 * NUVIO monogram: a faceted "N" cut into three blades with hairline gaps, like machined metal.
 * The two stems mirror each other (one slanted at the top, one at the bottom), which keeps the
 * mark recognisable at tab-bar size.
 */
export function LogoMark({ size = 40 }: { size?: number }) {
  const height = (size * 64) / 68;
  return (
    <Svg width={size} height={height} viewBox="0 0 68 64" accessibilityLabel="NUVIO">
      <Defs>
        <LinearGradient id="nuvioGold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={goldGradient[0]} />
          <Stop offset="0.55" stopColor={goldGradient[1]} />
          <Stop offset="1" stopColor={goldGradient[2]} />
        </LinearGradient>
      </Defs>
      <Polygon points="6,58 6,13 17,6 17,58" fill="url(#nuvioGold)" />
      <Polygon points="19,6 30,6 49,51 49,58 38,58 19,13" fill="url(#nuvioGold)" />
      <Polygon points="51,6 62,6 62,51 51,58" fill="url(#nuvioGold)" />
    </Svg>
  );
}

type LogoProps = {
  /** Height of the monogram in points. The wordmark scales with it. */
  size?: number;
  showWordmark?: boolean;
  showTagline?: boolean;
};

export function Logo({ size = 40, showWordmark = true, showTagline = false }: LogoProps) {
  const scale = size / 40;
  return (
    <View style={styles.row} accessibilityRole="header" accessibilityLabel="NUVIO">
      <LogoMark size={size} />
      {showWordmark ? (
        <View style={{ marginLeft: 12 * scale }}>
          <Text
            style={[
              styles.wordmark,
              { fontSize: typography.brand.fontSize * scale * 0.8, lineHeight: typography.brand.lineHeight * scale * 0.8 },
            ]}
          >
            NUVIO
          </Text>
          {showTagline ? <Text style={styles.tagline}>Train Smarter. Live Stronger.</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  wordmark: {
    fontFamily: typography.brand.fontFamily,
    letterSpacing: typography.brand.letterSpacing,
    color: colors.accentLight,
  },
  tagline: {
    ...typography.caption,
    color: colors.textSecondary,
    letterSpacing: 2,
    marginTop: 2,
  },
});
