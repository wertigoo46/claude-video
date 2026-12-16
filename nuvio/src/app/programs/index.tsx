import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Feedback';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { nextDayIndex, usePrograms } from '@/features/program/api';
import { EQUIPMENT_CHOICES } from '@/features/program/generate';
import { usePlan } from '@/features/subscription/api';
import { LockedFeature } from '@/features/subscription/components';
import { CardError } from '@/features/workout/components';
import { spacing } from '@/theme';

/** Saved training programmes, and the way to a new one (Premium). */
export default function ProgramsScreen() {
  const router = useRouter();
  const plan = usePlan();
  const programs = usePrograms();
  const premium = plan.state?.kind === 'premium';
  const list = programs.data ?? [];

  return (
    <Screen refreshing={programs.isRefetching} onRefresh={() => void Promise.all([programs.refetch(), plan.refetch()])}>
      <ScreenHeader title="Programmes" subtitle="Weekly training built from your goal" back />

      {plan.state && !premium ? (
        <LockedFeature
          title="Personalised programmes"
          description="NUVIO builds a weekly programme from your goal, experience, training days, session length and equipment, using its exercise library. Each day becomes a workout plan you can start, edit and track, with suggestions for when to add weight or reps."
          ended={plan.state.kind === 'ended'}
          onSeePremium={() => router.push('/premium')}
        />
      ) : premium ? (
        <Button label="New programme" icon="plus" onPress={() => router.push('/programs/new')} />
      ) : null}

      {programs.isError ? (
        <CardError error={programs.error} onRetry={programs.refetch} />
      ) : programs.isPending ? (
        <Card>
          <Skeleton height={18} />
          <Skeleton height={18} width="70%" style={styles.gap} />
        </Card>
      ) : list.length > 0 ? (
        <>
          <SectionTitle>{`My programmes · ${list.length}`}</SectionTitle>
          {!premium && plan.state ? (
            <Notice
              tone="info"
              message="Your programmes and their workouts stay yours to train and edit. Building a new programme needs Premium."
            />
          ) : null}
          <Card padding="sm">
            {list.map((p) => {
              const next = p.days[nextDayIndex(p)];
              const kit = EQUIPMENT_CHOICES.find((e) => e.value === p.equipment)?.title ?? p.equipment;
              return (
                <ListRow
                  key={p.id}
                  icon="dumbbell"
                  title={p.name}
                  subtitle={`${p.days_per_week} days a week · ${p.session_minutes} min · ${kit}${next ? `\nNext: ${next.name}` : ''}`}
                  onPress={() => router.push({ pathname: '/programs/[id]', params: { id: p.id } })}
                />
              );
            })}
          </Card>
        </>
      ) : premium ? (
        <Card>
          <EmptyState icon="dumbbell" title="No programmes yet" message="Build one from your goal and schedule. Each day becomes a workout plan." />
        </Card>
      ) : null}
      <Text variant="footnote" color="textMuted">
        Programmes are built by NUVIO from its exercise library with fixed training rules. They are general guidance, not medical
        advice: stop if something hurts and check with a professional if you have an injury or condition.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: spacing.sm },
});
