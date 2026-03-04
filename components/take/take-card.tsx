import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { Avatar } from '@/components/ui/avatar';
import { LikeButton } from '@/components/take/like-button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Card } from '@/components/ui/card';
import { reportTake } from '@/lib/api/reports';
import { Brand, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Take } from '@/lib/types';

type TakeCardProps = {
  take: Take;
  onLike?: (takeId: string) => void;
  isFriend?: boolean;
};

export function TakeCard({ take, onLike, isFriend = false }: TakeCardProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const handlePress = () => {
    router.push(`/take/${take.id}`);
  };

  const handleUserPress = () => {
    if (take.profile) {
      router.push(`/user/${take.user_id}`);
    }
  };

  const timeAgo = getTimeAgo(take.created_at);

  return (
    <Pressable onPress={handlePress}>
      <Card
        variant={isFriend ? 'elevated' : 'surface'}
        padding="lg"
        style={isFriend ? styles.friendCard : undefined}
      >
        {isFriend && (
          <View style={[styles.friendBadge, { backgroundColor: Brand.orangeMuted }]}>
            <Text style={[styles.friendBadgeText, { color: Brand.orange }]}>FRIEND</Text>
          </View>
        )}

        <View style={styles.header}>
          <Pressable onPress={handleUserPress} style={styles.userInfo}>
            <Avatar
              uri={take.profile?.avatar_url}
              name={take.profile?.username ?? '?'}
              size="sm"
            />
            <View>
              <Text style={[styles.username, { color: colors.text }]}>
                {take.profile?.username ?? 'anonymous'}
              </Text>
              <Text style={[styles.time, { color: colors.textTertiary }]}>
                {timeAgo}
              </Text>
            </View>
          </Pressable>

          {take.profile?.streak_count && take.profile.streak_count > 1 ? (
            <View style={styles.streak}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={[styles.streakCount, { color: Brand.orange }]}>
                {take.profile.streak_count}
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={[styles.body, { color: colors.text }]}>{take.body}</Text>

        <View style={styles.actions}>
          <LikeButton
            liked={take.user_has_liked ?? false}
            count={take.like_count}
            onPress={() => onLike?.(take.id)}
          />

          <Pressable style={styles.actionButton} onPress={handlePress}>
            <IconSymbol name="bubble.left" size={18} color={colors.textTertiary} />
            <Text style={[styles.actionCount, { color: colors.textTertiary }]}>
              {take.reply_count || ''}
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={() => {
              Alert.alert('Report Take', 'Why are you reporting this take?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Spam', onPress: () => reportTake(take.id, 'spam') },
                { text: 'Harassment', onPress: () => reportTake(take.id, 'harassment') },
                { text: 'Inappropriate', onPress: () => reportTake(take.id, 'inappropriate') },
              ]);
            }}
          >
            <IconSymbol name="flag.fill" size={16} color={colors.textTertiary} />
          </Pressable>
        </View>
      </Card>
    </Pressable>
  );
}

function getTimeAgo(dateString: string): string {
  const now = Date.now();
  const then = new Date(dateString).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays}d`;
}

const styles = StyleSheet.create({
  friendCard: {
    borderWidth: 1,
    borderColor: Brand.orangeMuted,
  },
  friendBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: Spacing.sm,
  },
  friendBadgeText: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  username: {
    ...Typography.subhead,
    fontWeight: '600',
  },
  time: {
    ...Typography.captionSmall,
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  streakEmoji: {
    fontSize: 14,
  },
  streakCount: {
    ...Typography.caption,
    fontWeight: '700',
  },
  body: {
    ...Typography.body,
    lineHeight: 24,
    marginBottom: Spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.xl,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  actionCount: {
    ...Typography.subhead,
    fontWeight: '500',
  },
});
