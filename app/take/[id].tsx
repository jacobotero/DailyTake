import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { getReplies, postReply } from '@/lib/api/replies';
import { toggleLike } from '@/lib/api/likes';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { LikeButton } from '@/components/take/like-button';
import { ReplyThread } from '@/components/take/reply-thread';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/providers/auth-provider';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Take } from '@/lib/types';

export default function TakeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  // Fetch take
  const { data: take, isLoading: takeLoading } = useQuery({
    queryKey: ['take', id],
    queryFn: async (): Promise<Take | null> => {
      const { data } = await supabase
        .from('takes')
        .select('*, profile:profiles(*), prompt:prompts(*)')
        .eq('id', id)
        .single();

      if (!data || !user) return data;

      const { data: liked } = await supabase
        .from('likes')
        .select('id')
        .eq('take_id', id)
        .eq('user_id', user.id)
        .maybeSingle();

      return { ...data, user_has_liked: !!liked };
    },
    enabled: !!id,
  });

  // Fetch replies
  const { data: replies = [] } = useQuery({
    queryKey: ['replies', id],
    queryFn: () => getReplies(id!),
    enabled: !!id,
  });

  // Like mutation
  const likeMutation = useMutation({
    mutationFn: () => toggleLike(id!, user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['take', id] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });

  // Reply mutation
  const replyMutation = useMutation({
    mutationFn: () => postReply(id!, replyText, replyingTo ?? undefined),
    onSuccess: () => {
      setReplyText('');
      setReplyingTo(null);
      queryClient.invalidateQueries({ queryKey: ['replies', id] });
      queryClient.invalidateQueries({ queryKey: ['take', id] });
    },
  });

  if (takeLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={Brand.orange} />
      </View>
    );
  }

  if (!take) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.textSecondary }]}>Take not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={88}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Spacing['6xl'] },
        ]}
      >
        {/* Prompt */}
        {take.prompt && (
          <Card variant="surface" padding="lg" style={styles.promptBanner}>
            <Text style={[styles.promptLabel, { color: Brand.orange }]}>PROMPT</Text>
            <Text style={[styles.promptText, { color: colors.text }]}>
              {take.prompt.text}
            </Text>
          </Card>
        )}

        {/* Take */}
        <View style={styles.takeSection}>
          <View style={styles.takeHeader}>
            <Avatar
              uri={take.profile?.avatar_url}
              name={take.profile?.username ?? '?'}
              size="md"
            />
            <View>
              <Text style={[styles.username, { color: colors.text }]}>
                {take.profile?.username ?? 'anonymous'}
              </Text>
              <Text style={[styles.time, { color: colors.textTertiary }]}>
                {new Date(take.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </View>

          <Text style={[styles.takeBody, { color: colors.text }]}>{take.body}</Text>

          <View style={styles.takeActions}>
            <LikeButton
              liked={take.user_has_liked ?? false}
              count={take.like_count}
              onPress={() => likeMutation.mutate()}
            />
            <Text style={[styles.replyCount, { color: colors.textTertiary }]}>
              {take.reply_count} {take.reply_count === 1 ? 'reply' : 'replies'}
            </Text>
          </View>
        </View>

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Replies */}
        <ReplyThread
          replies={replies}
          onReply={(parentId) => setReplyingTo(parentId)}
        />
      </ScrollView>

      {/* Reply input */}
      <View
        style={[
          styles.replyBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom || Spacing.md,
          },
        ]}
      >
        {replyingTo && (
          <View style={styles.replyingTo}>
            <Text style={[styles.replyingToText, { color: colors.textTertiary }]}>
              Replying to a comment
            </Text>
            <Pressable onPress={() => setReplyingTo(null)}>
              <Text style={[styles.cancelReply, { color: Brand.orange }]}>Cancel</Text>
            </Pressable>
          </View>
        )}
        <View style={styles.replyInputRow}>
          <TextInput
            style={[
              styles.replyInput,
              { color: colors.text, backgroundColor: colors.card, borderColor: colors.border },
            ]}
            placeholder="Add a reply..."
            placeholderTextColor={colors.textTertiary}
            value={replyText}
            onChangeText={setReplyText}
            maxLength={300}
            multiline
            selectionColor={Brand.orange}
            cursorColor={Brand.orange}
          />
          <Button
            size="sm"
            onPress={() => replyMutation.mutate()}
            loading={replyMutation.isPending}
            disabled={replyText.trim().length === 0}
          >
            Post
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFound: {
    ...Typography.body,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    gap: Spacing.xl,
  },
  promptBanner: {
    gap: Spacing.xs,
  },
  promptLabel: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1,
  },
  promptText: {
    ...Typography.headline,
  },
  takeSection: {
    gap: Spacing.md,
  },
  takeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  username: {
    ...Typography.headline,
  },
  time: {
    ...Typography.captionSmall,
  },
  takeBody: {
    ...Typography.body,
    fontSize: 18,
    lineHeight: 28,
  },
  takeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xl,
  },
  replyCount: {
    ...Typography.subhead,
  },
  divider: {
    height: 1,
  },
  replyBar: {
    padding: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: Spacing.xs,
  },
  replyingTo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
    paddingBottom: Spacing.xs,
  },
  replyingToText: {
    ...Typography.caption,
  },
  cancelReply: {
    ...Typography.caption,
    fontWeight: '600',
  },
  replyInputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  replyInput: {
    flex: 1,
    ...Typography.body,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    maxHeight: 100,
  },
});
