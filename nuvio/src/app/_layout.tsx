import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Michroma_400Regular } from '@expo-google-fonts/michroma/400Regular';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { FullScreenLoader } from '@/components/ui/Feedback';
import { Screen } from '@/components/ui/Screen';
import { ErrorState } from '@/components/ui/States';
import { signOut } from '@/features/auth/api';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import { friendlyError } from '@/features/auth/errors';
import { useProfile } from '@/features/profile/api';
import { queryClient } from '@/lib/queryClient';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

/**
 * Decides which part of the app the user may see:
 *   signed out                   -> (auth): welcome, sign in, sign up, reset password
 *   signed in, not onboarded     -> onboarding
 *   signed in and onboarded      -> (tabs), settings, training (workout) and food (diary) screens
 * Stack.Protected removes screens whose guard is false, so a signed-out user can't deep-link
 * into the app, and the navigator moves to the first screen that is allowed.
 */
function RootNavigator() {
  const { ready, session } = useAuth();
  const profile = useProfile();

  const waitingForProfile = !!session && profile.isPending;
  useEffect(() => {
    if (ready && !waitingForProfile) void SplashScreen.hideAsync();
  }, [ready, waitingForProfile]);

  if (!ready || waitingForProfile) return <FullScreenLoader />;

  if (session && profile.isError) {
    return (
      <Screen scroll={false}>
        <ErrorState
          title="Couldn't load your profile"
          message={friendlyError(profile.error)}
          onRetry={() => void profile.refetch()}
        />
        <Button label="Sign out" variant="secondary" onPress={() => void signOut()} />
      </Screen>
    );
  }

  const signedIn = !!session;
  const onboarded = !!profile.data?.profile.onboarding_completed_at;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }}>
      <Stack.Protected guard={signedIn && onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="settings/details" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings/goal" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings/targets" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="log-weight" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="training" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="food" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="premium" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="history" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="meal-plans" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="programs" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="analytics" options={{ animation: 'slide_from_right' }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !onboarded}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Screen name="design-system" options={{ animation: 'slide_from_right' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Michroma_400Regular,
  });

  // Keep the splash screen up until fonts are ready, so text never flashes in a fallback font.
  // If a font fails to load we continue with system fonts rather than blocking the app.
  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <StatusBar style="light" />
          <RootNavigator />
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
