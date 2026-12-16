import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChipGroup } from '@/components/ui/ChoiceList';
import { confirmAsync, Notice } from '@/components/ui/Feedback';
import { IconButton } from '@/components/ui/IconButton';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { useDeleteMealPlan, useLogPlannedMeals, useMealPlan } from '@/features/mealplan/api';
import { DayTotalsCard, MealCard, PlanNote } from '@/features/mealplan/components';
import { DIET_OPTIONS } from '@/features/mealplan/templates';
import { MEAL_LABELS, sumMacros } from '@/features/nutrition/derive';
import { longDate } from '@/features/progress/derive';
import { usePlan } from '@/features/subscription/api';
import { CardError } from '@/features/workout/components';
import { todayISO, toISODate } from '@/lib/dates';
import { spacing } from '@/theme';
import type { MealPlanItemRow, MealPlanRow } from '@/types/database';

/** One saved plan: read it day by day and log its meals to today's diary. */
export default function MealPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const query = useMealPlan(id);

  if (query.isError) {
    return (
      <Screen>
        <ScreenHeader title="Meal plan" back />
        <CardError error={query.error} onRetry={query.refetch} />
      </Screen>
    );
  }
  if (query.isPending) {
    return (
      <Screen>
        <ScreenHeader title="Meal plan" back />
        <Card>
          <Skeleton height={28} width="50%" />
          <Skeleton height={14} style={styles.gapSm} />
        </Card>
      </Screen>
    );
  }
  if (!query.data) {
    return (
      <Screen>
        <ScreenHeader title="Meal plan" back />
        <Card>
          <EmptyState
            icon="nutrition"
            title="Plan not found"
            message="It may have been deleted."
            action={{ label: 'All meal plans', onPress: () => router.replace('/meal-plans') }}
          />
        </Card>
      </Screen>
    );
  }
  return <PlanView plan={query.data.plan} items={query.data.items} refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />;
}

function PlanView({ plan, items, refreshing, onRefresh }: { plan: MealPlanRow; items: MealPlanItemRow[]; refreshing: boolean; onRefresh: () => void }) {
  const router = useRouter();
  const subscription = usePlan();
  const remove = useDeleteMealPlan();
  const log = useLogPlannedMeals();
  const [dayIndex, setDayIndex] = useState(0);
  const [logged, setLogged] = useState<string | null>(null);

  const dayNumbers = [...new Set(items.map((i) => i.day_index))].sort((a, b) => a - b);
  const current = dayNumbers.includes(dayIndex) ? dayIndex : (dayNumbers[0] ?? 0);
  const meals = items.filter((i) => i.day_index === current).sort((a, b) => a.position - b.position);
  const totals = sumMacros(meals.map((m) => ({ calories: Number(m.calories), protein_g: Number(m.protein_g), carbs_g: Number(m.carbs_g), fat_g: Number(m.fat_g) })));
  const targets = {
    calories: plan.calorie_target,
    protein_g: Number(plan.protein_g),
    carbs_g: plan.preferences.carbs_g,
    fat_g: plan.preferences.fat_g,
  };
  const diet = DIET_OPTIONS.find((d) => d.value === plan.preferences.diet)?.label;
  const readOnly = subscription.state != null && subscription.state.kind !== 'premium';

  const logMeals = (rows: MealPlanItemRow[], label: string) => {
    setLogged(null);
    log.mutate({ items: rows, dateISO: todayISO() }, { onSuccess: () => setLogged(label) });
  };

  const onDelete = async () => {
    const ok = await confirmAsync('Delete this plan?', `"${plan.name}" will be removed. Food you already logged stays in your diary.`, 'Delete');
    if (!ok) return;
    remove.mutate(plan.id, { onSuccess: () => router.back() });
  };

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={onRefresh}
      footer={
        <>
          {log.isError ? <Notice message={friendlyError(log.error)} /> : null}
          {logged ? <Notice tone="success" message={`${logged} added to today's diary.`} /> : null}
          <Button
            label={dayNumbers.length > 1 ? `Log day ${current + 1} to today` : 'Log whole day to today'}
            icon="plus"
            onPress={() => logMeals(meals, dayNumbers.length > 1 ? `Day ${current + 1}` : 'The whole day')}
            loading={log.isPending}
            disabled={meals.length === 0}
          />
        </>
      }
    >
      <ScreenHeader
        title={plan.name}
        subtitle={[`Saved ${longDate(toISODate(new Date(plan.created_at)))}`, diet].filter(Boolean).join(' · ')}
        back
        right={<IconButton icon="trash" label="Delete plan" tone="danger" onPress={() => void onDelete()} disabled={remove.isPending} />}
      />
      {remove.isError ? <Notice message={friendlyError(remove.error)} /> : null}
      {readOnly ? (
        <Notice tone="info" message="This plan stays yours to read and log. Making new plans needs Premium." />
      ) : null}

      {dayNumbers.length > 1 ? (
        <ChipGroup
          options={dayNumbers.map((d) => ({ value: String(d), title: `Day ${d + 1}` }))}
          value={String(current)}
          onChange={(v) => setDayIndex(Number(v))}
          accessibilityLabel="Day"
        />
      ) : null}

      <DayTotalsCard totals={totals} targets={targets} />
      {meals.map((m) => (
        <MealCard
          key={m.id}
          meal={m.meal_type}
          title={m.name}
          foods={m.ingredients.map((f, i) => ({
            key: `${f.food_id}-${i}`,
            name: f.name,
            servings: Number(f.servings),
            serving_label: f.serving_label,
            calories: Number(f.calories),
          }))}
          totals={{ calories: Number(m.calories), protein_g: Number(m.protein_g), carbs_g: Number(m.carbs_g), fat_g: Number(m.fat_g) }}
          action={
            <Button
              label={`Log ${MEAL_LABELS[m.meal_type].toLowerCase()} to today`}
              icon="plus"
              variant="ghost"
              size="md"
              onPress={() => logMeals([m], MEAL_LABELS[m.meal_type])}
              disabled={log.isPending}
            />
          }
        />
      ))}
      <Text variant="footnote" color="textMuted">
        {"Logging adds each food to today's diary with the values saved in this plan. You can edit or delete them there."}
      </Text>
      <PlanNote />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gapSm: { marginTop: spacing.sm },
});
