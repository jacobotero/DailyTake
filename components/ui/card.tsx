import { View, StyleSheet, type ViewProps, type ViewStyle } from 'react-native';
import { Colors, Radius, Spacing, Shadows } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type CardVariant = 'surface' | 'elevated' | 'outlined';

type CardProps = ViewProps & {
  variant?: CardVariant;
  padding?: keyof typeof Spacing;
  noPadding?: boolean;
};

export function Card({
  variant = 'surface',
  padding = 'lg',
  noPadding = false,
  style,
  children,
  ...props
}: CardProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const variantStyle = getVariantStyle(variant, colors);

  return (
    <View
      style={[
        styles.base,
        variantStyle,
        !noPadding && { padding: Spacing[padding] },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

function getVariantStyle(
  variant: CardVariant,
  colors: typeof Colors.dark,
): ViewStyle {
  switch (variant) {
    case 'surface':
      return {
        backgroundColor: colors.surface,
      };
    case 'elevated':
      return {
        backgroundColor: colors.card,
        ...Shadows.md,
      };
    case 'outlined':
      return {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.border,
      };
  }
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
});
