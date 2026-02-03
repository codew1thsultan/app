import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuthStore } from '../stores/authStore';
import '../i18n/config';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const loadUser = useAuthStore((state) => state.loadUser);

  // Load user on app start
  useEffect(() => {
    loadUser();
  }, []);

  // Navigate based on authentication status
  useEffect(() => {
    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    if (!isAuthenticated && inTabsGroup) {
      // Redirect to welcome if not authenticated
      router.replace('/');
    } else if (isAuthenticated && !inTabsGroup && !inAuthGroup) {
      // Redirect to tabs if authenticated and on welcome screen
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, segments]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="candidate/[id]" />
        <Stack.Screen name="pvc-guide" />
        <Stack.Screen name="political-dictionary" />
        <Stack.Screen name="debates" />
      </Stack>
    </GestureHandlerRootView>
  );
}
