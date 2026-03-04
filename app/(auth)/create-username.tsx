import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuth } from '@/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { supabase } from '@/lib/supabase';
import { Colors, Spacing, Typography } from '@/constants/theme';

export default function CreateUsernameScreen() {
  const insets = useSafeAreaInsets();
  const { createProfile } = useAuth();
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);

  const checkAvailability = useCallback(
    async (value: string) => {
      if (value.length < 3) {
        setIsAvailable(null);
        return;
      }
      setChecking(true);
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', value.toLowerCase().trim())
        .maybeSingle();
      setChecking(false);
      setIsAvailable(!data);
    },
    [],
  );

  const handleUsernameChange = (text: string) => {
    const cleaned = text.replace(/[^a-zA-Z0-9._]/g, '').slice(0, 20);
    setUsername(cleaned);
    setError('');
    setIsAvailable(null);

    if (cleaned.length >= 3) {
      const timeout = setTimeout(() => checkAvailability(cleaned), 500);
      return () => clearTimeout(timeout);
    }
  };

  const handleCreate = async () => {
    if (username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    if (isAvailable === false) {
      setError('Username already taken');
      return;
    }
    setLoading(true);
    const { error: err } = await createProfile(username);
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      // Show onboarding for new users
      router.replace('/(auth)/onboarding');
    }
  };

  const getStatusText = () => {
    if (checking) return { text: 'Checking...', color: Colors.dark.textTertiary };
    if (isAvailable === true) return { text: 'Available!', color: Colors.dark.success };
    if (isAvailable === false) return { text: 'Taken', color: Colors.dark.danger };
    return null;
  };

  const status = getStatusText();

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing.lg },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color={Colors.dark.text} />
        </Pressable>

        <Animated.View
          entering={FadeInUp.duration(400).springify()}
          style={styles.content}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Pick a username</Text>
            <Text style={styles.subtitle}>
              This is how others will find and see you.
            </Text>
          </View>

          <View>
            <Input
              label="USERNAME"
              placeholder="your_username"
              value={username}
              onChangeText={handleUsernameChange}
              autoCapitalize="none"
              autoCorrect={false}
              error={error}
              maxLength={20}
              showCharCount
            />
            {status && !error && (
              <Animated.Text
                entering={FadeInDown.duration(200)}
                style={[styles.status, { color: status.color }]}
              >
                {status.text}
              </Animated.Text>
            )}
          </View>

          <Text style={styles.rules}>
            {"Letters, numbers, periods, and underscores only.\n3-20 characters."}
          </Text>

          <Button
            size="lg"
            onPress={handleCreate}
            loading={loading}
            disabled={username.length < 3 || isAvailable === false || checking}
            style={styles.button}
          >
            {"Let's Go 🔥"}
          </Button>
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.dark.background },
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    paddingHorizontal: Spacing['3xl'],
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -Spacing.sm,
    marginBottom: Spacing.lg,
  },
  content: {
    flex: 1,
    gap: Spacing['2xl'],
  },
  header: {
    gap: Spacing.sm,
  },
  title: {
    ...Typography.largeTitle,
    color: '#FFFFFF',
  },
  subtitle: {
    ...Typography.body,
    color: Colors.dark.textSecondary,
  },
  status: {
    ...Typography.caption,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  rules: {
    ...Typography.footnote,
    color: Colors.dark.textTertiary,
    lineHeight: 20,
  },
  button: {
    width: '100%',
  },
});
