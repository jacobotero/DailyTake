import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Button } from '@/components/ui/button';
import { FriendCard, FriendRequestCard } from '@/components/friends/friend-card';
import { AddFriendModal } from '@/components/friends/add-friend-modal';
import { IconSymbol } from '@/components/ui/icon-symbol';
import {
  useFriendsList,
  usePendingRequests,
  useRespondToRequest,
} from '@/hooks/use-friends';
import { Brand, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function FriendsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const [showAddModal, setShowAddModal] = useState(false);

  const { data: friends = [], refetch: refetchFriends, isLoading } = useFriendsList();
  const { data: requests = [], refetch: refetchRequests } = usePendingRequests();
  const respondMutation = useRespondToRequest();

  const handleRefresh = () => {
    refetchFriends();
    refetchRequests();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing['4xl'] },
        ]}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} tintColor={Brand.orange} />
        }
      >
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Friends</Text>
          <Button
            size="sm"
            icon={<IconSymbol name="plus" size={18} color="#fff" />}
            onPress={() => setShowAddModal(true)}
          >
            Add
          </Button>
        </Animated.View>

        {/* Pending Requests */}
        {requests.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: Brand.orange }]}>
              REQUESTS ({requests.length})
            </Text>
            {requests.map((req) => (
              <FriendRequestCard
                key={req.id}
                friendship={req}
                onAccept={() =>
                  respondMutation.mutate({ id: req.id, status: 'accepted' })
                }
                onDecline={() =>
                  respondMutation.mutate({ id: req.id, status: 'declined' })
                }
              />
            ))}
          </View>
        )}

        {/* Friends List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>
            YOUR FRIENDS ({friends.length})
          </Text>
          {friends.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>👋</Text>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No friends yet
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Add friends to see their takes pinned at the top of your feed.
              </Text>
            </View>
          ) : (
            friends.map((friend) => (
              <FriendCard key={friend.id} profile={friend} />
            ))
          )}
        </View>
      </ScrollView>

      <AddFriendModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
    </View>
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
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.largeTitle,
  },
  section: {
    gap: 0,
  },
  sectionTitle: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: Spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    gap: Spacing.md,
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyTitle: {
    ...Typography.title3,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.body,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280,
  },
});
