import { View, Text, StyleSheet } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TakeCard } from '@/components/take/take-card';
import { toggleLike } from '@/lib/api/likes';
import { useAuth } from '@/providers/auth-provider';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Take } from '@/lib/types';

type FeedListProps = {
  friendsTakes: Take[];
  allTakes: Take[];
  onRefresh?: () => void;
  refreshing?: boolean;
  ListHeaderComponent?: React.ReactElement;
};

export function FeedList({
  friendsTakes,
  allTakes,
  onRefresh,
  refreshing = false,
  ListHeaderComponent,
}: FeedListProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const likeMutation = useMutation({
    mutationFn: (takeId: string) => toggleLike(takeId, user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });

  // Combine friends (pinned) + all takes (deduped)
  const friendIds = new Set(friendsTakes.map((t) => t.id));
  const otherTakes = allTakes.filter((t) => !friendIds.has(t.id));

  type ListItem =
    | { type: 'header'; id: string }
    | { type: 'sectionLabel'; id: string; label: string }
    | { type: 'take'; id: string; take: Take; isFriend: boolean }
    | { type: 'empty'; id: string };

  const items: ListItem[] = [];

  if (friendsTakes.length > 0) {
    items.push({ type: 'sectionLabel', id: 'friends-label', label: "FRIENDS' TAKES" });
    friendsTakes.forEach((take) =>
      items.push({ type: 'take', id: `friend-${take.id}`, take, isFriend: true }),
    );
  }

  if (otherTakes.length > 0) {
    items.push({ type: 'sectionLabel', id: 'all-label', label: "EVERYONE" });
    otherTakes.forEach((take) =>
      items.push({ type: 'take', id: `all-${take.id}`, take, isFriend: false }),
    );
  }

  if (items.length === 0) {
    items.push({ type: 'empty', id: 'empty' });
  }

  return (
    <FlashList
      data={items}
      estimatedItemSize={160}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={ListHeaderComponent}
      onRefresh={onRefresh}
      refreshing={refreshing}
      contentContainerStyle={{ paddingHorizontal: Spacing.xl, paddingBottom: Spacing['4xl'] }}
      ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
      renderItem={({ item }) => {
        if (item.type === 'sectionLabel') {
          return (
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>
                {item.label}
              </Text>
            </View>
          );
        }

        if (item.type === 'take') {
          return (
            <TakeCard
              take={item.take}
              isFriend={item.isFriend}
              onLike={(id) => likeMutation.mutate(id)}
            />
          );
        }

        if (item.type === 'empty') {
          return (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>👀</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No takes yet. Be the first!
              </Text>
            </View>
          );
        }

        return null;
      }}
    />
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    paddingVertical: Spacing.md,
    paddingTop: Spacing.xl,
  },
  sectionLabel: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing['5xl'],
    gap: Spacing.md,
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyText: {
    ...Typography.body,
    textAlign: 'center',
  },
});
