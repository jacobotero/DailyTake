import { View, Text, StyleSheet, ScrollView, Pressable, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { StreakDisplay } from '@/components/profile/streak-display';
import { useAuth } from '@/providers/auth-provider';
import { useStreak } from '@/hooks/use-streak';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { profile, signOut } = useAuth();
  const streak = useStreak();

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
        <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
        <Pressable onPress={() => router.push('/settings')}>
          <IconSymbol name="gearshape.fill" size={24} color={colors.textSecondary} />
        </Pressable>
      </Animated.View>

      {/* Profile Card */}
      <Animated.View entering={FadeInDown.delay(100).duration(400).springify()}>
        <Card variant="elevated" padding="2xl" style={styles.profileCard}>
          <Avatar
            uri={profile?.avatar_url}
            name={profile?.username ?? '?'}
            size="xl"
          />
          <Text style={[styles.username, { color: colors.text }]}>
            {profile?.username ?? 'username'}
          </Text>
          {profile?.bio && (
            <Text style={[styles.bio, { color: colors.textSecondary }]}>
              {profile.bio}
            </Text>
          )}
          {profile?.is_premium && (
            <View style={[styles.premiumBadge, { backgroundColor: Brand.orangeMuted }]}>
              <IconSymbol name="crown.fill" size={14} color={Brand.orange} />
              <Text style={[styles.premiumText, { color: Brand.orange }]}>PREMIUM</Text>
            </View>
          )}
        </Card>
      </Animated.View>

      {/* Streak */}
      <Animated.View entering={FadeInDown.delay(200).duration(400).springify()}>
        <StreakDisplay current={streak.current} longest={streak.longest} />
      </Animated.View>

      {/* Quick Actions */}
      <Animated.View entering={FadeInDown.delay(300).duration(400).springify()} style={styles.actions}>
        <ActionRow
          icon="pencil"
          label="Edit Profile"
          onPress={() => router.push('/settings/edit-profile')}
          colors={colors}
        />
        <ActionRow
          icon="crown.fill"
          label="DailyTake Premium"
          onPress={() => router.push('/settings/subscription')}
          colors={colors}
          accent
        />
        <ActionRow
          icon="bell.fill"
          label="Notifications"
          onPress={() => Linking.openSettings()}
          colors={colors}
        />
      </Animated.View>

      {/* Sign Out */}
      <Animated.View entering={FadeInDown.delay(400).duration(400).springify()}>
        <Button variant="ghost" size="lg" onPress={signOut} style={styles.signOut}>
          Sign Out
        </Button>
      </Animated.View>
    </ScrollView>
  );
}

function ActionRow({
  icon,
  label,
  onPress,
  colors,
  accent = false,
}: {
  icon: any;
  label: string;
  onPress: () => void;
  colors: typeof Colors.dark;
  accent?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.actionRow, { borderBottomColor: colors.borderLight }]}
    >
      <View style={styles.actionRowLeft}>
        <IconSymbol
          name={icon}
          size={20}
          color={accent ? Brand.orange : colors.textSecondary}
        />
        <Text
          style={[
            styles.actionLabel,
            { color: accent ? Brand.orange : colors.text },
          ]}
        >
          {label}
        </Text>
      </View>
      <IconSymbol name="chevron.right" size={18} color={colors.textTertiary} />
    </Pressable>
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
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    marginTop: Spacing.xs,
  },
  premiumText: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  actions: {
    gap: 0,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  actionRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  actionLabel: {
    ...Typography.headline,
  },
  signOut: {
    alignSelf: 'center',
  },
});
