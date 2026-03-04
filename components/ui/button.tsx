import { forwardRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Brand, Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = PressableProps & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
};

const SPRING_CONFIG = { damping: 15, stiffness: 400, mass: 0.4 };

export const Button = forwardRef<React.ComponentRef<typeof Pressable>, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      children,
      disabled,
      onPressIn,
      onPressOut,
      style,
      ...props
    },
    ref,
  ) {
    const colorScheme = useColorScheme() ?? 'dark';
    const colors = Colors[colorScheme];
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    const handlePressIn = (e: any) => {
      scale.value = withSpring(0.96, SPRING_CONFIG);
      if (process.env.EXPO_OS === 'ios') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onPressIn?.(e);
    };

    const handlePressOut = (e: any) => {
      scale.value = withSpring(1, SPRING_CONFIG);
      onPressOut?.(e);
    };

    const isDisabled = disabled || loading;

    const containerStyles: ViewStyle[] = [
      styles.base,
      sizeStyles[size],
      getVariantStyle(variant, colors),
      isDisabled && styles.disabled,
    ].filter(Boolean) as ViewStyle[];

    const textStyles: TextStyle[] = [
      styles.label,
      sizeTextStyles[size],
      getVariantTextStyle(variant, colors),
      isDisabled && styles.disabledText,
    ].filter(Boolean) as TextStyle[];

    return (
      <AnimatedPressable
        ref={ref}
        style={[animatedStyle, ...containerStyles, style as ViewStyle]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        {...props}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={variant === 'primary' ? '#fff' : Brand.orange}
          />
        ) : (
          <>
            {icon}
            <Text style={textStyles}>
              {children}
            </Text>
          </>
        )}
      </AnimatedPressable>
    );
  },
);

function getVariantStyle(variant: ButtonVariant, colors: typeof Colors.dark): ViewStyle {
  switch (variant) {
    case 'primary':
      return {
        backgroundColor: Brand.orange,
      };
    case 'secondary':
      return {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: colors.border,
      };
    case 'ghost':
      return {
        backgroundColor: 'transparent',
      };
    case 'danger':
      return {
        backgroundColor: colors.danger,
      };
  }
}

function getVariantTextStyle(variant: ButtonVariant, colors: typeof Colors.dark): TextStyle {
  switch (variant) {
    case 'primary':
      return { color: '#FFFFFF' };
    case 'secondary':
      return { color: colors.text };
    case 'ghost':
      return { color: Brand.orange };
    case 'danger':
      return { color: '#FFFFFF' };
  }
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.lg,
  },
  disabled: {
    opacity: 0.45,
  },
  disabledText: {
    opacity: 0.7,
  },
  label: {
    fontWeight: '600',
  },
});

const sizeStyles = StyleSheet.create({
  sm: {
    height: 36,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.sm,
  },
  md: {
    height: 48,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.md,
  },
  lg: {
    height: 56,
    paddingHorizontal: Spacing['2xl'],
    borderRadius: Radius.lg,
  },
});

const sizeTextStyles = StyleSheet.create({
  sm: {
    ...Typography.subhead,
    fontWeight: '600',
  },
  md: {
    ...Typography.body,
    fontWeight: '600',
  },
  lg: {
    ...Typography.headline,
    fontWeight: '700',
  },
});
