import { View, Text, StyleSheet, ScrollView, Pressable, Alert, Linking } from 'react-native';
import { router } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/providers/auth-provider';
import { Brand, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function SettingsScreen() {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { signOut, profile } = useAuth();

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>ACCOUNT</Text>
        <SettingRow
          icon="person.fill"
          label={profile?.username ?? 'Username'}
          colors={colors}
        />
        <SettingRow
          icon="bell.fill"
          label="Notifications"
          onPress={() => Linking.openSettings()}
          colors={colors}
        />
        <SettingRow
          icon="crown.fill"
          label="DailyTake Premium"
          onPress={() => router.push('/settings/subscription')}
          colors={colors}
          accent
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>SUPPORT</Text>
        <SettingRow
          icon="flag.fill"
          label="Report a Problem"
          onPress={() => {}}
          colors={colors}
        />
        <SettingRow
          icon="lock.fill"
          label="Privacy Policy"
          onPress={() => {}}
          colors={colors}
        />
      </View>

      <Button
        variant="danger"
        size="lg"
        onPress={handleSignOut}
        style={styles.signOut}
      >
        Sign Out
      </Button>

      <Text style={[styles.version, { color: colors.textTertiary }]}>
        DailyTake v1.0.0
      </Text>
    </ScrollView>
  );
}

function SettingRow({
  icon,
  label,
  onPress,
  colors,
  accent = false,
}: {
  icon: any;
  label: string;
  onPress?: () => void;
  colors: typeof Colors.dark;
  accent?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[styles.settingRow, { borderBottomColor: colors.borderLight }]}
    >
      <View style={styles.settingRowLeft}>
        <IconSymbol
          name={icon}
          size={20}
          color={accent ? Brand.orange : colors.textSecondary}
        />
        <Text
          style={[
            styles.settingLabel,
            { color: accent ? Brand.orange : colors.text },
          ]}
        >
          {label}
        </Text>
      </View>
      {onPress && (
        <IconSymbol name="chevron.right" size={18} color={colors.textTertiary} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing['2xl'],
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
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  settingLabel: {
    ...Typography.headline,
  },
  signOut: {
    marginTop: Spacing.lg,
  },
  version: {
    ...Typography.caption,
    textAlign: 'center',
  },
});
