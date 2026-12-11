import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { UpcomingFeature } from '@/components/dev/UpcomingFeature';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useBackendStatus } from '@/features/system/useBackendStatus';
import { spacing } from '@/theme';

function BackendStatusCard() {
  const { loading, status, retry } = useBackendStatus();

  return (
    <Card>
      <View style={styles.statusHead}>
        <Text variant="headline">Backend connection</Text>
        {loading ? (
          <Skeleton width={90} height={22} rounded={11} />
        ) : status.state === 'ok' ? (
          <Badge label="Connected" tone="success" icon="check" />
        ) : status.state === 'not_configured' ? (
          <Badge label="Not configured" tone="neutral" icon="cloud" />
        ) : (
          <Badge label="Can't connect" tone="danger" icon="alert" />
        )}
      </View>
      {loading ? (
        <Skeleton height={14} style={styles.gapTop} />
      ) : status.state === 'ok' ? (
        <Text variant="footnote" color="textSecondary" style={styles.gapTop}>
          {status.host} · responded in {status.latencyMs} ms
        </Text>
      ) : status.state === 'not_configured' ? (
        <Text variant="footnote" color="textSecondary" style={styles.gapTop}>
          Add your Supabase project URL and anon key to the .env file, then restart the app. Step-by-step instructions are in
          docs/SETUP.md.
        </Text>
      ) : (
        <View style={styles.gapTop}>
          <Text variant="footnote" color="textSecondary">
            {status.state === 'error'
              ? `${status.host} answered with HTTP ${status.httpStatus}. Check that the anon key matches this project.`
              : `${status.host} could not be reached (${status.message}). Check your internet connection and the project URL.`}
          </Text>
          <Button label="Check again" variant="secondary" size="md" fullWidth={false} onPress={retry} style={styles.gapTop} />
        </View>
      )}
    </Card>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const version = Constants.expoConfig?.version ?? 'dev';

  return (
    <Screen>
      <ScreenHeader title="Profile" subtitle="Account, goals and settings" />

      <UpcomingFeature
        phase={2}
        icon="profile"
        title="Account and goals"
        description="Sign in, complete onboarding and get calorie and macro targets calculated for you."
        items={[
          'Email sign-in with secure session storage',
          'Height, weight, age, activity level, experience and goal',
          'Editable daily calorie and protein targets',
        ]}
      />
      <UpcomingFeature
        phase={8}
        icon="crown"
        title="NUVIO Premium"
        description="Unlimited AI scanning (fair use), AI meal planning and advanced analytics, bought through the App Store or Google Play."
        items={['Proposed price in Malaysia: RM14.90 / month', 'Restore purchases and manage subscription in the store']}
      />

      <SectionTitle>System</SectionTitle>
      <BackendStatusCard />
      <Card padding="sm">
        <ListRow
          icon="sliders"
          title="Design system"
          subtitle="Colours, type, components and charts"
          onPress={() => router.push('/design-system')}
        />
      </Card>
      <Text variant="caption" color="textMuted" align="center">
        NUVIO {version} · development build
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gapTop: { marginTop: spacing.md },
});
