import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Button } from '@/components/ui/button';
import { Brand, Colors, Spacing, Typography } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    emoji: '🔥',
    title: 'One Prompt, Daily',
    body: 'Every day, a thought-provoking prompt drops at a random time. No endless scrolling — just one question that matters.',
  },
  {
    emoji: '🔒',
    title: 'Submit Before You See',
    body: 'Share your honest take before seeing anyone else\'s. No groupthink, no copying — just your raw opinion.',
  },
  {
    emoji: '💬',
    title: 'See What Everyone Thinks',
    body: 'After you submit, unlock the feed. See your friends\' takes pinned at the top, like the best ones, and jump into threaded replies.',
  },
  {
    emoji: '📈',
    title: 'Build Your Streak',
    body: 'Submit daily to build your streak. The longer you go, the bigger your flame grows. Don\'t break the chain!',
  },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const isLast = currentIndex === SLIDES.length - 1;

  const handleNext = () => {
    if (isLast) {
      router.replace('/(tabs)');
    } else {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing.lg },
      ]}
    >
      <View style={styles.header}>
        {!isLast && (
          <Pressable onPress={handleSkip}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
          setCurrentIndex(index);
        }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <Animated.Text entering={FadeInUp.duration(400)} style={styles.emoji}>
              {item.emoji}
            </Animated.Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        )}
      />

      {/* Pagination dots */}
      <View style={styles.pagination}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === currentIndex ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>

      <Animated.View entering={FadeInDown.duration(300)} style={styles.bottom}>
        <Button size="lg" onPress={handleNext} style={styles.nextButton}>
          {isLast ? "Let's Go 🔥" : 'Next'}
        </Button>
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
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.xl,
    height: 44,
    alignItems: 'center',
  },
  skipText: {
    ...Typography.subhead,
    color: Colors.dark.textSecondary,
    fontWeight: '600',
  },
  slide: {
    width: SCREEN_WIDTH,
    paddingHorizontal: Spacing['3xl'],
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  emoji: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.title,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  body: {
    ...Typography.body,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    backgroundColor: Brand.orange,
    width: 24,
  },
  dotInactive: {
    backgroundColor: Colors.dark.border,
  },
  bottom: {
    paddingHorizontal: Spacing['3xl'],
  },
  nextButton: {
    width: '100%',
  },
});
