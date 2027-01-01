import { SymbolView, type AndroidSymbol } from 'expo-symbols';
import type { SFSymbol } from 'sf-symbols-typescript';

import { colors, size } from '@/theme';

/** SF Symbols on iOS, Material Symbols on Android and web. */
const ICONS = {
  eyeSlash: { ios: 'eye.slash.fill', other: 'visibility_off' },
  leaf: { ios: 'leaf.fill', other: 'eco' },
  wineglass: { ios: 'wineglass.fill', other: 'wine_bar' },
  smoke: { ios: 'smoke.fill', other: 'smoking_rooms' },
  phone: { ios: 'iphone', other: 'smartphone' },
  sparkle: { ios: 'sparkles', other: 'auto_awesome' },
  check: { ios: 'checkmark', other: 'check' },
  close: { ios: 'xmark', other: 'close' },
  chevronLeft: { ios: 'chevron.left', other: 'chevron_left' },
  chevronRight: { ios: 'chevron.right', other: 'chevron_right' },
  flame: { ios: 'flame.fill', other: 'local_fire_department' },
  bolt: { ios: 'bolt.fill', other: 'bolt' },
  lock: { ios: 'lock.fill', other: 'lock' },
  shield: { ios: 'shield.fill', other: 'shield' },
  bell: { ios: 'bell.fill', other: 'notifications' },
  heart: { ios: 'heart.fill', other: 'favorite' },
  faceId: { ios: 'faceid', other: 'face' },
  trash: { ios: 'trash', other: 'delete' },
  sun: { ios: 'sun.max.fill', other: 'light_mode' },
  chart: { ios: 'chart.bar.fill', other: 'bar_chart' },
  book: { ios: 'book.fill', other: 'menu_book' },
  person: { ios: 'person.crop.circle.fill', other: 'account_circle' },
  people: { ios: 'person.2.fill', other: 'group' },
  cloud: { ios: 'lock.icloud.fill', other: 'cloud_done' },
  more: { ios: 'ellipsis', other: 'more_horiz' },
  copy: { ios: 'doc.on.doc', other: 'content_copy' },
  plus: { ios: 'plus', other: 'add' },
  minus: { ios: 'minus', other: 'remove' },
  timer: { ios: 'timer', other: 'timer' },
  call: { ios: 'phone.fill', other: 'call' },
  hand: { ios: 'hand.raised.fill', other: 'front_hand' },
  trophy: { ios: 'trophy.fill', other: 'emoji_events' },
  calendar: { ios: 'calendar', other: 'calendar_month' },
  moon: { ios: 'moon.fill', other: 'bedtime' },
  globe: { ios: 'globe', other: 'language' },
  pencil: { ios: 'square.and.pencil', other: 'edit' },
  share: { ios: 'square.and.arrow.up', other: 'share' },
  walk: { ios: 'figure.walk', other: 'directions_walk' },
  restore: { ios: 'arrow.clockwise', other: 'refresh' },
} as const satisfies Record<string, { ios: SFSymbol; other: AndroidSymbol }>;

export type IconName = keyof typeof ICONS;

type Props = { name: IconName; size?: number; color?: string; weight?: 'regular' | 'medium' | 'semibold' | 'bold' };

export function Icon({ name, size: iconSize = size.icon, color = colors.ink, weight = 'semibold' }: Props) {
  const icon = ICONS[name];
  return (
    <SymbolView
      name={{ ios: icon.ios, android: icon.other, web: icon.other }}
      size={iconSize}
      tintColor={color}
      weight={weight}
      style={{ width: iconSize, height: iconSize }}
    />
  );
}
