import { useState } from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { Brand, Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

type AvatarProps = {
  uri?: string | null;
  name?: string;
  size?: AvatarSize;
  showOnline?: boolean;
  style?: ViewStyle;
};

const SIZES: Record<AvatarSize, number> = {
  xs: 28,
  sm: 36,
  md: 44,
  lg: 56,
  xl: 80,
};

const FONT_SIZES: Record<AvatarSize, number> = {
  xs: 11,
  sm: 14,
  md: 17,
  lg: 22,
  xl: 30,
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function Avatar({
  uri,
  name = '?',
  size = 'md',
  showOnline = false,
  style,
}: AvatarProps) {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const dimension = SIZES[size];
  const fontSize = FONT_SIZES[size];
  const [imgError, setImgError] = useState(false);

  const containerStyle: ViewStyle = {
    width: dimension,
    height: dimension,
    borderRadius: dimension / 2,
  };

  const onlineDotSize = Math.max(dimension * 0.25, 10);

  return (
    <View style={[containerStyle, styles.container, style]}>
      {uri && !imgError ? (
        <Image
          source={{ uri }}
          style={[containerStyle, styles.image]}
          contentFit="cover"
          transition={200}
          onError={() => setImgError(true)}
        />
      ) : (
        <View
          style={[
            containerStyle,
            styles.fallback,
            { backgroundColor: Brand.orangeMuted },
          ]}
        >
          <Text
            style={[
              styles.initials,
              { fontSize, color: Brand.orange },
            ]}
          >
            {getInitials(name)}
          </Text>
        </View>
      )}
      {showOnline && (
        <View
          style={[
            styles.onlineDot,
            {
              width: onlineDotSize,
              height: onlineDotSize,
              borderRadius: onlineDotSize / 2,
              borderColor: colors.background,
              backgroundColor: colors.success,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    overflow: 'hidden',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: '700',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
  },
});
