import { View, Text, StyleSheet } from 'react-native';
import Animated, { SlideInUp } from 'react-native-reanimated';
import { Card } from '@/components/ui/card';
import { Brand, Colors, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Prompt } from '@/lib/types';

type PromptCardProps = {
  prompt: Prompt;
};

const CATEGORY_LABELS: Record<string, { label: string; emoji: string }> = {
  hot_take: { label: 'HOT TAKE', emoji: '🔥' },
  prediction: { label: 'PREDICTION', emoji: '🔮' },
  thought_experiment: { label: 'THOUGHT EXPERIMENT', emoji: '🧠' },
};

export function PromptCard({ prompt }: PromptCardProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const category = CATEGORY_LABELS[prompt.category] ?? CATEGORY_LABELS.hot_take;

  return (
    <Animated.View entering={SlideInUp.duration(500).springify()}>
      <Card variant="elevated" padding="2xl">
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryEmoji}>{category.emoji}</Text>
          <Text style={[styles.categoryLabel, { color: Brand.orange }]}>
            {category.label}
          </Text>
        </View>

        <Text style={[styles.promptText, { color: colors.text }]}>
          {prompt.text}
        </Text>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <Text style={[styles.date, { color: colors.textTertiary }]}>
          {"Today's Prompt"}
        </Text>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryLabel: {
    ...Typography.captionSmall,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  promptText: {
    ...Typography.title2,
    lineHeight: 32,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.lg,
  },
  date: {
    ...Typography.caption,
  },
});
