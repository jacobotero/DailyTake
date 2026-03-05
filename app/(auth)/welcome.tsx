import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
} from 'react-native-reanimated';
import { Button } from '@/components/ui/button';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';

const SAMPLE_PROMPTS = [
  { text: "Social media is making us lonelier, not more connected", category: "HOT TAKE", emoji: "🔥", color: "#FF6B35" },
  { text: "College is no longer worth it for most people", category: "HOT TAKE", emoji: "🔥", color: "#FF6B35" },
  { text: "AI will eliminate more jobs than it creates in the next decade", category: "PREDICTION", emoji: "🔮", color: "#A78BFA" },
  { text: "If everyone switched to a 4-day work week, society would be better off", category: "THOUGHT EXPERIMENT", emoji: "🧠", color: "#34D399" },
];

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const [promptIndex, setPromptIndex] = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setShow(false);
      setTimeout(() => {
        setPromptIndex((i) => (i + 1) % SAMPLE_PROMPTS.length);
        setShow(true);
      }, 350);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const current = SAMPLE_PROMPTS[promptIndex];

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>

      {/* Logo + wordmark */}
      <Animated.View entering={FadeInDown.delay(100).duration(600).springify()} style={styles.header}>
        <Image
          source={require('@/assets/images/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.appName}>DailyTake</Text>
        <Text style={styles.tagline}>{"One prompt. Unfiltered takes. Every day."}</Text>
      </Animated.View>

      {/* Live prompt card */}
      <Animated.View entering={FadeIn.delay(350).duration(600)} style={styles.cardWrapper}>
        <View style={[styles.card, { backgroundColor: Colors.dark.surface, borderColor: Colors.dark.border }]}>

          {/* Card header */}
          <View style={styles.cardHeader}>
            <View style={[styles.liveDot]} />
            <Text style={styles.liveLabel}>LIVE NOW</Text>
          </View>

          {/* Rotating prompt */}
          <View style={styles.promptArea}>
            {show && (
              <Animated.View entering={FadeIn.duration(400)} exiting={FadeOut.duration(300)}>
                <View style={[styles.categoryRow, { }]}>
                  <Text style={styles.categoryEmoji}>{current.emoji}</Text>
                  <Text style={[styles.categoryLabel, { color: current.color }]}>{current.category}</Text>
                </View>
                <Text style={styles.promptText}>{current.text}</Text>
              </Animated.View>
            )}
          </View>

          {/* Prompt dots */}
          <View style={styles.dots}>
            {SAMPLE_PROMPTS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor: i === promptIndex ? Brand.orange : 'rgba(255,107,53,0.2)',
                    width: i === promptIndex ? 20 : 6,
                  },
                ]}
              />
            ))}
          </View>

          {/* Mock response teaser */}
          <View style={[styles.responseMock, { borderColor: Colors.dark.border }]}>
            <Text style={styles.responseMockLabel}>{"Drop your take to see what everyone thinks →"}</Text>
          </View>
        </View>
      </Animated.View>

      {/* CTA */}
      <Animated.View
        entering={FadeInUp.delay(550).duration(500).springify()}
        style={styles.bottom}
      >
        <Button
          size="lg"
          onPress={() => router.push('/(auth)/phone-verify')}
          style={styles.cta}
        >
          Get Started
        </Button>
        <Text style={styles.terms}>
          {"By continuing, you agree to our Terms & Privacy Policy"}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    alignItems: 'center',
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.xs,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 14,
    marginBottom: Spacing.xs,
  },
  appName: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  tagline: {
    ...Typography.subhead,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  cardWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Brand.orange,
  },
  liveLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: Brand.orange,
  },
  promptArea: {
    minHeight: 120,
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: Spacing.sm,
  },
  categoryEmoji: { fontSize: 13 },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  promptText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  responseMock: {
    borderTopWidth: 1,
    paddingTop: Spacing.md,
  },
  responseMockLabel: {
    ...Typography.subhead,
    color: Colors.dark.textTertiary,
    fontStyle: 'italic',
  },
  bottom: {
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: Spacing['2xl'],
    gap: Spacing.md,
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
