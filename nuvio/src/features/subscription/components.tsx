import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { colors, radius, spacing } from '@/theme';

import { usePlan } from './api';
import { planDetail, planTitle, type PlanFeature, type PlanState } from './derive';

/** "Free" / "Premium" / "Ended" pill. */
export function PlanBadge({ state }: { state: PlanState }) {
  if (state.kind === 'premium') return <Badge label="Premium" tone="accent" icon="crown" />;
  if (state.kind === 'ended') return <Badge label="Ended" tone="neutral" />;
  return <Badge label="Free" tone="neutral" />;
}

/** The plan summary on Profile: current plan, one line of detail, and the way to the Premium page. */
export function SubscriptionCard() {
  const router = useRouter();
  const plan = usePlan();

  if (plan.isError) {
    return (
      <Card>
        <ErrorState title="Couldn't load your plan" message={friendlyError(plan.error)} onRetry={() => void plan.refetch()} />
      </Card>
    );
  }
  if (!plan.state) {
    return (
      <Card>
        <Skeleton height={22} width="50%" />
        <Skeleton height={14} style={styles.gapTop} />
      </Card>
    );
  }
  const premium = plan.state.kind === 'premium';
  return (
    <Card variant={premium ? 'accent' : 'default'}>
      <View style={styles.head}>
        <View style={styles.iconTile}>
          <Icon name="crown" size={22} color={colors.accentLight} />
        </View>
        <PlanBadge state={plan.state} />
      </View>
      <Text variant="title3" style={styles.gapTop}>
        {planTitle(plan.state)}
      </Text>
      <Text variant="callout" color="textSecondary">
        {planDetail(plan.state)}
      </Text>
      <Button
        label={premium ? 'Your Premium plan' : 'See what Premium adds'}
        variant={premium ? 'secondary' : 'primary'}
        size="md"
        icon="crown"
        onPress={() => router.push('/premium')}
        style={styles.gapTop}
      />
    </Card>
  );
}

/** A feature list with an honest "Coming soon" tag on anything not built yet. */
export function FeatureList({ features }: { features: readonly PlanFeature[] }) {
  return (
    <Card>
      {features.map((f, i) => (
        <View key={f.title} style={[styles.feature, i > 0 && styles.featureDivider]}>
          <View style={styles.featureIcon}>
            <Icon name={f.icon} size={20} color={colors.accentLight} />
          </View>
          <View style={styles.flex}>
            <View style={styles.featureTitle}>
              <Text variant="bodyMedium" style={styles.flex}>
                {f.title}
              </Text>
              {f.available ? <Icon name="check" size={18} color={colors.success} /> : <Badge label="Coming soon" tone="neutral" />}
            </View>
            <Text variant="footnote" color="textSecondary">
              {f.text}
            </Text>
          </View>
        </View>
      ))}
    </Card>
  );
}

/** What a non-Premium user sees in place of a Premium feature. */
export function LockedFeature({
  title,
  description,
  ended,
  onSeePremium,
}: {
  title: string;
  description: string;
  ended: boolean;
  onSeePremium: () => void;
}) {
  return (
    <Card>
      <View style={styles.head}>
        <View style={styles.iconTile}>
          <Icon name="lock" size={22} color={colors.accentLight} />
        </View>
        <Badge label="Premium" tone="accent" icon="crown" />
      </View>
      <Text variant="title3" style={styles.gapTop}>
        {title}
      </Text>
      <Text variant="callout" color="textSecondary">
        {description}
      </Text>
      {ended ? (
        <Text variant="footnote" color="textMuted" style={styles.gapTopSm}>
          Your Premium has ended. Everything you saved is kept and opens again when you resubscribe.
        </Text>
      ) : null}
      <Button label="See Premium" variant="secondary" size="md" icon="crown" onPress={onSeePremium} style={styles.gapTop} />
    </Card>
  );
}

/**
 * Shows `children` only to Premium accounts; everyone else sees what the feature does and the
 * way to Premium. This is for the screen only: the server checks Premium again on every
 * Premium action (require_premium), so hiding is never the only protection.
 */
export function PremiumGate({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  const router = useRouter();
  const plan = usePlan();
  if (plan.isError) {
    return (
      <Card>
        <ErrorState title="Couldn't check your plan" message={friendlyError(plan.error)} onRetry={() => void plan.refetch()} />
      </Card>
    );
  }
  if (!plan.state) {
    return (
      <Card>
        <Skeleton height={22} width="60%" />
        <Skeleton height={14} style={styles.gapTop} />
      </Card>
    );
  }
  if (plan.state.kind === 'premium') return <>{children}</>;
  return (
    <LockedFeature title={title} description={description} ended={plan.state.kind === 'ended'} onSeePremium={() => router.push('/premium')} />
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gapTop: { marginTop: spacing.md },
  gapTopSm: { marginTop: spacing.sm },
  flex: { flex: 1 },
  feature: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.md },
  featureDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: 2 },
});
