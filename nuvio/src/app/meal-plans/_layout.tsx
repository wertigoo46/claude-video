import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Premium meal planner: saved plans, a new plan, one plan. */
export default function MealPlansLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'slide_from_right' }} />;
}
