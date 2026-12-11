import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChipGroup } from '@/components/ui/ChoiceList';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useExercises } from '@/features/workout/api';
import { CardError } from '@/features/workout/components';
import { EQUIPMENT_LABELS, filterExercises, MUSCLE_FILTERS, MUSCLE_LABELS, type MuscleFilter } from '@/features/workout/derive';
import { finishPick } from '@/features/workout/picker';
import { colors, radius, spacing } from '@/theme';

/** The exercise library. With ?pick=1 it lets the user choose exercises for a plan or workout. */
export default function ExercisesScreen() {
  const { pick } = useLocalSearchParams<{ pick?: string }>();
  const picking = pick === '1';
  const router = useRouter();
  const exercises = useExercises();
  const [filter, setFilter] = useState<MuscleFilter>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  // Leaving without confirming (back button or swipe) answers the request with "nothing".
  useEffect(() => (picking ? () => finishPick([]) : undefined), [picking]);

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const confirm = () => {
    finishPick(selected);
    router.back();
  };

  const list = exercises.data ? filterExercises(exercises.data, filter, search) : [];

  return (
    <Screen
      footer={
        picking ? (
          <Button
            label={selected.length === 0 ? 'Select exercises' : `Add ${selected.length} ${selected.length === 1 ? 'exercise' : 'exercises'}`}
            icon="plus"
            onPress={confirm}
            disabled={selected.length === 0}
          />
        ) : undefined
      }
    >
      <ScreenHeader title={picking ? 'Choose exercises' : 'Exercise library'} back />
      <TextField
        label="Search"
        placeholder="e.g. squat, row, press"
        value={search}
        onChangeText={setSearch}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      <ChipGroup options={MUSCLE_FILTERS} value={filter} onChange={setFilter} accessibilityLabel="Muscle group" />

      {exercises.isError ? (
        <CardError error={exercises.error} onRetry={exercises.refetch} />
      ) : exercises.isPending ? (
        <Skeleton height={320} rounded={20} />
      ) : list.length === 0 ? (
        <EmptyState icon="search" title="No exercises found" message="Try another word or muscle group, or create your own exercise." />
      ) : (
        <Card padding="sm">
          {list.map((e) => {
            const isSelected = selected.includes(e.id);
            return (
              <ListRow
                key={e.id}
                title={e.name}
                subtitle={`${MUSCLE_LABELS[e.primary_muscle]} · ${EQUIPMENT_LABELS[e.equipment]}${e.owner_id ? ' · Custom' : ''}`}
                trailing={picking ? <View style={[styles.check, isSelected && styles.checkOn]}>{isSelected ? <Icon name="check" size={16} color={colors.textOnAccent} strokeWidth={2.5} /> : null}</View> : undefined}
                showChevron={!picking}
                onPress={() => (picking ? toggle(e.id) : router.push({ pathname: '/training/exercise/[id]', params: { id: e.id } }))}
              />
            );
          })}
        </Card>
      )}

      <View style={styles.create}>
        <Text variant="footnote" color="textMuted" align="center">
          Can’t find an exercise?
        </Text>
        <Button label="Create custom exercise" icon="plus" variant="ghost" onPress={() => router.push('/training/new-exercise')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  check: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  create: { gap: spacing.xs },
});
