import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Pressable,
  Linking,
  Platform,
} from 'react-native';
import * as ExpoNotifications from 'expo-notifications';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '@/providers/auth-provider';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DEFAULT_NOTIF_PREFS, type NotificationPrefs } from '@/lib/types';

type PrefKey = keyof NotificationPrefs;

const NOTIFICATION_OPTIONS: {
  key: PrefKey;
  emoji: string;
  title: string;
  subtitle: string;
}[] = [
  {
    key: 'daily_prompt',
    emoji: '🔔',
    title: "Daily Prompt",
    subtitle: "Get notified the moment today's prompt drops",
  },
  {
    key: 'likes',
    emoji: '❤️',
    title: 'Likes',
    subtitle: 'When someone likes your take',
  },
  {
    key: 'comments',
    emoji: '💬',
    title: 'Comments',
    subtitle: 'When someone replies to your take',
  },
  {
    key: 'friend_requests',
    emoji: '👥',
    title: 'Friend Requests',
    subtitle: 'When someone sends you a friend request or accepts yours',
  },
  {
    key: 'streak_reminder',
    emoji: '🔥',
    title: 'Streak Reminder',
    subtitle: "Reminder in the evening if you haven't submitted yet",
  },
];

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { profile, updateProfile } = useAuth();
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);
  const [prefs, setPrefs] = useState<NotificationPrefs>(
    profile?.notification_prefs ?? DEFAULT_NOTIF_PREFS,
  );

  useEffect(() => {
    ExpoNotifications.getPermissionsAsync().then(({ status }) => {
      setPermissionGranted(status === 'granted');
    });
  }, []);

  const requestPermission = async () => {
    const { status } = await ExpoNotifications.requestPermissionsAsync();
    if (status === 'granted') {
      setPermissionGranted(true);
    } else {
      // Already denied — open device settings
      Linking.openSettings();
    }
  };

  const toggle = async (key: PrefKey) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    await updateProfile({ notification_prefs: updated });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + Spacing['4xl'] },
      ]}
    >
      {/* Permission banner */}
      {permissionGranted === false && (
        <Animated.View entering={FadeInDown.duration(400)}>
          <Pressable
            onPress={requestPermission}
            style={[styles.permissionBanner, { backgroundColor: Brand.orangeMuted, borderColor: `${Brand.orange}40` }]}
          >
            <Text style={styles.permissionEmoji}>🔕</Text>
            <View style={styles.permissionText}>
              <Text style={[styles.permissionTitle, { color: Brand.orange }]}>
                Notifications are off
              </Text>
              <Text style={[styles.permissionSub, { color: colors.textSecondary }]}>
                Tap to enable notifications for DailyTake
              </Text>
            </View>
            <IconSymbol name="chevron.right" size={16} color={Brand.orange} />
          </Pressable>
        </Animated.View>
      )}

      {/* Toggle rows */}
      <Animated.View
        entering={FadeInDown.delay(permissionGranted === false ? 100 : 0).duration(400)}
        style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        {NOTIFICATION_OPTIONS.map((option, i) => (
          <View key={option.key}>
            <View style={styles.row}>
              <Text style={styles.rowEmoji}>{option.emoji}</Text>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>{option.title}</Text>
                <Text style={[styles.rowSubtitle, { color: colors.textSecondary }]}>
                  {option.subtitle}
                </Text>
              </View>
              <Switch
                value={prefs[option.key]}
                onValueChange={() => toggle(option.key)}
                trackColor={{ false: colors.border, true: Brand.orange }}
                thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
                ios_backgroundColor={colors.border}
                disabled={permissionGranted === false}
              />
            </View>
            {i < NOTIFICATION_OPTIONS.length - 1 && (
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
            )}
          </View>
        ))}
      </Animated.View>

      <Text style={[styles.hint, { color: colors.textTertiary }]}>
        {"Toggling these off only affects DailyTake notifications. You can always change this later."}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: Spacing.xl,
    gap: Spacing.xl,
  },
  permissionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  permissionEmoji: { fontSize: 24 },
  permissionText: { flex: 1, gap: 2 },
  permissionTitle: {
    ...Typography.headline,
    fontWeight: '700',
  },
  permissionSub: {
    ...Typography.subhead,
  },
  section: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  rowEmoji: { fontSize: 22, width: 30, textAlign: 'center' },
  rowText: { flex: 1, gap: 2 },
  rowTitle: {
    ...Typography.headline,
  },
  rowSubtitle: {
    ...Typography.subhead,
    lineHeight: 18,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: Spacing.lg + 30 + Spacing.md,
  },
  hint: {
    ...Typography.captionSmall,
    textAlign: 'center',
    lineHeight: 18,
  },
});
