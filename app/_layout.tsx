import { useEffect } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/providers/auth-provider';
import { QueryProvider } from '@/providers/query-provider';
import { useNotifications } from '@/hooks/use-notifications';
import { Brand, Colors } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

const DailyTakeDark = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Brand.orange,
    background: Colors.dark.background,
    card: Colors.dark.tabBar,
    border: Colors.dark.tabBarBorder,
    text: Colors.dark.text,
  },
};

const DailyTakeLight = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Brand.orange,
    background: Colors.light.background,
    card: Colors.light.tabBar,
    border: Colors.light.tabBarBorder,
    text: Colors.light.text,
  },
};

function RootNavigator() {
  const { session, profile, isLoading, isNewUser } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // Register push notifications when authenticated
  useNotifications();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!session) {
      // Not signed in — go to auth
      if (!inAuthGroup) {
        router.replace('/(auth)/welcome');
      }
    } else if (isNewUser || !profile) {
      // Signed in but no profile — create username
      router.replace('/(auth)/create-username');
    } else {
      // Signed in with profile — go to tabs
      if (inAuthGroup) {
        router.replace('/(tabs)');
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, profile, isLoading, isNewUser]);

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hideAsync();
    }
  }, [isLoading]);

  return (
    <Stack>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="take/[id]"
        options={{
          headerShown: true,
          title: 'Take',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="user/[id]"
        options={{
          headerShown: true,
          title: 'Profile',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="settings/index"
        options={{
          headerShown: true,
          title: 'Settings',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="settings/subscription"
        options={{
          headerShown: true,
          title: 'Premium',
          headerBackTitle: 'Settings',
        }}
      />
      <Stack.Screen
        name="settings/edit-profile"
        options={{
          headerShown: true,
          title: 'Edit Profile',
          headerBackTitle: 'Profile',
        }}
      />
      <Stack.Screen
        name="settings/notifications"
        options={{
          headerShown: true,
          title: 'Notifications',
          headerBackTitle: 'Profile',
        }}
      />
      <Stack.Screen
        name="my-takes"
        options={{
          headerShown: true,
          title: 'My Takes',
          headerBackTitle: 'Profile',
        }}
      />
      <Stack.Screen
        name="auth/callback"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <QueryProvider>
      <AuthProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DailyTakeDark : DailyTakeLight}>
          <RootNavigator />
          <StatusBar style="light" />
        </ThemeProvider>
      </AuthProvider>
    </QueryProvider>
  );
}
