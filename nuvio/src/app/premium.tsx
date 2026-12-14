import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { usePlan } from '@/features/subscription/api';
import { FeatureList, PlanBadge } from '@/features/subscription/components';
import { FREE_FEATURES, PREMIUM_FEATURES, PREMIUM_PRICE, planDetail, planTitle } from '@/features/subscription/derive';
import { colors, radius, spacing } from '@/theme';

/**
 * What Free includes, what Premium adds, and the user's current plan. There is no purchase
 * button: in-app purchases arrive with the App Store / Google Play launch (Phase 8), and until
 * then nothing in NUVIO can take payment.
 */
export default function PremiumScreen() {
  const plan = usePlan();

  return (
    <Screen refreshing={plan.isRefetching} onRefresh={() => void plan.refetch()}>
      <ScreenHeader back title="NUVIO Premium" subtitle="Plans and insights built from your own training and food" />

      <SectionTitle>Your plan</SectionTitle>
      {plan.isError ? (
        <Card>
          <ErrorState title="Couldn't load your plan" message={friendlyError(plan.error)} onRetry={() => void plan.refetch()} />
        </Card>
      ) : !plan.state ? (
        <Card>
          <Skeleton height={22} width="50%" />
          <Skeleton height={14} style={styles.gapTop} />
        </Card>
      ) : (
        <Card variant={plan.state.kind === 'premium' ? 'accent' : 'default'}>
          <View style={styles.planHead}>
            <Text variant="title3" style={styles.flex}>
              {planTitle(plan.state)}
            </Text>
            <PlanBadge state={plan.state} />
          </View>
          <Text variant="callout" color="textSecondary" style={styles.gapTopSm}>
            {planDetail(plan.state)}
          </Text>
          {plan.state.kind === 'ended' ? (
            <Text variant="footnote" color="textMuted" style={styles.gapTopSm}>
              Saved meal plans stay readable, your workout plans stay usable, and Premium features open again when you resubscribe.
            </Text>
          ) : null}
        </Card>
      )}

      <SectionTitle>Premium adds</SectionTitle>
      <FeatureList features={PREMIUM_FEATURES} />
      <Text variant="footnote" color="textMuted">
        Premium features are calculated from what you log and from NUVIO&apos;s exercise and food libraries. Results are guidance and
        estimates, not medical advice.
      </Text>

      <SectionTitle>Free, always</SectionTitle>
      <FeatureList features={FREE_FEATURES} />

      <SectionTitle>Price</SectionTitle>
      <Card>
        <View style={styles.priceRow}>
          <View style={styles.priceIcon}>
            <Icon name="crown" size={22} color={colors.accentLight} />
          </View>
          <View style={styles.flex}>
            <Text variant="title2">{PREMIUM_PRICE}</Text>
            <Text variant="footnote" color="textSecondary">
              Planned price in Malaysia, billed by the App Store or Google Play. Cancel any time in the store.
            </Text>
          </View>
        </View>
      </Card>
      <Notice
        tone="info"
        title="Subscriptions open at launch"
        message="You can subscribe once NUVIO is released on the App Store and Google Play. This version can't take payments, so nothing is charged."
      />

      <SectionTitle>If Premium ends</SectionTitle>
      <Card>
        <Text variant="callout" color="textSecondary">
          Nothing is deleted. Everything you logged stays in your account, saved meal plans stay readable, workout plans stay usable, and
          all Free features keep working.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gapTop: { marginTop: spacing.md },
  gapTopSm: { marginTop: spacing.sm },
  planHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  priceIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
