import { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  Pressable,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeInUp,
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Button } from '@/components/ui/button';
import { Brand, Colors, Spacing, Typography } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    key: '1',
    emoji: '🔥',
    headline: 'One hot take\na day',
    subtitle: 'A fresh thought-provoking prompt drops every day at a random time.',
    glowColor: 'rgba(255, 107, 53, 0.25)',
  },
  {
    key: '2',
    emoji: '🔒',
    headline: 'Your take\nfirst',
    subtitle: 'Submit your unfiltered opinion before you can see what anyone else said.',
    glowColor: 'rgba(255, 107, 53, 0.2)',
  },
  {
    key: '3',
    emoji: '💬',
    headline: 'See what the\nworld thinks',
    subtitle: 'Explore takes from friends and everyone else. Like, reply, and go deep.',
    glowColor: 'rgba(255, 107, 53, 0.2)',
  },
  {
    key: '4',
    emoji: '⚡',
    headline: 'Keep your\nstreak alive',
    subtitle: 'Come back every day to build your streak and climb the ranks.',
    glowColor: 'rgba(255, 200, 53, 0.2)',
  },
];

function Dot({ index, activeIndex }: { index: number; activeIndex: number }) {
  const isActive = index === activeIndex;

  const animatedStyle = useAnimatedStyle(() => ({
    width: withSpring(isActive ? 24 : 7, { damping: 15, stiffness: 180 }),
    opacity: withTiming(isActive ? 1 : 0.35, { duration: 200 }),
    backgroundColor: isActive ? Brand.orange : Colors.dark.textTertiary,
  }));

  return <Animated.View style={[styles.dot, animatedStyle]} />;
}

function Slide({
  item,
  index,
  scrollX,
}: {
  item: (typeof SLIDES)[0];
  index: number;
  scrollX: Animated.SharedValue<number>;
}) {
  const inputRange = [
    (index - 1) * SCREEN_WIDTH,
    index * SCREEN_WIDTH,
    (index + 1) * SCREEN_WIDTH,
  ];

  const emojiStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          scrollX.value,
          inputRange,
          [0.7, 1, 0.7],
          Extrapolation.CLAMP,
        ),
      },
    ],
    opacity: interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
      Extrapolation.CLAMP,
    ),
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
      Extrapolation.CLAMP,
    ),
    transform: [
      {
        translateY: interpolate(
          scrollX.value,
          inputRange,
          [20, 0, -20],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <View style={styles.slide}>
      <View style={[styles.glowContainer, { shadowColor: item.glowColor }]}>
        <Animated.Text style={[styles.emoji, emojiStyle]}>{item.emoji}</Animated.Text>
        <View style={[styles.emojiGlow, { backgroundColor: item.glowColor }]} />
      </View>

      <Animated.View style={[styles.slideText, textStyle]}>
        <Text style={styles.headline}>{item.headline}</Text>
        <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
      </Animated.View>
    </View>
  );
}

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useSharedValue(0);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isUserScrolling = useRef(false);

  const startAutoPlay = useCallback(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    autoPlayRef.current = setInterval(() => {
      if (!isUserScrolling.current) {
        setActiveIndex((prev) => {
          const next = (prev + 1) % SLIDES.length;
          flatListRef.current?.scrollToIndex({ index: next, animated: true });
          return next;
        });
      }
    }, 3000);
  }, []);

  useEffect(() => {
    startAutoPlay();
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [startAutoPlay]);

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setActiveIndex(index);
    scrollX.value = e.nativeEvent.contentOffset.x;
    isUserScrolling.current = false;
    startAutoPlay();
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollX.value = e.nativeEvent.contentOffset.x;
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Logo + Title */}
      <Animated.View entering={FadeInUp.delay(100).duration(600).springify()} style={styles.header}>
        <Image
          source={require('@/assets/images/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.appName}>DailyTake</Text>
      </Animated.View>

      {/* Carousel */}
      <Animated.View entering={FadeInUp.delay(250).duration(600).springify()} style={styles.carouselContainer}>
        <FlatList
          ref={flatListRef}
          data={SLIDES}
          keyExtractor={(item) => item.key}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onMomentumScrollEnd={handleScrollEnd}
          onScrollBeginDrag={() => {
            isUserScrolling.current = true;
            if (autoPlayRef.current) clearInterval(autoPlayRef.current);
          }}
          renderItem={({ item, index }) => (
            <Slide item={item} index={index} scrollX={scrollX} />
          )}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
        />

        {/* Pagination dots */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <Pressable
              key={i}
              onPress={() => {
                flatListRef.current?.scrollToIndex({ index: i, animated: true });
                setActiveIndex(i);
                scrollX.value = withTiming(i * SCREEN_WIDTH);
                startAutoPlay();
              }}
            >
              <Dot index={i} activeIndex={activeIndex} />
            </Pressable>
          ))}
        </View>
      </Animated.View>

      {/* Bottom CTA */}
      <Animated.View
        entering={FadeInDown.delay(400).duration(500).springify()}
        style={styles.bottom}
      >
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    alignItems: 'center',
    paddingTop: Spacing.xl,
    gap: Spacing.sm,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 16,
  },
  appName: {
    ...Typography.largeTitle,
    fontSize: 32,
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  carouselContainer: {
    flex: 1,
  },
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['3xl'],
    gap: Spacing['2xl'],
  },
  glowContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emoji: {
    fontSize: 96,
    zIndex: 1,
  },
  emojiGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    zIndex: 0,
  },
  slideText: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  headline: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 42,
    letterSpacing: -0.8,
  },
  slideSubtitle: {
    ...Typography.body,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xl,
  },
  dot: {
    height: 7,
    borderRadius: 4,
  },
  bottom: {
    paddingHorizontal: Spacing['3xl'],
    paddingBottom: Spacing['3xl'],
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
