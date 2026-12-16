import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { Text } from '@/components/ui/Text';
import type { UnitSystem } from '@/features/profile/units';
import { usePlan } from '@/features/subscription/api';
import { colors, radius, spacing, type ColorToken } from '@/theme';
import type { ExerciseRow, WorkoutPlanExerciseRow } from '@/types/database';

import { useSetHistory } from './api';
import { describeSuggestion, suggestNext, workoutsOf, type RepTarget, type Suggestion } from './progression';

/**
 * Progression suggestions for a plan's exercises, from the user's own logged sets. Only for
 * Premium; for everyone else (or while loading) the map is empty and nothing is fetched.
 * Worked out on the phone from data the user already owns; nothing new is stored.
 */
export function useProgression(
  items: readonly Pick<WorkoutPlanExerciseRow, 'exercise_id' | 'target_sets' | 'rep_min' | 'rep_max'>[],
  exercises: ReadonlyMap<string, ExerciseRow>,
  units: UnitSystem,
  excludeSessionId?: string,
) {
  const plan = usePlan();
  const premium = plan.state?.kind === 'premium';
  const history = useSetHistory(
    items.map((i) => i.exercise_id),
    premium,
  );
  const suggestions = new Map<string, Suggestion>();
  if (premium && history.data) {
    for (const item of items) {
      const ex = exercises.get(item.exercise_id);
      if (!ex || suggestions.has(item.exercise_id)) continue;
      suggestions.set(item.exercise_id, suggestNext(item, ex, workoutsOf(history.data, item.exercise_id, excludeSessionId), units));
    }
  }
  return { premium, planState: plan.state, suggestions, isLoading: premium && history.isPending };
}

/** One suggestion: what to do next time and why. */
export function ProgressionNote({ suggestion, target, units }: { suggestion: Suggestion; target: RepTarget; units: UnitSystem }) {
  const { title, reason } = describeSuggestion(suggestion, target, units);
  const tone: ColorToken = suggestion.kind === 'increase' ? 'success' : suggestion.kind === 'deload' ? 'warning' : 'accentLight';
  return (
    <View style={styles.note} accessible accessibilityLabel={`Next time: ${title}. ${reason}`}>
      <Icon name="trend" size={16} color={colors[tone]} />
      <View style={styles.flex}>
        <Text variant="footnote" color={tone}>
          {title}
        </Text>
        <Text variant="caption" color="textMuted">
          {reason}
        </Text>
      </View>
    </View>
  );
}

/** Shown to non-Premium accounts where suggestions would appear. */
export function ProgressionTeaser() {
  const router = useRouter();
  return (
    <Card padding="sm">
      <ListRow
        icon="trend"
        title="Progression suggestions"
        subtitle="When to add weight or reps, from your logged sets"
        trailing={<Badge label="Premium" tone="accent" icon="crown" />}
        onPress={() => router.push('/premium')}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    marginTop: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
  },
  flex: { flex: 1, gap: 2 },
});
