import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Profile, Friendship } from '@/lib/types';

type FriendCardProps = {
  profile: Profile;
  onRemove?: () => void;
};

export function FriendCard({ profile, onRemove }: FriendCardProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <Pressable
      style={[styles.container, { borderBottomColor: colors.borderLight }]}
      onPress={() => router.push(`/user/${profile.id}`)}
    >
      <Avatar uri={profile.avatar_url} name={profile.username} size="md" />
      <View style={styles.info}>
        <Text style={[styles.username, { color: colors.text }]}>
          {profile.username}
        </Text>
        {profile.streak_count > 0 && (
          <Text style={[styles.streak, { color: colors.textTertiary }]}>
            🔥 {profile.streak_count} day streak
          </Text>
        )}
      </View>
    </Pressable>
  );
}

type FriendRequestCardProps = {
  friendship: Friendship;
  onAccept: () => void;
  onDecline: () => void;
};

export function FriendRequestCard({ friendship, onAccept, onDecline }: FriendRequestCardProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const profile = friendship.requester;

  if (!profile) return null;

  return (
    <View style={[styles.container, { borderBottomColor: colors.borderLight }]}>
      <Avatar uri={profile.avatar_url} name={profile.username} size="md" />
      <View style={styles.info}>
        <Text style={[styles.username, { color: colors.text }]}>
          {profile.username}
        </Text>
        <View style={styles.requestActions}>
          <Button size="sm" onPress={onAccept}>
            Accept
          </Button>
          <Button size="sm" variant="ghost" onPress={onDecline}>
            Decline
          </Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  info: {
    flex: 1,
    gap: Spacing.xs,
  },
  username: {
    ...Typography.headline,
  },
  streak: {
    ...Typography.caption,
  },
  requestActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
});
