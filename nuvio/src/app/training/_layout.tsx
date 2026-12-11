import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Workout screens pushed over the tabs: plans, the exercise library, live workouts and history. */
export default function TrainingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'slide_from_right' }}>
      <Stack.Screen name="exercises" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="new-exercise" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
