import {
  TextInput,
  View,
  Text,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  maxLength?: number;
  showCharCount?: boolean;
  containerStyle?: ViewStyle;
};

const AnimatedView = Animated.createAnimatedComponent(View);

export function Input({
  label,
  error,
  maxLength,
  showCharCount = false,
  containerStyle,
  value,
  onFocus,
  onBlur,
  style,
  ...props
}: InputProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const focusAnim = useSharedValue(0);

  const borderAnimStyle = useAnimatedStyle(() => {
    const borderColor = interpolateColor(
      focusAnim.value,
      [0, 1],
      [error ? colors.danger : colors.border, error ? colors.danger : Brand.orange],
    );
    return { borderColor };
  });

  const handleFocus = (e: any) => {
    focusAnim.value = withTiming(1, { duration: 200 });
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    focusAnim.value = withTiming(0, { duration: 200 });
    onBlur?.(e);
  };

  const charCount = value?.length ?? 0;
  const isNearLimit = maxLength ? charCount > maxLength * 0.85 : false;
  const isOverLimit = maxLength ? charCount > maxLength : false;

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      )}
      <AnimatedView
        style={[
          styles.inputWrapper,
          { backgroundColor: colors.surface },
          borderAnimStyle,
        ]}
      >
        <TextInput
          style={[
            styles.input,
            {
              color: colors.text,
            },
            style,
          ]}
          placeholderTextColor={colors.textTertiary}
          value={value}
          maxLength={maxLength}
          onFocus={handleFocus}
          onBlur={handleBlur}
          selectionColor={Brand.orange}
          cursorColor={Brand.orange}
          {...props}
        />
      </AnimatedView>
      <View style={styles.footer}>
        {error ? (
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
        ) : (
          <View />
        )}
        {showCharCount && maxLength && (
          <Text
            style={[
              styles.charCount,
              {
                color: isOverLimit
                  ? colors.danger
                  : isNearLimit
                    ? Brand.orange
                    : colors.textTertiary,
              },
            ]}
          >
            {charCount}/{maxLength}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs,
  },
  label: {
    ...Typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  inputWrapper: {
    borderWidth: 1.5,
    borderRadius: Radius.md,
    borderColor: 'transparent',
  },
  input: {
    ...Typography.body,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    minHeight: 48,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
    minHeight: 18,
  },
  error: {
    ...Typography.caption,
    flex: 1,
  },
  charCount: {
    ...Typography.captionSmall,
  },
});
