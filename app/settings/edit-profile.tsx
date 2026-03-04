import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { profile, updateProfile } = useAuth();

  const [username, setUsername] = useState(profile?.username ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    setLoading(true);
    setError('');
    const { error: err } = await updateProfile({
      username: username.trim().toLowerCase(),
      bio: bio.trim() || null,
    });
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      router.back();
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing['4xl'] },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, { color: colors.text }]}>Edit Profile</Text>

        <View style={styles.avatarRow}>
          <Avatar uri={profile?.avatar_url} name={profile?.username ?? '?'} size="xl" />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Username</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            value={username}
            onChangeText={(t) => { setUsername(t); setError(''); }}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={30}
            selectionColor={Brand.orange}
            cursorColor={Brand.orange}
            placeholderTextColor={colors.textTertiary}
            placeholder="username"
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Bio</Text>
          <TextInput
            style={[styles.input, styles.bioInput, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            value={bio}
            onChangeText={setBio}
            multiline
            maxLength={150}
            selectionColor={Brand.orange}
            cursorColor={Brand.orange}
            placeholderTextColor={colors.textTertiary}
            placeholder="Tell people about yourself..."
          />
          <Text style={[styles.counter, { color: colors.textTertiary }]}>{bio.length}/150</Text>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button size="lg" onPress={handleSave} loading={loading} style={styles.button}>
          Save Changes
        </Button>

        <Button variant="ghost" size="lg" onPress={() => router.back()} style={styles.cancel}>
          Cancel
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.xl,
  },
  title: {
    ...Typography.largeTitle,
  },
  avatarRow: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  field: {
    gap: Spacing.sm,
  },
  label: {
    ...Typography.subhead,
    fontWeight: '600',
  },
  input: {
    height: 52,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    ...Typography.body,
  },
  bioInput: {
    height: 100,
    paddingTop: Spacing.md,
    textAlignVertical: 'top',
  },
  counter: {
    ...Typography.caption,
    textAlign: 'right',
  },
  error: {
    ...Typography.subhead,
    color: '#FF4444',
    textAlign: 'center',
  },
  button: { width: '100%' },
  cancel: { alignSelf: 'center' },
});
