import { Platform } from 'react-native';

/**
 * DailyTake "Ember Noir" Design System
 *
 * Dark-first palette where deep charcoal surfaces meet molten orange accents.
 * Typography is bold and slightly oversized — Gen Z punch with editorial clarity.
 */

export const Brand = {
  orange: '#FF6B35',
  orangeLight: '#FF8A5C',
  orangeDark: '#E55A25',
  orangeMuted: 'rgba(255, 107, 53, 0.15)',
  orangeGlow: 'rgba(255, 107, 53, 0.4)',
} as const;

export const Colors = {
  light: {
    text: '#11181C',
    textSecondary: '#687076',
    textTertiary: '#9BA1A6',
    background: '#F8F8F8',
    surface: '#FFFFFF',
    card: '#F0F0F0',
    border: '#E0E0E0',
    borderLight: '#EBEBEB',
    tint: Brand.orange,
    icon: '#687076',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: Brand.orange,
    tabBar: '#FFFFFF',
    tabBarBorder: '#E0E0E0',
    danger: '#EF4444',
    success: '#22C55E',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
  dark: {
    text: '#F5F5F5',
    textSecondary: '#A0A0A0',
    textTertiary: '#666666',
    background: '#0D0D0D',
    surface: '#1A1A1A',
    card: '#242424',
    border: '#333333',
    borderLight: '#2A2A2A',
    tint: Brand.orange,
    icon: '#888888',
    tabIconDefault: '#555555',
    tabIconSelected: Brand.orange,
    tabBar: '#141414',
    tabBarBorder: '#222222',
    danger: '#EF4444',
    success: '#22C55E',
    overlay: 'rgba(0, 0, 0, 0.7)',
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
} as const;

export const Typography = {
  largeTitle: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '800' as const,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  title2: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
  },
  title3: {
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '600' as const,
  },
  headline: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  callout: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '400' as const,
  },
  subhead: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '400' as const,
  },
  footnote: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
    letterSpacing: 0.3,
  },
  captionSmall: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500' as const,
    letterSpacing: 0.4,
  },
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: {
    shadowColor: Brand.orange,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;
