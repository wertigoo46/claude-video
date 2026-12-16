import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Premium training programmes: list, builder and one programme. */
export default function ProgramsLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'slide_from_right' }} />;
}
