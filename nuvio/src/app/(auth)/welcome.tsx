import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icons/Icon';
import { Logo } from '@/components/icons/Logo';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Feedback';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthProvider';
import { colors, radius, spacing } from '@/theme';

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'nutrition', title: 'Nutrition tracking', text: 'Calories and macros from a searchable food database' },
  { icon: 'dumbbell', title: 'Smart workouts', text: 'Plans built around your goal and experience' },
  { icon: 'trend', title: 'Real progress', text: 'Track weight, training and nutrition in one place' },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { configured } = useAuth();

  return (
    <Screen>
      <View style={styles.hero}>
        <Logo size={56} showTagline />
      </View>

      <View style={styles.features}>
        {FEATURES.map((f) => (
          <View key={f.title} style={styles.feature}>
            <View style={styles.featureIcon}>
              <Icon name={f.icon} size={22} color={colors.accent} />
            </View>
            <View style={styles.featureText}>
              <Text variant="headline">{f.title}</Text>
              <Text variant="footnote" color="textSecondary">
                {f.text}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {!configured ? (
        <Notice
          tone="info"
          title="Backend not configured"
          message="Add your Supabase URL and key to the .env file and restart the app to enable accounts (docs/SETUP.md, step 5)."
        />
      ) : null}

      <View style={styles.actions}>
        <Button label="Create account" onPress={() => router.push('/sign-up')} disabled={!configured} />
        <Button label="I already have an account" variant="secondary" onPress={() => router.push('/sign-in')} disabled={!configured} />
        {__DEV__ ? (
          <Button label="Design system" variant="ghost" size="md" icon="sliders" onPress={() => router.push('/design-system')} />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: spacing.huge, paddingBottom: spacing.xxl },
  features: { gap: spacing.md },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: { flex: 1, gap: 2 },
  actions: { gap: spacing.md, marginTop: spacing.lg },
});
