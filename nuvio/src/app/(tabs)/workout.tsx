import { UpcomingFeature } from '@/components/dev/UpcomingFeature';
import { Screen, ScreenHeader } from '@/components/ui/Screen';

export default function WorkoutScreen() {
  return (
    <Screen>
      <ScreenHeader title="Workout" subtitle="Plans, sessions and history" />
      <UpcomingFeature
        phase={4}
        icon="dumbbell"
        title="Workout planner"
        description="Build, edit and complete workouts, with every set saved as you go."
        items={[
          'Push, Pull, Legs and Full-body templates',
          'Exercise library with instructions',
          'Live session with sets, reps, weight and rest timer',
          'Workout history and training progress',
        ]}
      />
      <UpcomingFeature
        phase={6}
        icon="sparkle"
        title="AI workout generation"
        description="Plans generated from your goal, experience and the muscle groups you choose."
        items={['Limited generations on the free plan', 'Advanced generation with Premium']}
      />
    </Screen>
  );
}
