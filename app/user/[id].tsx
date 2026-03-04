import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProfile } from '@/lib/api/profiles';
import { getUserTakes } from '@/lib/api/takes';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TakeCard } from '@/components/take/take-card';
import { toggleLike } from '@/lib/api/likes';
import { sendFriendRequest } from '@/lib/api/friends';
import { useAuth } from '@/providers/auth-provider';
import { Brand, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', id],
    queryFn: () => getProfile(id!),
    enabled: !!id,
  });

  const { data: takes = [] } = useQuery({
    queryKey: ['userTakes', id],
    queryFn: () => getUserTakes(id!),
    enabled: !!id,
  });

  const addFriend = useMutation({
    mutationFn: () => sendFriendRequest(id!),
    onSuccess: () => Alert.alert('Friend request sent!'),
    onError: (err: Error) => Alert.alert('Error', err.message),
  });

  const likeMutation = useMutation({
    mutationFn: (takeId: string) => toggleLike(takeId, user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userTakes', id] });
    },
  });

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={Brand.orange} />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.textSecondary }]}>User not found</Text>
      </View>
    );
  }

  const isOwnProfile = user?.id === id;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Card variant="elevated" padding="2xl" style={styles.profileCard}>
        <Avatar uri={profile.avatar_url} name={profile.username} size="xl" />
        <Text style={[styles.username, { color: colors.text }]}>
          {profile.username}
        </Text>
        {profile.bio && (
          <Text style={[styles.bio, { color: colors.textSecondary }]}>
            {profile.bio}
          </Text>
        )}

        <View style={styles.statsRow}>
          <StatItem
            value={profile.streak_count}
            label="Streak"
            emoji="🔥"
            colors={colors}
          />
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <StatItem
            value={profile.longest_streak}
            label="Best"
            emoji="⭐"
            colors={colors}
          />
        </View>

        {!isOwnProfile && (
          <Button
            size="md"
            onPress={() => addFriend.mutate()}
            loading={addFriend.isPending}
            style={styles.addButton}
          >
            Add Friend
          </Button>
        )}
      </Card>

      {/* Recent Takes */}
      {takes.length > 0 && (
        <View style={styles.takesSection}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>
            RECENT TAKES
          </Text>
          {takes.map((take) => (
            <TakeCard
              key={take.id}
              take={take}
              onLike={(takeId) => likeMutation.mutate(takeId)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function StatItem({
  value,
  label,
  emoji,
  colors,
}: {
  value: number;
  label: string;
  emoji: string;
  colors: typeof Colors.dark;
}) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textTertiary }]}>{label}</Text>
    </View>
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
    padding: Spacing.xl,
    gap: Spacing.xl,
  },
  profileCard: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  username: {
    ...Typography.title2,
    marginTop: Spacing.sm,
  },
  bio: {
    ...Typography.body,
    textAlign: 'center',
    maxWidth: 280,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xl,
    marginTop: Spacing.md,
  },
  statItem: {
    alignItems: 'center',
    gap: 2,
  },
  statEmoji: {
    fontSize: 20,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    ...Typography.caption,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  addButton: {
    width: '100%',
    marginTop: Spacing.md,
  },
  takesSection: {
    gap: Spacing.md,
  },
  sectionTitle: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
});
