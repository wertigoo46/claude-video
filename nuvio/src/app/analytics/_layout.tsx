import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Premium analytics: trends, the report list and one report. */
export default function AnalyticsLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'slide_from_right' }} />;
}
