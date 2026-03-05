import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Avatar } from '@/components/ui/avatar';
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
        <Pressable onPress={() => router.push('/settings')} style={styles.settingsBtn}>
          <IconSymbol name="gearshape.fill" size={22} color={colors.textSecondary} />
        </Pressable>
      </Animated.View>

      {/* Avatar + Identity */}
      <Animated.View entering={FadeInDown.delay(100).duration(400).springify()} style={styles.identity}>
        <Avatar uri={profile?.avatar_url} name={profile?.username ?? '?'} size="xl" />
        <View style={styles.identityText}>
          <Text style={[styles.username, { color: colors.text }]}>
            {profile?.username ?? 'username'}
          </Text>
          {profile?.bio ? (
            <Text style={[styles.bio, { color: colors.textSecondary }]}>{profile.bio}</Text>
          ) : null}
          {profile?.is_premium ? (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumEmoji}>👑</Text>
              <Text style={styles.premiumText}>PREMIUM</Text>
            </View>
          ) : null}
        </View>
      </Animated.View>

      {/* Stat Pills */}
      <Animated.View entering={FadeInDown.delay(150).duration(400).springify()} style={styles.stats}>
        <StatPill emoji="🔥" value={streak.current} label="streak" colors={colors} accent />
        <StatPill emoji="🏆" value={streak.longest} label="best" colors={colors} />
      </Animated.View>

      {/* Streak Display */}
      <Animated.View entering={FadeInDown.delay(200).duration(400).springify()}>
        <StreakDisplay current={streak.current} longest={streak.longest} />
      </Animated.View>

      {/* Actions */}
      <Animated.View entering={FadeInDown.delay(300).duration(400).springify()} style={styles.actions}>
        <ActionTile
          icon="pencil"
          label="Edit Profile"
          onPress={() => router.push('/settings/edit-profile')}
          colors={colors}
        />
        <ActionTile
          icon="clock.fill"
          label="My Takes"
          onPress={() => router.push('/my-takes')}
          colors={colors}
        />
        <ActionTile
          icon="crown.fill"
          label="Premium"
          onPress={() => router.push('/settings/subscription')}
          colors={colors}
          accent
        />
        <ActionTile
          icon="bell.fill"
          label="Notifications"
          onPress={() => router.push('/settings/notifications')}
          colors={colors}
        />
      </Animated.View>

      {/* Sign Out */}
      <Animated.View entering={FadeInDown.delay(400).duration(400).springify()}>
        <Pressable onPress={signOut} style={styles.signOut}>
          <Text style={[styles.signOutText, { color: colors.textTertiary }]}>Sign Out</Text>
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}

function StatPill({
  emoji, value, label, colors, accent = false,
}: {
  emoji: string;
  value: number;
  label: string;
  colors: typeof Colors.dark;
  accent?: boolean;
}) {
  return (
    <View style={[
      styles.statPill,
      { backgroundColor: accent ? Brand.orangeMuted : colors.surface, borderColor: accent ? Brand.orange : colors.border },
    ]}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, { color: accent ? Brand.orange : colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: accent ? Brand.orangeLight : colors.textTertiary }]}>{label}</Text>
    </View>
  );
}

function ActionTile({
  icon, label, onPress, colors, accent = false,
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
      style={[styles.actionTile, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <View style={[styles.actionIcon, { backgroundColor: accent ? Brand.orangeMuted : colors.card }]}>
        <IconSymbol name={icon} size={18} color={accent ? Brand.orange : colors.textSecondary} />
      </View>
      <Text style={[styles.actionLabel, { color: accent ? Brand.orange : colors.text }]}>{label}</Text>
      <IconSymbol name="chevron.right" size={16} color={colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  settingsBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  identityText: {
    flex: 1,
    gap: Spacing.xs,
  },
  username: {
    ...Typography.title2,
    fontWeight: '700',
  },
  bio: {
    ...Typography.subhead,
    lineHeight: 20,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    alignSelf: 'flex-start',
    backgroundColor: Brand.orangeMuted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  premiumEmoji: { fontSize: 11 },
  premiumText: {
    ...Typography.captionSmall,
    color: Brand.orange,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  stats: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  statEmoji: { fontSize: 18 },
  statValue: {
    ...Typography.title2,
    fontWeight: '800',
  },
  statLabel: {
    ...Typography.caption,
    fontWeight: '500',
  },
  actions: {
    gap: Spacing.sm,
  },
  actionTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    ...Typography.headline,
    flex: 1,
  },
  signOut: {
    alignSelf: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  signOutText: {
    ...Typography.subhead,
  },
});
