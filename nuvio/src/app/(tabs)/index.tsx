import { StyleSheet, View } from 'react-native';

import { UpcomingFeature } from '@/components/dev/UpcomingFeature';
import { LogoMark } from '@/components/icons/Logo';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { greetingFor } from '@/lib/format';
import { spacing } from '@/theme';

export default function HomeScreen() {
  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.greeting}>
          <Text variant="callout" color="textSecondary">
            {greetingFor(new Date())}
          </Text>
          <Text variant="title1" accessibilityRole="header">
            Let&apos;s get stronger
          </Text>
        </View>
        <LogoMark size={36} />
      </View>

      <UpcomingFeature
        phase={3}
        icon="flame"
        title="Your daily dashboard"
        description="After you create your account and profile, this screen shows your real progress for today."
        items={[
          'Calorie ring and protein, carb and fat progress against your targets',
          "Today's workout and current body weight",
          'Weekly activity summary',
          'Quick access to the AI Food Scanner',
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  greeting: { gap: 2, flex: 1 },
});
