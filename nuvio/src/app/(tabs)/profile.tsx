import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { UpcomingFeature } from '@/components/dev/UpcomingFeature';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { confirmAsync } from '@/components/ui/Feedback';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { signOut } from '@/features/auth/api';
import { useProfile } from '@/features/profile/api';
import { TargetsSummary } from '@/features/profile/components';
import { currentWeightKg, goalTargets } from '@/features/profile/forms';
import { ACTIVITY_OPTIONS, GOAL_OPTIONS, labelFor } from '@/features/profile/options';
import { ageOn } from '@/features/profile/targets';
import { formatHeight, formatWeight } from '@/features/profile/units';
import { useBackendStatus } from '@/features/system/useBackendStatus';
import { parseISODate } from '@/lib/dates';
import { colors, spacing } from '@/theme';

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
  const { data } = useProfile();
  const [signingOut, setSigningOut] = useState(false);
  const version = Constants.expoConfig?.version ?? 'dev';

  const onSignOut = async () => {
    const ok = await confirmAsync('Sign out?', 'You can sign back in at any time with your email and password.', 'Sign out');
    if (!ok) return;
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  const profile = data?.profile;
  const goal = data?.goal ?? null;
  const units = profile?.unit_system ?? 'metric';
  const dob = parseISODate(profile?.date_of_birth ?? '');
  const weightKg = data ? currentWeightKg(data) : null;
  const detailsLine = [
    dob ? `${ageOn(dob, new Date())} years` : null,
    profile?.height_cm != null ? formatHeight(Number(profile.height_cm), units) : null,
    weightKg !== null ? formatWeight(weightKg, units) : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Screen>
      <ScreenHeader title="Profile" subtitle="Account, goals and settings" />

      <Card>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text variant="title3" color="accentLight">
              {initials(profile?.display_name)}
            </Text>
          </View>
          <View style={styles.userText}>
            <Text variant="headline" numberOfLines={1}>
              {profile?.display_name || 'Your account'}
            </Text>
            <Text variant="footnote" color="textSecondary" numberOfLines={1}>
              {data?.email}
            </Text>
          </View>
          {goal ? <Badge label={labelFor(GOAL_OPTIONS, goal.goal_type)} tone="accent" /> : null}
        </View>
      </Card>

      <SectionTitle
        right={
          goal?.targets_source === 'custom' ? <Badge label="Custom" tone="neutral" /> : goal ? <Badge label="Calculated" tone="neutral" /> : undefined
        }
      >
        Daily targets
      </SectionTitle>
      {goal ? (
        <Card variant="accent">
          <TargetsSummary targets={goalTargets(goal)} />
          <Button
            label="Adjust targets"
            variant="secondary"
            size="md"
            icon="sliders"
            onPress={() => router.push('/settings/targets')}
            style={styles.gapTop}
          />
        </Card>
      ) : (
        <Card>
          <Text variant="footnote" color="textSecondary">
            Set your goal to get daily calorie and macro targets.
          </Text>
        </Card>
      )}

      <SectionTitle>Your details</SectionTitle>
      <Card padding="sm">
        <ListRow
          icon="profile"
          title="Personal details"
          subtitle={detailsLine || 'Name, age, height and units'}
          onPress={() => router.push('/settings/details')}
        />
        <ListRow
          icon="trend"
          title="Goal and activity"
          subtitle={goal ? `${labelFor(GOAL_OPTIONS, goal.goal_type)} · ${labelFor(ACTIVITY_OPTIONS, goal.activity_level)}` : 'Not set'}
          onPress={() => router.push('/settings/goal')}
        />
      </Card>

      <UpcomingFeature
        phase={6}
        icon="crown"
        title="NUVIO Premium"
        description="Personalized workout plans and progression, meal planning from your targets, and advanced workout, nutrition and body analytics."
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

      <Button label="Sign out" variant="destructive" onPress={() => void onSignOut()} loading={signingOut} />
      <Text variant="caption" color="textMuted" align="center">
        NUVIO {version} · development build
      </Text>
    </Screen>
  );
}

function initials(name: string | null | undefined): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0]![0]! + parts[parts.length - 1]![0]! : (parts[0]?.slice(0, 2) ?? '');
  return letters.toUpperCase() || '·';
}

const styles = StyleSheet.create({
  statusHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gapTop: { marginTop: spacing.md },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: colors.accentDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userText: { flex: 1, gap: 2 },
});
