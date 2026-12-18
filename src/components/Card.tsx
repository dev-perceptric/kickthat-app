import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, edge, radius, size, space } from '@/theme';
import { T } from './T';

type Props = { children: ReactNode; style?: StyleProp<ViewStyle>; tint?: 'white' | 'green' | 'gold' | 'blue' | 'streak' };

const TINTS = {
  white: { bg: colors.white, border: colors.line },
  green: { bg: colors.greenSoft, border: colors.greenLight },
  gold: { bg: colors.streakSoft, border: colors.gold },
  blue: { bg: colors.blueSoft, border: colors.blueEdge },
  streak: { bg: colors.streakSoft, border: colors.streak },
} as const;

/** A flat card with a 2px border and a 2px bottom edge. */
export function Card({ children, style, tint = 'white' }: Props) {
  const look = TINTS[tint];
  return <View style={[styles.card, { backgroundColor: look.bg, borderColor: look.border }, style]}>{children}</View>;
}

export function Label({ children, color = colors.muted }: { children: string; color?: string }) {
  return (
    <T variant="label" color={color}>
      {children}
    </T>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: size.border,
    borderBottomWidth: size.border + edge.card,
    padding: space.lg,
    gap: space.sm,
  },
});
