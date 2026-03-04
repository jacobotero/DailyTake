import { useState } from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Button } from '@/components/ui/button';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const MAX_LENGTH = 500;

type TakeInputProps = {
  onSubmit: (body: string) => void;
  loading?: boolean;
};

export function TakeInput({ onSubmit, loading = false }: TakeInputProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const [text, setText] = useState('');
  const charCount = text.length;
  const isNearLimit = charCount > MAX_LENGTH * 0.85;

  return (
    <Animated.View entering={FadeInUp.delay(200).duration(400).springify()}>
      <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder="Drop your take..."
          placeholderTextColor={colors.textTertiary}
          value={text}
          onChangeText={(t) => setText(t.slice(0, MAX_LENGTH))}
          multiline
          maxLength={MAX_LENGTH}
          selectionColor={Brand.orange}
          cursorColor={Brand.orange}
          textAlignVertical="top"
        />

        <View style={styles.footer}>
          <Text
            style={[
              styles.charCount,
              { color: isNearLimit ? Brand.orange : colors.textTertiary },
            ]}
          >
            {charCount}/{MAX_LENGTH}
          </Text>

          <Button
            size="sm"
            onPress={() => onSubmit(text)}
            loading={loading}
            disabled={text.trim().length === 0}
          >
            Submit Take
          </Button>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  input: {
    ...Typography.body,
    minHeight: 120,
    maxHeight: 200,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  charCount: {
    ...Typography.caption,
  },
});
