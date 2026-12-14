import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useFavouriteFoods, useFoodSearch, useMyFoods, useRecentFoods } from '@/features/nutrition/api';
import { EstimateNote, FoodListRow } from '@/features/nutrition/components';
import { dayParam, dayTitle, isMealType, MEAL_LABELS, mealForTime } from '@/features/nutrition/derive';
import { CardError } from '@/features/workout/components';
import { todayISO } from '@/lib/dates';
import { spacing } from '@/theme';
import type { FoodRow } from '@/types/database';

type Tab = 'recent' | 'favourites' | 'mine';

/** Find a food to log: search the library, or pick from recent and own foods. */
export default function AddFoodScreen() {
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const meal = isMealType(params.meal) ? params.meal : mealForTime(new Date());
  const today = todayISO();
  const date = dayParam(params.date, today);
  const router = useRouter();

  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('recent');
  useEffect(() => {
    const t = setTimeout(() => setQuery(text), 250);
    return () => clearTimeout(t);
  }, [text]);

  const searching = query.trim().length >= 2;
  const search = useFoodSearch(query);
  const recent = useRecentFoods();
  const mine = useMyFoods();
  const favourites = useFavouriteFoods();

  const open = (food: FoodRow) => router.push({ pathname: '/food/log/[id]', params: { id: food.id, meal, date } });
  const ctx = { meal, date };

  return (
    <Screen>
      <ScreenHeader title={`Add to ${MEAL_LABELS[meal].toLowerCase()}`} subtitle={dayTitle(date, today)} back />
      <TextField
        label="Search foods"
        placeholder="e.g. nasi lemak, teh tarik, chicken"
        value={text}
        onChangeText={setText}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      <View style={styles.actions}>
        <Button
          label="Quick add"
          icon="flame"
          variant="secondary"
          style={styles.flex}
          onPress={() => router.push({ pathname: '/food/quick-add', params: ctx })}
        />
        <Button
          label="New food"
          icon="plus"
          variant="secondary"
          style={styles.flex}
          onPress={() => router.push({ pathname: '/food/edit-food', params: ctx })}
        />
      </View>

      {searching ? (
        <Results
          query={search}
          onOpen={open}
          empty={
            <EmptyState
              icon="search"
              title="No matches"
              message={`Nothing found for "${query.trim()}". Try another word, or add it as your own food.`}
              action={{ label: 'Create this food', onPress: () => router.push({ pathname: '/food/edit-food', params: { ...ctx, name: query.trim() } }) }}
            />
          }
        />
      ) : (
        <>
          <SegmentedControl
            options={[
              { value: 'recent', label: 'Recent' },
              { value: 'favourites', label: 'Favourites' },
              { value: 'mine', label: 'My foods' },
            ]}
            value={tab}
            onChange={setTab}
            accessibilityLabel="Food list"
          />
          {tab === 'recent' ? (
            <Results
              query={recent}
              onOpen={open}
              empty={<EmptyState icon="calendar" title="Nothing logged yet" message="Foods you log show up here, so you can add them again in one tap." />}
            />
          ) : tab === 'favourites' ? (
            <Results
              query={favourites}
              onOpen={open}
              empty={
                <EmptyState
                  icon="star"
                  title="No favourites yet"
                  message="Open any food and tap the star to keep it here for one-tap logging."
                />
              }
            />
          ) : (
            <Results
              query={mine}
              onOpen={open}
              empty={
                <EmptyState
                  icon="nutrition"
                  title="No foods of your own"
                  message="Add home recipes or packaged foods with their label values. Only you can see them."
                  action={{ label: 'New food', onPress: () => router.push({ pathname: '/food/edit-food', params: ctx }) }}
                />
              }
            />
          )}
        </>
      )}
      <EstimateNote />
    </Screen>
  );
}

type ListQuery = { data: FoodRow[] | undefined; isPending: boolean; isError: boolean; error: unknown; refetch: () => unknown };

function Results({ query, onOpen, empty }: { query: ListQuery; onOpen: (f: FoodRow) => void; empty: ReactNode }) {
  if (query.isError) return <CardError error={query.error} onRetry={query.refetch} />;
  if (query.isPending) {
    return (
      <Card>
        <Skeleton height={18} />
        <Skeleton height={18} width="70%" style={styles.gap} />
        <Skeleton height={18} width="85%" style={styles.gap} />
      </Card>
    );
  }
  const list = query.data ?? [];
  if (list.length === 0) return <Card>{empty}</Card>;
  return (
    <Card padding="sm">
      {list.map((f) => (
        <FoodListRow key={f.id} food={f} onPress={() => onOpen(f)} />
      ))}
      {list.length >= 40 ? (
        <Text variant="footnote" color="textMuted" style={styles.more}>
          Showing the first 40. Type more of the name to narrow it down.
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  gap: { marginTop: spacing.sm },
  more: { padding: spacing.sm },
});
