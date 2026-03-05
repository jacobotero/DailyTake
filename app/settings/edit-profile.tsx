import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/providers/auth-provider';
import { uploadAvatar } from '@/lib/api/profiles';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { profile, updateProfile, user } = useAuth();

  const [username, setUsername] = useState(profile?.username ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [localAvatarUri, setLocalAvatarUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow access to your photo library to set a profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setLocalAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    setLoading(true);
    setError('');
    try {
      let avatarUrl = profile?.avatar_url ?? null;

      if (localAvatarUri && user) {
        avatarUrl = await uploadAvatar(user.id, localAvatarUri);
      }

      const { error: err } = await updateProfile({
        username: username.trim().toLowerCase(),
        bio: bio.trim() || null,
        avatar_url: avatarUrl,
      });

      if (err) {
        setError(err.message);
      } else {
        router.back();
      }
    } catch (e: any) {
      setError(e.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const displayUri = localAvatarUri ?? profile?.avatar_url ?? null;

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

        {/* Avatar picker */}
        <View style={styles.avatarRow}>
          <Pressable onPress={handlePickImage} style={styles.avatarPressable}>
            <Avatar uri={displayUri} name={profile?.username ?? '?'} size="xl" />
            <View style={styles.avatarOverlay}>
              <IconSymbol name="camera.fill" size={18} color="#fff" />
            </View>
          </Pressable>
          <Text style={[styles.avatarHint, { color: colors.textTertiary }]}>
            Tap to change photo
          </Text>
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
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  avatarPressable: {
    position: 'relative',
  },
  avatarOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Brand.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarHint: {
    ...Typography.caption,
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
