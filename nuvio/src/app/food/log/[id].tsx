import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/features/auth/AuthProvider';
import { friendlyError } from '@/features/auth/errors';
import { useFood, useLogFood } from '@/features/nutrition/api';
import { EstimateNote, FavouriteButton, MealPicker } from '@/features/nutrition/components';
import {
  dayParam,
  dayTitle,
  formatKcal,
  formatNumber,
  isMealType,
  MEAL_LABELS,
  mealForTime,
  resolveServings,
  scaleMacros,
  type AmountMode,
} from '@/features/nutrition/derive';
import { CardError } from '@/features/workout/components';
import { todayISO } from '@/lib/dates';
import { colors, spacing } from '@/theme';
import type { MealType } from '@/types/database';

/** One food: choose the amount and meal, see the values, add it to the diary. */
export default function LogFoodScreen() {
  const params = useLocalSearchParams<{ id: string; meal?: string; date?: string }>();
  const router = useRouter();
  const userId = useAuth().session?.user.id;
  const today = todayISO();
  const date = dayParam(params.date, today);
  const food = useFood(params.id);
  const log = useLogFood();

  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : mealForTime(new Date()));
  const [mode, setMode] = useState<AmountMode>('servings');
  const [amount, setAmount] = useState('1');
  const [touched, setTouched] = useState(false);

  if (food.isError) {
    return (
      <Screen>
        <ScreenHeader title="Food" back />
        <CardError error={food.error} onRetry={food.refetch} />
      </Screen>
    );
  }
  if (food.isPending) {
    return (
      <Screen>
        <ScreenHeader title="Food" back />
        <Card>
          <Skeleton height={24} width="60%" />
          <Skeleton height={80} style={styles.gap} />
        </Card>
      </Screen>
    );
  }
  const f = food.data;
  if (!f) {
    return (
      <Screen>
        <ScreenHeader title="Food" back />
        <Card>
          <EmptyState icon="nutrition" title="Food not found" message="It may have been deleted." action={{ label: 'Go back', onPress: () => router.back() }} />
        </Card>
      </Screen>
    );
  }

  const resolved = resolveServings(mode, amount, f);
  const values = scaleMacros(f, resolved.servings ?? 0);
  const own = f.owner_id !== null && f.owner_id === userId;

  const switchMode = (m: AmountMode) => {
    if (m === mode) return;
    // Keep the same quantity when switching between servings and grams.
    if (resolved.servings !== null && f.serving_grams) {
      setAmount(m === 'grams' ? formatNumber(Math.round(resolved.servings * f.serving_grams)) : formatNumber(resolved.servings));
    }
    setMode(m);
  };

  const onAdd = () => {
    setTouched(true);
    if (resolved.servings === null) return;
    log.mutate({ food: f, servings: resolved.servings, meal, dateISO: date }, { onSuccess: () => router.dismissTo('/nutrition') });
  };

  return (
    <Screen
      footer={
        <>
          {log.isError ? <Notice message={friendlyError(log.error)} /> : null}
          <Button
            label={`Add to ${MEAL_LABELS[meal].toLowerCase()}`}
            icon="plus"
            onPress={onAdd}
            loading={log.isPending}
          />
        </>
      }
    >
      <ScreenHeader
        title={f.name}
        subtitle={dayTitle(date, today)}
        back
        right={
          <View style={styles.headerActions}>
            {own ? <Button label="Edit" variant="ghost" fullWidth={false} onPress={() => router.push({ pathname: '/food/edit-food', params: { id: f.id } })} /> : null}
            <FavouriteButton foodId={f.id} />
          </View>
        }
      />
      <View style={styles.badges}>
        {f.brand ? <Badge label={f.brand} /> : null}
        <Badge label={own ? 'My food' : 'Built-in'} tone={own ? 'accent' : 'neutral'} />
        <Badge label={`Serving: ${f.serving_label}`} />
      </View>

      <Card variant="accent">
        <Text variant="caption" color="textSecondary">
          {resolved.servings !== null ? `For ${formatNumber(resolved.servings)} ${resolved.servings === 1 ? 'serving' : 'servings'}` : 'Enter an amount'}
        </Text>
        <Text variant="metric" accessibilityLabel={`${Math.round(values.calories)} calories`}>
          {formatKcal(values.calories)}
        </Text>
        <View style={styles.macroRow}>
          <Macro label="Protein" value={values.protein_g} color={colors.protein} />
          <Macro label="Carbs" value={values.carbs_g} color={colors.carbs} />
          <Macro label="Fat" value={values.fat_g} color={colors.fat} />
        </View>
      </Card>

      <SectionTitle>Amount</SectionTitle>
      {f.serving_grams ? (
        <SegmentedControl
          options={[
            { value: 'servings', label: 'Servings' },
            { value: 'grams', label: 'Grams' },
          ]}
          value={mode}
          onChange={switchMode}
          accessibilityLabel="Amount in"
        />
      ) : null}
      <TextField
        label={mode === 'grams' ? 'Grams' : 'Servings'}
        value={amount}
        onChangeText={(t) => {
          setAmount(t);
          setTouched(true);
        }}
        keyboardType="decimal-pad"
        suffix={mode === 'grams' ? 'g' : `× ${f.serving_label}`}
        error={touched ? resolved.error : null}
        selectTextOnFocus
      />
      {mode === 'servings' ? (
        <View style={styles.quick}>
          {['0.5', '1', '1.5', '2'].map((q) => (
            <Button key={q} label={q} variant={amount === q ? 'primary' : 'secondary'} style={styles.flex} onPress={() => setAmount(q)} />
          ))}
        </View>
      ) : null}

      <SectionTitle>Meal</SectionTitle>
      <MealPicker value={meal} onChange={setMeal} />

      {f.owner_id === null ? <EstimateNote /> : null}
    </Screen>
  );
}

function Macro({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.macro}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <View>
        <Text variant="caption" color="textSecondary">
          {label}
        </Text>
        <Text variant="headline">{`${formatNumber(Math.round(value * 10) / 10)} g`}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  gap: { marginTop: spacing.md },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  macroRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  macro: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  quick: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
});
