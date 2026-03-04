import { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors, Brand, Typography, Spacing } from '@/constants/theme';

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams();

  useEffect(() => {
    const { access_token, refresh_token } = params;

    if (access_token && refresh_token) {
      supabase.auth
        .setSession({
          access_token: access_token as string,
          refresh_token: refresh_token as string,
        })
        .then(({ error }) => {
          if (error) {
            router.replace('/(auth)/welcome');
          }
          // Auth state change in AuthProvider will handle navigation
        });
    } else {
      router.replace('/(auth)/welcome');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Brand.orange} />
      <Text style={styles.text}>Signing you in...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  text: {
    ...Typography.body,
    color: Colors.dark.textSecondary,
  },
});
