import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Full history lists opened from the Progress tab. */
export default function HistoryLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'slide_from_right' }} />;
}
