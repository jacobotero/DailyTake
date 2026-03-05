import { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { FeedList } from '@/components/feed/feed-list';
import { useDayStatus } from '@/hooks/use-today-prompt';
import { useTodayTake } from '@/hooks/use-take';
import { useFeed } from '@/hooks/use-feed';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const [sortBy, setSortBy] = useState<'likes' | 'recent'>('likes');

  const { data: dayStatus } = useDayStatus();
  // Use live prompt if available, otherwise fall back to yesterday's so the feed still works
  const prompt = dayStatus?.livePrompt ?? dayStatus?.yesterdayPrompt ?? null;
  const { data: todayTake } = useTodayTake(prompt?.id);
  const { friendsTakes, allTakes, isLoading, refetch } = useFeed(prompt?.id, sortBy);

  const hasSubmitted = !!todayTake;

  // Feed lock: must submit a take before seeing the feed (only when live prompt is active)
  if (!hasSubmitted && dayStatus?.livePrompt) {
    return (
      <View style={[styles.lockedContainer, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.lockedContent}>
          <Text style={styles.lockedEmoji}>🔒</Text>
          <Text style={[styles.lockedTitle, { color: colors.text }]}>
            Submit your take first
          </Text>
          <Text style={[styles.lockedSubtitle, { color: colors.textSecondary }]}>
            {"Drop your take on today's prompt before seeing what everyone else thinks."}
          </Text>
        </View>
      </View>
    );
  }

  const headerComponent = (
    <Animated.View entering={FadeIn.duration(400)} style={[styles.header, { paddingTop: insets.top + Spacing.lg }]}>
      <Text style={[styles.headerTitle, { color: colors.text }]}>Feed</Text>

      {prompt && (
        <View style={[styles.promptBanner, { backgroundColor: colors.surface }]}>
          <Text style={[styles.promptLabel, { color: Brand.orange }]}>
            {dayStatus?.livePrompt ? "TODAY'S PROMPT" : "YESTERDAY'S PROMPT"}
          </Text>
          <Text style={[styles.promptText, { color: colors.text }]} numberOfLines={2}>
            {prompt.text}
          </Text>
        </View>
      )}

      <View style={styles.sortRow}>
        <SortChip
          label="Top"
          active={sortBy === 'likes'}
          onPress={() => setSortBy('likes')}
          colors={colors}
        />
        <SortChip
          label="Recent"
          active={sortBy === 'recent'}
          onPress={() => setSortBy('recent')}
          colors={colors}
        />
      </View>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FeedList
        friendsTakes={friendsTakes}
        allTakes={allTakes}
        onRefresh={refetch}
        refreshing={isLoading}
        ListHeaderComponent={headerComponent}
      />
    </View>
  );
}

function SortChip({
  label,
  active,
  onPress,
  colors,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  colors: typeof Colors.dark;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.sortChip,
        {
          backgroundColor: active ? Brand.orangeMuted : 'transparent',
          borderColor: active ? Brand.orange : colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.sortChipText,
          { color: active ? Brand.orange : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    gap: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  headerTitle: {
    ...Typography.largeTitle,
  },
  promptBanner: {
    padding: Spacing.lg,
    borderRadius: Radius.md,
    gap: Spacing.xs,
  },
  promptLabel: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1,
  },
  promptText: {
    ...Typography.headline,
    lineHeight: 22,
  },
  sortRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  sortChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  sortChipText: {
    ...Typography.subhead,
    fontWeight: '600',
  },
  lockedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing['3xl'],
  },
  lockedContent: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  lockedEmoji: {
    fontSize: 48,
  },
  lockedTitle: {
    ...Typography.title2,
    textAlign: 'center',
  },
  lockedSubtitle: {
    ...Typography.body,
    textAlign: 'center',
    lineHeight: 24,
  },
});
