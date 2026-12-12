import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/providers/auth-provider';
import {
  getOfferings,
  initRevenueCat,
  purchasePackage,
  restorePurchases,
} from '@/lib/subscription';
import { Brand, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { PurchasesPackage } from 'react-native-purchases';

const PREMIUM_FEATURES = [
  { icon: '📊', title: 'Detailed Stats', desc: 'Deep analytics on your takes and engagement' },
  { icon: '🎨', title: 'Custom Themes', desc: 'Personalize your profile with unique themes' },
  { icon: '⏰', title: 'Early Prompts', desc: 'Get notified 15 minutes before everyone else' },
  { icon: '📜', title: 'Full History', desc: 'Access your complete take history (not just 30 days)' },
];

export default function SubscriptionScreen() {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const { user, profile, refreshProfile } = useAuth();
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const isPremium = profile?.is_premium ?? false;

  useEffect(() => {
    // Skip if RevenueCat not configured yet
    if (!process.env.EXPO_PUBLIC_REVENUECAT_APPLE_KEY) return;
    // Tie purchases to the Supabase user id so the webhook can find the profile
    initRevenueCat(user?.id)
      .then(getOfferings)
      .then(setPackages);
  }, [user?.id]);

  const handlePurchase = async () => {
    const pkg = packages[0];
    if (!pkg) {
      Alert.alert('Not Available', 'Subscriptions are not available right now. Please try again later.');
      return;
    }
    setPurchasing(true);
    try {
      const success = await purchasePackage(pkg);
      if (success) {
        // is_premium is set server-side by the revenuecat-webhook function
        await refreshProfile();
        Alert.alert('Welcome to Premium!', 'You now have access to all premium features.');
      }
    } catch (error: any) {
      Alert.alert('Purchase Failed', error.message ?? 'Something went wrong.');
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    try {
      const success = await restorePurchases();
      if (success) {
        // is_premium is set server-side by the revenuecat-webhook function
        await refreshProfile();
        Alert.alert('Restored!', 'Your premium subscription has been restored.');
      } else {
        Alert.alert('No Subscription Found', 'We could not find an active subscription for your account.');
      }
    } catch {
      Alert.alert('Error', 'Could not restore purchases. Please try again.');
    } finally {
      setRestoring(false);
    }
  };

  // Get price from package or show default
  const priceString = packages[0]?.product?.priceString ?? '$3.99';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Hero */}
      <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.hero}>
        <Text style={styles.heroEmoji}>👑</Text>
        <Text style={[styles.heroTitle, { color: colors.text }]}>
          DailyTake Premium
        </Text>
        <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
          Unlock the full experience
        </Text>
      </Animated.View>

      {/* Features */}
      <Animated.View entering={FadeInDown.delay(150).duration(400).springify()} style={styles.features}>
        {PREMIUM_FEATURES.map((feature, i) => (
          <View key={i} style={[styles.featureRow, { borderBottomColor: colors.borderLight }]}>
            <Text style={styles.featureIcon}>{feature.icon}</Text>
            <View style={styles.featureText}>
              <Text style={[styles.featureTitle, { color: colors.text }]}>
                {feature.title}
              </Text>
              <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>
                {feature.desc}
              </Text>
            </View>
          </View>
        ))}
      </Animated.View>

      {/* Pricing */}
      <Animated.View entering={FadeInDown.delay(300).duration(400).springify()}>
        <Card
          variant="outlined"
          padding="2xl"
          style={[styles.pricingCard, { borderColor: Brand.orange }]}
        >
          <Text style={[styles.price, { color: colors.text }]}>
            {priceString}
            <Text style={[styles.priceUnit, { color: colors.textSecondary }]}>
              /month
            </Text>
          </Text>
          <Text style={[styles.pricingNote, { color: colors.textTertiary }]}>
            Cancel anytime. No ads, ever.
          </Text>

          {isPremium ? (
            <View style={styles.activeContainer}>
              <IconSymbol name="checkmark.circle.fill" size={24} color={colors.success} />
              <Text style={[styles.activeText, { color: colors.success }]}>
                {"You're on Premium!"}
              </Text>
            </View>
          ) : (
            <>
              <Button
                size="lg"
                onPress={handlePurchase}
                loading={purchasing}
                style={styles.subscribeButton}
              >
                Subscribe Now
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onPress={handleRestore}
                loading={restoring}
              >
                Restore Purchases
              </Button>
            </>
          )}
        </Card>
      </Animated.View>

      <Text style={[styles.disclaimer, { color: colors.textTertiary }]}>
        Payment will be charged to your App Store or Google Play account.
        Subscription automatically renews unless cancelled at least 24 hours
        before the end of the current period.
      </Text>
    </ScrollView>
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
  hero: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xl,
  },
  heroEmoji: {
    fontSize: 56,
  },
  heroTitle: {
    ...Typography.title,
  },
  heroSubtitle: {
    ...Typography.body,
  },
  features: {
    gap: 0,
  },
  featureRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 28,
    width: 40,
    textAlign: 'center',
  },
  featureText: {
    flex: 1,
    gap: 2,
  },
  featureTitle: {
    ...Typography.headline,
  },
  featureDesc: {
    ...Typography.subhead,
  },
  pricingCard: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  price: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
  },
  priceUnit: {
    fontSize: 18,
    fontWeight: '400',
  },
  pricingNote: {
    ...Typography.subhead,
  },
  subscribeButton: {
    width: '100%',
    marginTop: Spacing.sm,
  },
  activeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  activeText: {
    ...Typography.headline,
  },
  disclaimer: {
    ...Typography.captionSmall,
    lineHeight: 16,
    textAlign: 'center',
  },
});
