import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChipGroup } from '@/components/ui/ChoiceList';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { usePlannerFoods, useSaveMealPlan } from '@/features/mealplan/api';
import { DayTotalsCard, MealCard, PlanNote } from '@/features/mealplan/components';
import { generatePlan, MealPlanError, missingFoods, swapMeal, type MealPlanDraft, type PlanFood, type PlanOptions, type Targets } from '@/features/mealplan/generate';
import { DIET_OPTIONS, type Diet } from '@/features/mealplan/templates';
import { MEAL_LABELS } from '@/features/nutrition/derive';
import { useProfile } from '@/features/profile/api';
import { PremiumGate } from '@/features/subscription/components';
import { CardError } from '@/features/workout/components';
import { formatInt } from '@/lib/format';
import { spacing } from '@/theme';

type DaysChoice = '1' | '3' | '7';
type SnackChoice = 'yes' | 'no';

const DAYS_OPTIONS: readonly { value: DaysChoice; label: string }[] = [
  { value: '1', label: '1 day' },
  { value: '3', label: '3 days' },
  { value: '7', label: '7 days' },
];
const SNACK_OPTIONS: readonly { value: SnackChoice; label: string }[] = [
  { value: 'yes', label: '3 meals + snack' },
  { value: 'no', label: '3 meals' },
];
const DIET_CHIPS = DIET_OPTIONS.map((d) => ({ value: d.value, title: d.label }));

/** Premium: build a meal plan from the food library to fit the saved targets. */
export default function NewMealPlanScreen() {
  return (
    <PremiumGate
      title="Meal planner"
      description="NUVIO builds day plans from its food library to fit your calorie, protein, carb and fat targets."
    >
      <Planner />
    </PremiumGate>
  );
}

function Planner() {
  const router = useRouter();
  const profile = useProfile();
  const foods = usePlannerFoods();
  const goal = profile.data?.goal ?? null;

  if (profile.isError || foods.isError) {
    const retry = () => void Promise.all([profile.refetch(), foods.refetch()]);
    return (
      <Shell>
        <CardError error={profile.error ?? foods.error} onRetry={retry} />
      </Shell>
    );
  }
  if (profile.isPending || foods.isPending) {
    return (
      <Shell>
        <Card>
          <Skeleton height={20} width="60%" />
          <Skeleton height={14} style={styles.gapSm} />
        </Card>
      </Shell>
    );
  }
  if (!goal) {
    return (
      <Shell>
        <Card>
          <EmptyState
            icon="nutrition"
            title="Set your goal first"
            message="Plans are built to fit your calorie and macro targets, which come from your goal."
            action={{ label: 'Set goal', onPress: () => router.push('/settings/goal') }}
          />
        </Card>
      </Shell>
    );
  }
  const targets: Targets = { calories: goal.calorie_target, protein_g: goal.protein_g, carbs_g: goal.carbs_g, fat_g: goal.fat_g };
  return <PlannerForm foods={foods.data} targets={targets} />;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <Screen>
      <ScreenHeader title="New meal plan" back />
      {children}
    </Screen>
  );
}

