import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  // Navigation
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  // DailyTake tabs
  'flame.fill': 'local-fire-department',
  'list.bullet': 'dynamic-feed',
  'person.2.fill': 'people',
  'person.fill': 'person',
  'person.crop.circle': 'account-circle',
  // Actions
  'camera.fill': 'camera-alt',
  'heart.fill': 'favorite',
  'heart': 'favorite-border',
  'bubble.left.fill': 'chat-bubble',
  'bubble.left': 'chat-bubble-outline',
  'arrow.up.circle.fill': 'arrow-upward',
  'xmark': 'close',
  'xmark.circle.fill': 'cancel',
  'checkmark': 'check',
  'checkmark.circle.fill': 'check-circle',
  'plus': 'add',
  'plus.circle.fill': 'add-circle',
  'magnifyingglass': 'search',
  'gearshape.fill': 'settings',
  'bell.fill': 'notifications',
  'bell': 'notifications-none',
  'ellipsis': 'more-horiz',
  'flag.fill': 'flag',
  'square.and.arrow.up': 'share',
  'crown.fill': 'workspace-premium',
  'lock.fill': 'lock',
  'pencil': 'edit',
  'trash.fill': 'delete',
  'arrow.right': 'arrow-forward',
  'clock.fill': 'schedule',
  'star.fill': 'star',
} as IconMapping;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}

export type { IconSymbolName };
