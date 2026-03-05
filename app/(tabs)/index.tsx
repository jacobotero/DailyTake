import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Button } from '@/components/ui/button';
import { useDayStatus } from '@/hooks/use-today-prompt';
import { useTodayTake, useSubmitTake } from '@/hooks/use-take';
import { useStreak } from '@/hooks/use-streak';
import { useAuth } from '@/providers/auth-provider';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Prompt } from '@/lib/types';

const CATEGORY_META: Record<string, { label: string; emoji: string; color: string }> = {
  hot_take: { label: 'HOT TAKE', emoji: '🔥', color: '#FF6B35' },
  prediction: { label: 'PREDICTION', emoji: '🔮', color: '#A78BFA' },
  thought_experiment: { label: 'THOUGHT EXPERIMENT', emoji: '🧠', color: '#34D399' },
};

const MAX_LENGTH = 500;

function CategoryPill({ prompt }: { prompt: Prompt }) {
  const meta = CATEGORY_META[prompt.category] ?? CATEGORY_META.hot_take;
  return (
    <View style={[styles.categoryPill, { backgroundColor: `${meta.color}20` }]}>
      <Text style={styles.categoryEmoji}>{meta.emoji}</Text>
      <Text style={[styles.categoryLabel, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  useAuth();
  const streak = useStreak();
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);

  const { data: dayStatus, isLoading: statusLoading } = useDayStatus();
  const prompt = dayStatus?.livePrompt ?? null;

  const { data: todayTake, isLoading: takeLoading } = useTodayTake(prompt?.id);
  const { data: yesterdayTake } = useTodayTake(dayStatus?.yesterdayPrompt?.id);
  const submitMutation = useSubmitTake();

  const submitScale = useSharedValue(1);
  const submitStyle = useAnimatedStyle(() => ({ transform: [{ scale: submitScale.value }] }));

  const handleSubmit = () => {
    if (!prompt || text.trim().length === 0) return;
    submitScale.value = withSpring(0.96, {}, () => {
      submitScale.value = withSpring(1);
    });
    submitMutation.mutate({ promptId: prompt.id, body: text.trim() });
  };

  const isLoading = statusLoading || takeLoading;
  const hasSubmitted = !!todayTake;
  const isNearLimit = text.length > MAX_LENGTH * 0.85;

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={Brand.orange} />
      </View>
    );
  }

  // ─── Coming soon: today has a prompt scheduled but not dropped yet ────────
  if (!prompt && dayStatus?.comingSoon) {
    const yp = dayStatus.yesterdayPrompt;
    const ypMeta = yp ? (CATEGORY_META[yp.category] ?? CATEGORY_META.hot_take) : null;

    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[styles.comingSoonContent, { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing['4xl'] }]}
      >
        {/* Banner */}
        <Animated.View entering={FadeIn.duration(400)} style={[styles.comingSoonBanner, { backgroundColor: Brand.orangeMuted, borderColor: `${Brand.orange}40` }]}>
          <Text style={styles.comingSoonBannerEmoji}>⏳</Text>
          <View style={styles.comingSoonBannerText}>
            <Text style={[styles.comingSoonTitle, { color: Brand.orange }]}>{"New prompt dropping today"}</Text>
            <Text style={[styles.comingSoonSub, { color: colors.textSecondary }]}>{"Check back between 12pm – 6pm"}</Text>
          </View>
        </Animated.View>

        {/* Yesterday's prompt */}
        {yp && ypMeta && (
          <>
            <Animated.View entering={FadeInDown.delay(100).duration(400).springify()}>
              <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>{"YESTERDAY'S PROMPT"}</Text>
              <View style={[styles.yesterdayPromptBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={[styles.categoryPill, { backgroundColor: `${ypMeta.color}20` }]}>
                  <Text style={styles.categoryEmoji}>{ypMeta.emoji}</Text>
                  <Text style={[styles.categoryLabel, { color: ypMeta.color }]}>{ypMeta.label}</Text>
                </View>
                <Text style={[styles.yesterdayPromptText, { color: colors.textSecondary }]}>{yp.text}</Text>
              </View>
            </Animated.View>

            {/* User's take on yesterday */}
            {yesterdayTake && (
              <Animated.View entering={FadeInDown.delay(200).duration(400).springify()}>
                <Pressable
                  style={[styles.yourTakeBox, { backgroundColor: colors.surface, borderColor: Brand.orange }]}
                  onPress={() => router.push(`/take/${yesterdayTake.id}`)}
                >
                  <View style={styles.yourTakeHeader}>
                    <IconSymbol name="checkmark.circle.fill" size={18} color={Brand.orange} />
                    <Text style={[styles.yourTakeLabel, { color: Brand.orange }]}>YOUR TAKE</Text>
                  </View>
                  <Text style={[styles.yourTakeBody, { color: colors.text }]}>{yesterdayTake.body}</Text>
                  <View style={[styles.yourTakeFooter, { borderTopColor: colors.border }]}>
                    <View style={styles.yourTakeStat}>
                      <IconSymbol name="heart.fill" size={14} color={colors.textTertiary} />
                      <Text style={[styles.yourTakeStatText, { color: colors.textTertiary }]}>{yesterdayTake.like_count}</Text>
                    </View>
                    <View style={styles.yourTakeStat}>
                      <IconSymbol name="bubble.left.fill" size={14} color={colors.textTertiary} />
                      <Text style={[styles.yourTakeStatText, { color: colors.textTertiary }]}>{yesterdayTake.reply_count}</Text>
                    </View>
                    <View style={styles.yourTakeViewHint}>
                      <Text style={[styles.yourTakeViewText, { color: colors.textTertiary }]}>View comments</Text>
                      <IconSymbol name="chevron.right" size={12} color={colors.textTertiary} />
                    </View>
                  </View>
                </Pressable>
              </Animated.View>
            )}

            <Animated.View entering={FadeInDown.delay(300).duration(400).springify()}>
              <Button variant="secondary" size="lg" onPress={() => router.push('/(tabs)/feed')} style={styles.feedBtn}>
                {"See yesterday's takes →"}
              </Button>
            </Animated.View>
          </>
        )}
      </ScrollView>
    );
  }

  // ─── No prompt at all ─────────────────────────────────────────────────────
  if (!prompt) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <Animated.View entering={FadeInUp.duration(500).springify()} style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>⏳</Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>{"No prompt yet today"}</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            {"Today's prompt drops between 12pm – 6pm.\nTurn on notifications so you don't miss it!"}
          </Text>
        </Animated.View>
      </View>
    );
  }

  // ─── Submitted state ──────────────────────────────────────────────────────
  if (hasSubmitted) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[styles.submittedContent, { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing['4xl'] }]}
      >
        <Animated.View entering={FadeIn.duration(400)} style={styles.submittedHeader}>
          {streak.current > 0 && (
            <View style={styles.streakPill}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={[styles.streakText, { color: Brand.orange }]}>{streak.current} day streak</Text>
            </View>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(500).springify()} style={styles.submittedPromptBox}>
          <CategoryPill prompt={prompt} />
          <Text style={[styles.promptTextLarge, { color: colors.textSecondary }]}>{prompt.text}</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(250).duration(500).springify()}>
          <Pressable
            style={[styles.yourTakeBox, { backgroundColor: colors.surface, borderColor: Brand.orange }]}
            onPress={() => router.push(`/take/${todayTake!.id}`)}
          >
            <View style={styles.yourTakeHeader}>
              <IconSymbol name="checkmark.circle.fill" size={18} color={Brand.orange} />
              <Text style={[styles.yourTakeLabel, { color: Brand.orange }]}>YOUR TAKE</Text>
            </View>
            <Text style={[styles.yourTakeBody, { color: colors.text }]}>{todayTake!.body}</Text>
            <View style={[styles.yourTakeFooter, { borderTopColor: colors.border }]}>
              <View style={styles.yourTakeStat}>
                <IconSymbol name="heart.fill" size={14} color={colors.textTertiary} />
                <Text style={[styles.yourTakeStatText, { color: colors.textTertiary }]}>{todayTake!.like_count}</Text>
              </View>
              <View style={styles.yourTakeStat}>
                <IconSymbol name="bubble.left.fill" size={14} color={colors.textTertiary} />
                <Text style={[styles.yourTakeStatText, { color: colors.textTertiary }]}>{todayTake!.reply_count}</Text>
              </View>
              <View style={styles.yourTakeViewHint}>
                <Text style={[styles.yourTakeViewText, { color: colors.textTertiary }]}>View comments</Text>
                <IconSymbol name="chevron.right" size={12} color={colors.textTertiary} />
              </View>
            </View>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(400).springify()}>
          <Button variant="secondary" size="lg" onPress={() => router.push('/(tabs)/feed')} style={styles.feedBtn}>
            {"See what everyone thinks →"}
          </Button>
        </Animated.View>
      </ScrollView>
    );
  }

  // ─── Main state: prompt live, no take yet ─────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.fullScreen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>

        {/* Top bar */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.topBar}>
          <CategoryPill prompt={prompt} />
          {streak.current > 0 && (
            <View style={styles.streakPill}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={[styles.streakText, { color: Brand.orange }]}>{streak.current}</Text>
            </View>
          )}
        </Animated.View>

        {/* Prompt — center of screen */}
        <Animated.View
          entering={FadeInUp.delay(100).duration(600).springify()}
          style={styles.promptCenter}
        >
          <Text style={[styles.promptLabel, { color: Brand.orange }]}>{"TODAY'S PROMPT"}</Text>
          <Text style={[styles.promptTextHuge, { color: colors.text }]}>{prompt.text}</Text>
          <Text style={[styles.promptHint, { color: colors.textTertiary }]}>
            {"What's your take?"}
          </Text>
        </Animated.View>

        {/* Input area — bottom */}
        <Animated.View
          entering={FadeInDown.delay(200).duration(500).springify()}
          style={[styles.inputArea, { borderTopColor: colors.border }]}
        >
          <Pressable style={styles.inputWrapper} onPress={() => inputRef.current?.focus()}>
            <TextInput
              ref={inputRef}
              style={[styles.input, { color: colors.text }]}
              placeholder="Drop your take..."
              placeholderTextColor={colors.textTertiary}
              value={text}
              onChangeText={(t) => setText(t.slice(0, MAX_LENGTH))}
              multiline
              maxLength={MAX_LENGTH}
              selectionColor={Brand.orange}
              cursorColor={Brand.orange}
              textAlignVertical="top"
            />
          </Pressable>

          <View style={styles.inputFooter}>
            <Text style={[styles.charCount, { color: isNearLimit ? Brand.orange : colors.textTertiary }]}>
              {text.length}/{MAX_LENGTH}
            </Text>
            <Animated.View style={submitStyle}>
              <Button
                size="md"
                onPress={handleSubmit}
                loading={submitMutation.isPending}
                disabled={text.trim().length === 0}
              >
                Submit Take
              </Button>
            </Animated.View>
          </View>

          {submitMutation.isError && (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {submitMutation.error?.message ?? 'Something went wrong'}
            </Text>
          )}
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fullScreen: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  categoryEmoji: { fontSize: 14 },
  categoryLabel: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakEmoji: { fontSize: 16 },
  streakText: {
    ...Typography.subhead,
    fontWeight: '700',
  },
  // Coming soon
  comingSoonContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.xl,
  },
  comingSoonBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  comingSoonBannerEmoji: { fontSize: 28 },
  comingSoonBannerText: { flex: 1, gap: 2 },
  comingSoonTitle: {
    ...Typography.headline,
    fontWeight: '700',
  },
  comingSoonSub: {
    ...Typography.subhead,
  },
  sectionLabel: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },
  yesterdayPromptBox: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  yesterdayPromptText: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  // Prompt center
  promptCenter: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing['2xl'],
    gap: Spacing.md,
  },
  promptLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  promptTextHuge: {
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  promptHint: {
    ...Typography.body,
    fontStyle: 'italic',
  },
  // Input area
  inputArea: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: Spacing.md,
  },
  inputWrapper: {
    minHeight: 100,
  },
  input: {
    ...Typography.body,
    lineHeight: 24,
    minHeight: 100,
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  charCount: { ...Typography.caption },
  errorText: {
    ...Typography.subhead,
    textAlign: 'center',
  },
  // Submitted state
  submittedContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.xl,
  },
  submittedHeader: {
    alignItems: 'flex-start',
  },
  submittedPromptBox: {
    gap: Spacing.md,
  },
  promptTextLarge: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  yourTakeBox: {
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  yourTakeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  yourTakeLabel: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1,
  },
  yourTakeBody: {
    ...Typography.body,
    lineHeight: 24,
  },
  yourTakeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: Spacing.xs,
  },
  yourTakeStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  yourTakeStatText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  yourTakeViewHint: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 3,
  },
  yourTakeViewText: {
    ...Typography.caption,
  },
  feedBtn: { width: '100%' },
  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: Spacing['3xl'],
    gap: Spacing.md,
  },
  emptyEmoji: { fontSize: 56, marginBottom: Spacing.sm },
  emptyTitle: { ...Typography.title2, textAlign: 'center' },
  emptySubtitle: {
    ...Typography.body,
    textAlign: 'center',
    lineHeight: 24,
  },
});
