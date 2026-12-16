import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Feedback';
import { ListRow } from '@/components/ui/ListRow';
import { Screen, ScreenHeader, SectionTitle } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { friendlyError } from '@/features/auth/errors';
import { useProfile } from '@/features/profile/api';
import { nextDayIndex, usePrograms } from '@/features/program/api';
import { usePlan } from '@/features/subscription/api';
import { useActiveSession, useExerciseMap, useHistory, usePlans } from '@/features/workout/api';
import { CardError, PlanCard, useStartWorkout } from '@/features/workout/components';
import { formatMinutes, formatVolume, minutesBetween } from '@/features/workout/derive';
import { spacing } from '@/theme';
import type { WorkoutSessionRow } from '@/types/database';

export default function WorkoutScreen() {
  const router = useRouter();
  const active = useActiveSession();
  const plans = usePlans();
  const history = useHistory(3);
  const exercises = useExerciseMap();
  const units = useProfile().data?.profile.unit_system ?? 'metric';
  const start = useStartWorkout();
  const programs = usePrograms();
  const premium = usePlan().state?.kind === 'premium';

  const refreshing = active.isRefetching || plans.isRefetching || history.isRefetching || programs.isRefetching;

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={() => {
        void active.refetch();
        void plans.refetch();
        void history.refetch();
        void exercises.refetch();
        void programs.refetch();
      }}
    >
      <ScreenHeader title="Workout" subtitle="Plans, workouts and history" />

      {active.isError ? (
        <CardError error={active.error} onRetry={active.refetch} />
      ) : active.isPending ? (
        <Card>
          <Skeleton height={20} width="60%" />
          <Skeleton height={48} style={styles.gapTop} />
        </Card>
      ) : active.data ? (
        <ActiveCard session={active.data} onResume={() => router.push({ pathname: '/training/session/[id]', params: { id: active.data!.id } })} />
      ) : (
        <Card variant="accent">
          <Text variant="title3">Ready to train?</Text>
          <Text variant="callout" color="textSecondary" style={styles.gapSmall}>
            Start from one of your plans below, or start an empty workout and add exercises as you go.
          </Text>
          <View style={styles.gapTop}>
            <Button label="Start empty workout" icon="play" onPress={() => void start.run(null)} loading={start.isPending} />
          </View>
          {start.error ? (
            <View style={styles.gapTop}>
              <Notice message={friendlyError(start.error)} />
            </View>
          ) : null}
        </Card>
      )}

      <SectionTitle
        right={
          premium && programs.data && programs.data.length > 0 ? (
            <Button label="New" icon="plus" variant="ghost" size="md" fullWidth={false} onPress={() => router.push('/programs/new')} />
          ) : undefined
        }
      >
        Programmes
      </SectionTitle>
      {programs.isError ? (
        <CardError error={programs.error} onRetry={programs.refetch} />
      ) : programs.isPending ? (
        <Skeleton height={64} rounded={20} />
      ) : (
        <Card padding="sm">
          {programs.data.map((p) => {
            const next = p.days[nextDayIndex(p)];
            return (
              <ListRow
                key={p.id}
                icon="calendar"
                title={p.name}
                subtitle={`${p.days.length} days a week${next ? ` · Next: ${next.name}` : ''}`}
                onPress={() => router.push({ pathname: '/programs/[id]', params: { id: p.id } })}
              />
            );
          })}
          {programs.data.length === 0 ? (
            <ListRow
              icon="sparkle"
              title="Programmes"
              subtitle="A weekly plan from your goal and schedule"
              trailing={<Badge label="Premium" tone="accent" icon="crown" />}
              onPress={() => router.push(premium ? '/programs/new' : '/programs')}
            />
          ) : null}
        </Card>
      )}

      <SectionTitle
        right={<Button label="New plan" icon="plus" variant="ghost" size="md" fullWidth={false} onPress={() => router.push('/training/edit-plan')} />}
      >
        My plans
      </SectionTitle>
      {plans.isError ? (
        <CardError error={plans.error} onRetry={plans.refetch} />
      ) : plans.isPending ? (
        <Skeleton height={88} rounded={20} />
      ) : plans.data.mine.length === 0 ? (
        <Card>
          <Text variant="callout" color="textSecondary">
            You have no plans yet. Copy one of the templates below and adjust it, or create your own with New plan.
          </Text>
        </Card>
      ) : (
        plans.data.mine.map((p) => (
          <PlanCard key={p.id} plan={p} exercises={exercises.map} onPress={() => router.push({ pathname: '/training/plan/[id]', params: { id: p.id } })} />
        ))
      )}

      <SectionTitle>Templates</SectionTitle>
      {plans.isError ? null : plans.isPending ? (
        <Skeleton height={88} rounded={20} />
      ) : (
        plans.data.templates.map((p) => (
          <PlanCard key={p.id} plan={p} exercises={exercises.map} onPress={() => router.push({ pathname: '/training/plan/[id]', params: { id: p.id } })} />
        ))
      )}

      <SectionTitle
        right={
          history.data && history.data.length > 0 ? (
            <Button label="See all" variant="ghost" size="md" fullWidth={false} onPress={() => router.push('/training/history')} />
          ) : undefined
        }
      >
        Recent workouts
      </SectionTitle>
      {history.isError ? (
        <CardError error={history.error} onRetry={history.refetch} />
      ) : history.isPending ? (
        <Skeleton height={64} rounded={20} />
      ) : history.data.length === 0 ? (
        <Card>
          <Text variant="callout" color="textSecondary">
            Finished workouts appear here, with their sets, duration and total weight lifted.
          </Text>
        </Card>
      ) : (
        <Card padding="sm">
          {history.data.map((s) => (
            <ListRow
              key={s.id}
              icon="dumbbell"
              title={s.name}
              subtitle={`${new Date(s.started_at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} · ${formatMinutes(
                minutesBetween(s.started_at, s.completed_at ?? s.started_at),
              )} · ${s.setCount} sets${s.volumeKg > 0 ? ` · ${formatVolume(s.volumeKg, units)}` : ''}`}
              onPress={() => router.push({ pathname: '/training/history/[id]', params: { id: s.id } })}
            />
          ))}
        </Card>
      )}

      <SectionTitle>Library</SectionTitle>
      <Card padding="sm">
        <ListRow
          icon="search"
          title="Exercise library"
          subtitle={exercises.data ? `${exercises.data.length} exercises with instructions` : 'Instructions and your progress per exercise'}
          onPress={() => router.push('/training/exercises')}
        />
      </Card>

    </Screen>
  );
}

function ActiveCard({ session, onResume }: { session: WorkoutSessionRow; onResume: () => void }) {
  const started = new Date(session.started_at);
  return (
    <Card variant="accent">
      <Text variant="overline" color="accentLight">
        In progress
      </Text>
      <Text variant="title3" style={styles.gapSmall} numberOfLines={1}>
        {session.name}
      </Text>
      <Text variant="callout" color="textSecondary" style={styles.gapSmall}>
        Started at {started.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} · {formatMinutes(minutesBetween(session.started_at, new Date()))}{' '}
        ago
      </Text>
      <View style={styles.gapTop}>
        <Button label="Resume workout" icon="play" onPress={onResume} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  gapSmall: { marginTop: spacing.xs },
  gapTop: { marginTop: spacing.lg },
});
