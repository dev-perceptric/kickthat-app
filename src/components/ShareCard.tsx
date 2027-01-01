import type { ComponentRef, Ref } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, size, space } from '@/theme';
import { Pet } from './Pet';
import { T } from './T';

export type CardShape = 'story' | 'square';
const RATIOS: Record<CardShape, number> = { story: 0.5625, square: 1 };

type Props = { ref?: Ref<ComponentRef<typeof View>>; shape: CardShape; big: string; line: string; habit?: string; level: number };

/** The picture people can share. It never names a habit unless they chose that. */
export function ShareCard({ ref, shape, big, line, habit, level }: Props) {
  return (
    <View ref={ref} collapsable={false} style={[styles.card, { aspectRatio: RATIOS[shape] }]}>
      <Pet level={level} />
      <T variant="hero" color={colors.greenInk} center>
        {big}
      </T>
      <T variant="heading" color={colors.greenInk} center>
        {line}
      </T>
      {habit ? (
        <View style={styles.pill}>
          <T variant="option" color={colors.greenInk}>
            {habit}
          </T>
        </View>
      ) : null}
      <T variant="label" color={colors.greenInk}>
        KickThat
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center', gap: space.md, padding: space.xl },
  pill: { paddingHorizontal: space.lg, paddingVertical: space.sm, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: size.border, borderColor: colors.greenLight },
});
