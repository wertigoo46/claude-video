import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Food diary screens pushed over the tabs: add food, log a food, edit an entry, custom foods. */
export default function FoodLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'slide_from_right' }}>
      <Stack.Screen name="add" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
