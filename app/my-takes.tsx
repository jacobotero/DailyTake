import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '@/providers/auth-provider';
import { getUserTakes } from '@/lib/api/takes';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Take } from '@/lib/types';

const CATEGORY_META: Record<string, { label: string; emoji: string; color: string }> = {
  hot_take: { label: 'HOT TAKE', emoji: '🔥', color: '#FF6B35' },
  prediction: { label: 'PREDICTION', emoji: '🔮', color: '#A78BFA' },
  thought_experiment: { label: 'THOUGHT EXPERIMENT', emoji: '🧠', color: '#34D399' },
};

export default function MyTakesScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { user } = useAuth();

  const { data: takes, isLoading } = useQuery({
    queryKey: ['my-takes', user?.id],
    queryFn: () => getUserTakes(user!.id),
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={Brand.orange} />
      </View>
    );
  }

  if (!takes || takes.length === 0) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={styles.emptyEmoji}>📝</Text>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>No takes yet</Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
          {"Start dropping takes to see your history here."}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing['4xl'] }]}
    >
      {takes.map((take, i) => (
        <Animated.View key={take.id} entering={FadeInDown.delay(i * 60).duration(400)}>
          <TakeHistoryCard take={take} colors={colors} />
        </Animated.View>
      ))}
    </ScrollView>
  );
}

function TakeHistoryCard({ take, colors }: { take: Take; colors: typeof Colors.dark }) {
  const category = take.prompt
    ? (CATEGORY_META[take.prompt.category] ?? CATEGORY_META.hot_take)
    : null;
  const date = new Date(take.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.cardHeader}>
        {category && (
          <View style={[styles.categoryPill, { backgroundColor: `${category.color}20` }]}>
            <Text style={styles.categoryEmoji}>{category.emoji}</Text>
            <Text style={[styles.categoryLabel, { color: category.color }]}>{category.label}</Text>
          </View>
        )}
        <Text style={[styles.date, { color: colors.textTertiary }]}>{date}</Text>
      </View>

      {take.prompt && (
        <Text style={[styles.promptText, { color: colors.textSecondary }]}>{take.prompt.text}</Text>
      )}

      <Text style={[styles.takeBody, { color: colors.text }]}>{take.body}</Text>

      <View style={styles.cardFooter}>
        <Text style={[styles.stat, { color: colors.textTertiary }]}>{"❤️ "}{take.like_count}</Text>
        <Text style={[styles.stat, { color: colors.textTertiary }]}>{"💬 "}{take.reply_count}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing['3xl'],
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { ...Typography.title2, fontWeight: '700' },
  emptySubtitle: { ...Typography.body, textAlign: 'center' },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  categoryEmoji: { fontSize: 11 },
  categoryLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  date: { ...Typography.caption },
  promptText: {
    ...Typography.subhead,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  takeBody: {
    ...Typography.body,
    lineHeight: 22,
    fontWeight: '500',
  },
  cardFooter: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginTop: Spacing.xs,
  },
  stat: { ...Typography.caption },
});