function PlannerForm({ foods, targets }: { foods: PlanFood[]; targets: Targets }) {
  const router = useRouter();
  const save = useSaveMealPlan();
  const [days, setDays] = useState<DaysChoice>('1');
  const [snacks, setSnacks] = useState<SnackChoice>('yes');
  const [diet, setDiet] = useState<Diet>('any');
  const [draft, setDraft] = useState<MealPlanDraft | null>(null);
  const [options, setOptions] = useState<PlanOptions | null>(null);
  const [dayIndex, setDayIndex] = useState(0);
  const [tried, setTried] = useState<Record<string, string[]>>({});
  const [name, setName] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const missing = missingFoods(foods);

  const create = () => {
    const next: PlanOptions = { days: Number(days), snacks: snacks === 'yes', diet, seed: Date.now() % 2_147_483_647 };
    try {
      const plan = generatePlan(foods, targets, next);
      setDraft(plan);
      setOptions(next);
      setDayIndex(0);
      setTried({});
      setName(`${next.days}-day plan · ${formatInt(targets.calories)} kcal`);
      setProblem(null);
      save.reset();
    } catch (e) {
      setDraft(null);
      setProblem(e instanceof MealPlanError ? e.message : friendlyError(e));
    }
  };

  const swap = (mealIndex: number) => {
    if (!draft || !options) return;
    const key = `${dayIndex}-${mealIndex}`;
    const current = draft.days[dayIndex]?.meals[mealIndex];
    const seen = [...(tried[key] ?? []), ...(current ? [current.templateId] : [])];
    let next = swapMeal(foods, targets, options, draft, dayIndex, mealIndex, seen);
    let nextSeen = seen;
    if (!next) {
      // Every option has been shown once: start the round again, skipping only the current meal.
      nextSeen = current ? [current.templateId] : [];
      next = swapMeal(foods, targets, options, draft, dayIndex, mealIndex, nextSeen);
    }
    if (!next) return;
    setDraft(next);
    setTried((t) => ({ ...t, [key]: nextSeen }));
  };

  const onSave = () => {
    if (!draft || !options) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setProblem('Give the plan a name.');
      return;
    }
    setProblem(null);
    save.mutate(
      {
        name: trimmed,
        draft,
        preferences: {
          days: options.days,
          snacks: options.snacks,
          diet: options.diet,
          seed: options.seed,
          carbs_g: targets.carbs_g,
          fat_g: targets.fat_g,
        },
      },
      { onSuccess: (id) => router.replace({ pathname: '/meal-plans/[id]', params: { id } }) },
    );
  };

  const day = draft?.days[dayIndex];

  return (
    <Screen
      footer={
        draft ? (
          <>
            {save.isError ? <Notice message={friendlyError(save.error)} /> : null}
            <Button label="Save plan" icon="check" onPress={onSave} loading={save.isPending} />
          </>
        ) : undefined
      }
    >
      <ScreenHeader title="New meal plan" subtitle="Built from the NUVIO food library" back />

      <Card>
        <Text variant="subhead" color="textSecondary">
          Your daily targets
        </Text>
        <Text variant="headline" style={styles.gapXs}>
          {`${formatInt(targets.calories)} kcal · P ${targets.protein_g} g · C ${targets.carbs_g} g · F ${targets.fat_g} g`}
        </Text>
        <Text variant="footnote" color="textMuted" style={styles.gapXs}>
          From your goal. Change them in Profile → Targets.
        </Text>
      </Card>

      <Field label="Length">
        <SegmentedControl options={DAYS_OPTIONS} value={days} onChange={setDays} accessibilityLabel="Plan length" />
      </Field>
      <Field label="Meals a day">
        <SegmentedControl options={SNACK_OPTIONS} value={snacks} onChange={setSnacks} accessibilityLabel="Meals a day" />
      </Field>
      <Field label="Food preference">
        <ChipGroup options={DIET_CHIPS} value={diet} onChange={setDiet} accessibilityLabel="Food preference" />
      </Field>

      {missing.length > 0 ? (
        <Notice
          tone="info"
          message={`${missing.length} library ${missing.length === 1 ? 'food is' : 'foods are'} missing, so some meals are left out. Run the nutrition migration again to restore them.`}
        />
      ) : null}
      {problem ? <Notice message={problem} /> : null}

      <Button label={draft ? 'Generate another' : 'Create plan'} icon="sparkle" variant={draft ? 'secondary' : 'primary'} onPress={create} />

      {draft && day ? (
        <>
          {draft.days.length > 1 ? (
            <ChipGroup
              options={draft.days.map((_, i) => ({ value: String(i), title: `Day ${i + 1}` }))}
              value={String(dayIndex)}
              onChange={(v) => setDayIndex(Number(v))}
              accessibilityLabel="Day"
            />
          ) : null}
          <DayTotalsCard totals={day.totals} targets={targets} />
          {day.meals.map((m, mealIndex) => (
            <MealCard
              key={`${dayIndex}-${mealIndex}`}
              meal={m.meal}
              title={m.title}
              foods={m.foods.map((f, i) => ({
                key: `${f.food.id}-${i}`,
                name: f.food.name,
                servings: f.servings,
                serving_label: f.food.serving_label,
                calories: f.values.calories,
              }))}
              totals={m.totals}
              action={
                <Button
                  label={`Swap ${MEAL_LABELS[m.meal].toLowerCase()}`}
                  icon="swap"
                  variant="ghost"
                  size="md"
                  onPress={() => swap(mealIndex)}
                />
              }
            />
          ))}
          <SectionTitle>Save</SectionTitle>
          <TextField label="Plan name" value={name} onChangeText={setName} maxLength={80} />
        </>
      ) : null}
      <PlanNote />
    </Screen>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text variant="subhead" color="textSecondary">
        {label}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  gapXs: { marginTop: 2 },
  gapSm: { marginTop: spacing.sm },
  field: { gap: spacing.sm },
});
