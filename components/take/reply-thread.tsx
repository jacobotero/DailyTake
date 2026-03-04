import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { Avatar } from '@/components/ui/avatar';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { reportReply } from '@/lib/api/reports';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Reply } from '@/lib/types';

type ReplyThreadProps = {
  replies: Reply[];
  onReply?: (parentId: string) => void;
};

export function ReplyThread({ replies, onReply }: ReplyThreadProps) {
  return (
    <View style={styles.container}>
      {replies.map((reply) => (
        <View key={reply.id}>
          <ReplyItem reply={reply} onReply={onReply} />
          {/* Nested replies (max 1 level deep) */}
          {reply.replies && reply.replies.length > 0 && (
            <View style={styles.nestedContainer}>
              {reply.replies.map((nested) => (
                <ReplyItem key={nested.id} reply={nested} nested />
              ))}
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

function ReplyItem({
  reply,
  nested = false,
  onReply,
}: {
  reply: Reply;
  nested?: boolean;
  onReply?: (parentId: string) => void;
}) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const timeAgo = getTimeAgo(reply.created_at);

  return (
    <View style={[styles.replyItem, nested && styles.nestedItem]}>
      <Pressable onPress={() => router.push(`/user/${reply.user_id}`)}>
        <Avatar
          uri={reply.profile?.avatar_url}
          name={reply.profile?.username ?? '?'}
          size={nested ? 'xs' : 'sm'}
        />
      </Pressable>
      <View style={styles.replyContent}>
        <View style={styles.replyHeader}>
          <Text style={[styles.replyUsername, { color: colors.text }]}>
            {reply.profile?.username ?? 'anonymous'}
          </Text>
          <Text style={[styles.replyTime, { color: colors.textTertiary }]}>
            {timeAgo}
          </Text>
        </View>
        <Text style={[styles.replyBody, { color: colors.text }]}>
          {reply.body}
        </Text>
        <View style={styles.replyActions}>
          {!nested && onReply && (
            <Pressable onPress={() => onReply(reply.id)} style={styles.replyAction}>
              <Text style={[styles.replyActionText, { color: colors.textTertiary }]}>
                Reply
              </Text>
            </Pressable>
          )}
          <Pressable
            style={styles.replyAction}
            onPress={() => {
              Alert.alert('Report Reply', 'Why are you reporting this reply?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Spam', onPress: () => reportReply(reply.id, 'spam') },
                { text: 'Harassment', onPress: () => reportReply(reply.id, 'harassment') },
                { text: 'Inappropriate', onPress: () => reportReply(reply.id, 'inappropriate') },
              ]);
            }}
          >
            <IconSymbol name="flag.fill" size={12} color={colors.textTertiary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function getTimeAgo(dateString: string): string {
  const now = Date.now();
  const then = new Date(dateString).getTime();
  const diffMin = Math.floor((now - then) / 60000);
  if (diffMin < 1) return 'now';
  if (diffMin < 60) return `${diffMin}m`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h`;
  return `${Math.floor(diffHrs / 24)}d`;
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs,
  },
  replyItem: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  nestedContainer: {
    marginLeft: Spacing['3xl'],
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(255,107,53,0.15)',
    paddingLeft: Spacing.md,
  },
  nestedItem: {
    paddingVertical: Spacing.xs,
  },
  replyContent: {
    flex: 1,
    gap: 2,
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  replyUsername: {
    ...Typography.subhead,
    fontWeight: '600',
  },
  replyTime: {
    ...Typography.captionSmall,
  },
  replyBody: {
    ...Typography.body,
    lineHeight: 22,
  },
  replyActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    marginTop: Spacing.xs,
  },
  replyAction: {
    alignSelf: 'flex-start',
  },
  replyActionText: {
    ...Typography.caption,
    fontWeight: '600',
  },
});
