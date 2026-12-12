import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { MealPicker } from '@/features/nutrition/components';
import { dayParam, dayTitle, formatKcal, formatMacros, isMealType, MEAL_LABELS, mealForTime } from '@/features/nutrition/derive';
import { useSaveScan, useScan, type ScanView } from '@/features/scanner/api';
import { AiEstimateNote, ConfidenceBadge } from '@/features/scanner/components';
import { itemError, itemMacros, toEditable, totalMacros, type EditableItem } from '@/features/scanner/derive';
import { CardError } from '@/features/workout/components';
import { todayISO } from '@/lib/dates';
import { colors, radius, spacing } from '@/theme';
import type { MealType } from '@/types/database';

/** The AI's estimate for one photo: review, edit and save it to the diary. */
export default function ScanResultScreen() {
  const params = useLocalSearchParams<{ id: string; date?: string; meal?: string }>();
  const router = useRouter();
  const scan = useScan(params.id);
  const today = todayISO();
  const date = dayParam(params.date, today);

  if (scan.isError) {
    return (
      <Screen>
        <ScreenHeader title="AI estimate" back />
        <CardError error={scan.error} onRetry={scan.refetch} />
      </Screen>
    );
  }
  if (scan.isPending) {
    return (
      <Screen>
        <ScreenHeader title="AI estimate" back />
        <Card>
          <Skeleton height={180} />
          <Skeleton height={24} width="60%" style={styles.gap} />
        </Card>
      </Screen>
    );
  }
  if (!scan.data) {
    return (
      <Screen>
        <ScreenHeader title="AI estimate" back />
        <Card>
          <EmptyState icon="scan" title="Scan not found" message="It may have been deleted." action={{ label: 'Go back', onPress: () => router.back() }} />
        </Card>
      </Screen>
    );
  }
  return (
    <ScanReview
      key={scan.data.id}
      scan={scan.data}
      date={date}
      today={today}
      initialMeal={isMealType(params.meal) ? params.meal : mealForTime(new Date())}
    />
  );
}

function ScanReview({ scan, date, today, initialMeal }: { scan: ScanView; date: string; today: string; initialMeal: MealType }) {
  const router = useRouter();
  const save = useSaveScan();
  const [items, setItems] = useState<EditableItem[]>(() => toEditable(scan.result));
  const [meal, setMeal] = useState<MealType>(initialMeal);
  const [touched, setTouched] = useState(false);

  const totals = totalMacros(items);
  const hasErrors = items.some((i) => itemError(i) !== null);
  const update = (key: string, patch: Partial<EditableItem>) =>
    setItems((list) => list.map((it) => (it.key === key ? { ...it, ...patch } : it)));
  const remove = (key: string) => setItems((list) => list.filter((it) => it.key !== key));

  const onSave = async () => {
    setTouched(true);
    if (items.length === 0 || hasErrors) return;
    try {
      await save.mutateAsync({ scanId: scan.id, items, meal, dateISO: date });
      router.dismissTo('/nutrition');
    } catch {
      // Shown below via save.error.
    }
  };

  const photo = scan.photoUrl ? (
    <View style={styles.photoBox}>
      <Image source={{ uri: scan.photoUrl }} style={styles.photo} resizeMode="cover" accessibilityLabel="Scanned meal photo" />
    </View>
  ) : null;

  if (!scan.result.is_food) {
    return (
      <Screen>
        <ScreenHeader title="AI estimate" subtitle={dayTitle(date, today)} back />
        {photo}
        <Card>
          <EmptyState
            icon="scan"
            title="No food found"
            message={scan.result.note || 'The AI could not see a meal in this photo. Try a clear photo taken from above.'}
            action={{ label: 'Scan again', onPress: () => router.replace({ pathname: '/food/scan', params: { date } }) }}
          />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          {save.isError ? <Notice message={friendlyError(save.error)} /> : null}
          {touched && hasErrors ? <Notice message="Fix the highlighted items first." /> : null}
          <Button
            label={`Save to ${MEAL_LABELS[meal].toLowerCase()}`}
            icon="check"
            onPress={() => void onSave()}
            loading={save.isPending}
            disabled={items.length === 0}
          />
        </>
      }
    >
      <ScreenHeader title="AI estimate" subtitle={dayTitle(date, today)} back />
      {photo}
      <View style={styles.badges}>
        <Badge label="AI estimate" tone="accent" icon="sparkle" />
        <ConfidenceBadge confidence={scan.result.confidence} />
      </View>
      {scan.result.note ? (
        <Text variant="callout" color="textSecondary">
          {scan.result.note}
        </Text>
      ) : null}

      <Card variant="accent">
        <Text variant="caption" color="textSecondary">
          {`Estimated total · ${items.length} ${items.length === 1 ? 'item' : 'items'}`}
        </Text>
        <Text variant="metric" accessibilityLabel={`About ${totals.calories} calories`}>
          {`≈ ${formatKcal(totals.calories)}`}
        </Text>
        <View style={styles.macroRow}>
          <Macro label="Protein" value={totals.protein_g} color={colors.protein} />
          <Macro label="Carbs" value={totals.carbs_g} color={colors.carbs} />
          <Macro label="Fat" value={totals.fat_g} color={colors.fat} />
        </View>
      </Card>

      <SectionTitle>Items</SectionTitle>
      {items.length === 0 ? (
        <Card>
          <EmptyState
            icon="nutrition"
            title="All items removed"
            message="Scan again, or go back and log this meal by search."
            action={{ label: 'Scan again', onPress: () => router.replace({ pathname: '/food/scan', params: { date } }) }}
          />
        </Card>
      ) : (
        items.map((it, index) => {
          const m = itemMacros(it);
          const error = touched ? itemError(it) : null;
          return (
            <Card key={it.key} padding="md">
              <TextField
                label={`Item ${index + 1}`}
                value={it.name}
                onChangeText={(t) => update(it.key, { name: t })}
                maxLength={80}
                error={error === 'Enter a name' || error === 'Use 80 characters or fewer' ? error : null}
              />
              <View style={styles.itemRow}>
                <View style={styles.flex}>
                  <TextField
                    label="Portion"
                    value={it.gramsText}
                    onChangeText={(t) => update(it.key, { gramsText: t })}
                    keyboardType="number-pad"
                    suffix="g"
                    selectTextOnFocus
                    error={error === 'Enter grams between 1 and 3000' ? error : null}
                  />
                </View>
                <Button label="Remove" variant="ghost" fullWidth={false} onPress={() => remove(it.key)} accessibilityLabel={`Remove ${it.name || 'item'}`} />
              </View>
              <Text variant="footnote" color="textSecondary">
                {m ? `${formatKcal(m.calories)} · ${formatMacros(m)}` : 'Enter a portion to see the values'}
              </Text>
            </Card>
          );
        })
      )}

      <SectionTitle>Meal</SectionTitle>
      <MealPicker value={meal} onChange={setMeal} />
      <AiEstimateNote />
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
        <Text variant="headline">{`${Math.round(value)} g`}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: spacing.md },
  photoBox: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surface },
  photo: { width: '100%', height: '100%' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  macroRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  macro: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  itemRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, marginVertical: spacing.sm },
  flex: { flex: 1 },
});
