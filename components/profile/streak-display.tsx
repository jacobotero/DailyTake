import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { Brand, Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type StreakDisplayProps = {
  current: number;
  longest: number;
};

export function StreakDisplay({ current, longest }: StreakDisplayProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const flameScale = useSharedValue(1);
  const flameRotation = useSharedValue(0);

  useEffect(() => {
    if (current > 0) {
      // Subtle breathing/flickering animation
      flameScale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 800 }),
          withTiming(1, { duration: 800 }),
        ),
        -1,
        true,
      );
      flameRotation.value = withRepeat(
        withSequence(
          withTiming(-3, { duration: 600 }),
          withTiming(3, { duration: 600 }),
        ),
        -1,
        true,
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  const flameStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: flameScale.value },
      { rotate: `${flameRotation.value}deg` },
    ],
  }));

  // Scale emoji size based on streak length
  const emojiSize = Math.min(48 + current * 2, 72);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <Animated.Text style={[styles.flame, { fontSize: emojiSize }, flameStyle]}>
        🔥
      </Animated.Text>

      <Text style={[styles.count, { color: colors.text }]}>{current}</Text>
      <Text style={[styles.label, { color: colors.textSecondary }]}>
        {current === 1 ? 'day streak' : 'day streak'}
      </Text>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.longestRow}>
        <Text style={[styles.longestLabel, { color: colors.textTertiary }]}>
          Longest streak
        </Text>
        <Text style={[styles.longestValue, { color: Brand.orange }]}>
          {longest} {longest === 1 ? 'day' : 'days'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: Spacing['2xl'],
    borderRadius: Radius.xl,
    gap: Spacing.xs,
  },
  flame: {
    marginBottom: Spacing.sm,
  },
  count: {
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1,
  },
  label: {
    ...Typography.subhead,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    width: '60%',
    marginVertical: Spacing.md,
  },
  longestRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  longestLabel: {
    ...Typography.subhead,
  },
  longestValue: {
    ...Typography.subhead,
    fontWeight: '700',
  },
});
