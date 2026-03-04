import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { PromptCard } from '@/components/prompt/prompt-card';
import { TakeInput } from '@/components/take/take-input';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTodayPrompt } from '@/hooks/use-today-prompt';
import { useTodayTake, useSubmitTake } from '@/hooks/use-take';
import { useStreak } from '@/hooks/use-streak';
import { useAuth } from '@/providers/auth-provider';
import { Brand, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  useAuth();
  const streak = useStreak();

  const { data: prompt, isLoading: promptLoading } = useTodayPrompt();
  const { data: todayTake, isLoading: takeLoading } = useTodayTake(prompt?.id);
  const submitMutation = useSubmitTake();

  const handleSubmit = (body: string) => {
    if (!prompt) return;
    submitMutation.mutate({ promptId: prompt.id, body });
  };

  const isLoading = promptLoading || takeLoading;
  const hasSubmitted = !!todayTake;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing['4xl'] },
      ]}
    >
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Today</Text>
          {streak.current > 0 && (
            <View style={styles.streakRow}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={[styles.streakText, { color: Brand.orange }]}>
                {streak.current} day streak
              </Text>
            </View>
          )}
        </View>
      </Animated.View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Brand.orange} />
        </View>
      ) : !prompt ? (
        /* No prompt yet today */
        <Animated.View entering={FadeInUp.duration(500).springify()} style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>⏳</Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            No prompt yet today
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            {"Today's prompt drops at a random time.\nTurn on notifications so you don't miss it!"}
          </Text>
        </Animated.View>
      ) : hasSubmitted ? (
        /* Already submitted */
        <View style={styles.submittedSection}>
          <PromptCard prompt={prompt} />

          <Animated.View entering={FadeInDown.delay(200).duration(400).springify()}>
            <Card variant="elevated" padding="2xl" style={styles.submittedCard}>
              <View style={styles.submittedHeader}>
                <IconSymbol name="checkmark.circle.fill" size={24} color={colors.success} />
                <Text style={[styles.submittedLabel, { color: colors.success }]}>
                  YOUR TAKE
                </Text>
              </View>
              <Text style={[styles.submittedBody, { color: colors.text }]}>
                {todayTake!.body}
              </Text>
            </Card>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(400).duration(400).springify()}>
            <Button
              variant="secondary"
              size="lg"
              onPress={() => router.push('/(tabs)/feed')}
              style={styles.feedButton}
            >
              See what everyone thinks →
            </Button>
          </Animated.View>
        </View>
      ) : (
        /* Prompt is live, submit a take */
        <View style={styles.submitSection}>
          <PromptCard prompt={prompt} />
          <TakeInput onSubmit={handleSubmit} loading={submitMutation.isPending} />

          {submitMutation.isError && (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {submitMutation.error?.message ?? 'Something went wrong'}
            </Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    ...Typography.largeTitle,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  streakEmoji: {
    fontSize: 16,
  },
  streakText: {
    ...Typography.subhead,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing['6xl'],
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing['5xl'],
    gap: Spacing.md,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: Spacing.sm,
  },
  emptyTitle: {
    ...Typography.title2,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.body,
    textAlign: 'center',
    lineHeight: 24,
  },
  submitSection: {
    gap: Spacing.xl,
  },
  submittedSection: {
    gap: Spacing.xl,
  },
  submittedCard: {
    gap: Spacing.md,
  },
  submittedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  submittedLabel: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1,
  },
  submittedBody: {
    ...Typography.body,
    lineHeight: 24,
  },
  feedButton: {
    width: '100%',
  },
  errorText: {
    ...Typography.subhead,
    textAlign: 'center',
  },
});
