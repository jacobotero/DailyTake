import { View, Text, StyleSheet, Image } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Button } from '@/components/ui/button';
import { Colors, Spacing, Typography } from '@/constants/theme';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.hero}>
        <Animated.View entering={FadeInUp.delay(200).duration(600).springify()}>
          <Image
            source={require('@/assets/images/icon.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400).duration(600).springify()}>
          <Text style={styles.title}>DailyTake</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(550).duration(600).springify()}>
          <Text style={styles.subtitle}>
            One prompt. Your take.{'\n'}See what everyone thinks.
          </Text>
        </Animated.View>
      </View>

      <Animated.View
        entering={FadeInDown.delay(700).duration(500).springify()}
        style={styles.bottom}
      >
        <View style={styles.features}>
          <FeatureRow icon="📣" text="Daily thought-provoking prompts" />
          <FeatureRow icon="🔒" text="Submit before you see others" />
          <FeatureRow icon="💬" text="Discuss with friends & everyone" />
        </View>

        <Button
          size="lg"
          onPress={() => router.push('/(auth)/phone-verify')}
          style={styles.cta}
        >
          Continue with Email
        </Button>

        <Text style={styles.terms}>
          By continuing, you agree to our Terms & Privacy Policy
        </Text>
      </Animated.View>
    </View>
  );
}

function FeatureRow({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.featureRow}>
      <Text style={styles.featureIcon}>{icon}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing['3xl'],
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 22,
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.largeTitle,
    fontSize: 42,
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -1,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  bottom: {
    gap: Spacing.xl,
    paddingBottom: Spacing['3xl'],
  },
  features: {
    gap: Spacing.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  featureIcon: {
    fontSize: 20,
    width: 32,
    textAlign: 'center',
  },
  featureText: {
    ...Typography.callout,
    color: Colors.dark.textSecondary,
  },
  cta: {
    width: '100%',
  },
  terms: {
    ...Typography.captionSmall,
    color: Colors.dark.textTertiary,
    textAlign: 'center',
  },
});
