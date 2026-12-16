import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Feedback';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { useMealPlans } from '@/features/mealplan/api';
import { PlanNote } from '@/features/mealplan/components';
import { usePlan } from '@/features/subscription/api';
import { LockedFeature } from '@/features/subscription/components';
import { CardError } from '@/features/workout/components';
import { formatInt } from '@/lib/format';
import { spacing } from '@/theme';

/** Saved meal plans, and the way to a new one (Premium). */
export default function MealPlansScreen() {
  const router = useRouter();
  const plan = usePlan();
  const plans = useMealPlans();
  const premium = plan.state?.kind === 'premium';
  const list = plans.data ?? [];

  return (
    <Screen refreshing={plans.isRefetching} onRefresh={() => void Promise.all([plans.refetch(), plan.refetch()])}>
      <ScreenHeader title="Meal plans" subtitle="Day plans that fit your calorie and macro targets" back />

      {plan.state && !premium ? (
        <LockedFeature
          title="Meal planner"
          description="NUVIO builds day plans from its food library to fit your calorie, protein, carb and fat targets. Swap any meal, save as many plans as you like and log a meal in one tap."
          ended={plan.state.kind === 'ended'}
          onSeePremium={() => router.push('/premium')}
        />
      ) : premium ? (
        <Button label="New meal plan" icon="plus" onPress={() => router.push('/meal-plans/new')} />
      ) : null}

      {plans.isError ? (
        <CardError error={plans.error} onRetry={plans.refetch} />
      ) : plans.isPending ? (
        <Card>
          <Skeleton height={18} />
          <Skeleton height={18} width="70%" style={styles.gap} />
        </Card>
      ) : list.length > 0 ? (
        <>
          <SectionTitle>{`Saved plans · ${list.length}`}</SectionTitle>
          {!premium && plan.state ? (
            <Notice
              tone="info"
              message="Your saved plans stay here to read and log to your diary. Creating or changing plans needs Premium."
            />
          ) : null}
          <Card padding="sm">
            {list.map((p) => (
              <ListRow
                key={p.id}
                icon="nutrition"
                title={p.name}
                subtitle={`${p.days} ${p.days === 1 ? 'day' : 'days'} · ${formatInt(p.avgCalories)} kcal · ${p.avgProteinG} g protein a day`}
                onPress={() => router.push({ pathname: '/meal-plans/[id]', params: { id: p.id } })}
              />
            ))}
          </Card>
        </>
      ) : premium ? (
        <Card>
          <EmptyState icon="nutrition" title="No saved plans yet" message="Create a plan, swap anything you don't like, then save it here." />
        </Card>
      ) : null}
      <PlanNote />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: spacing.sm },
});
