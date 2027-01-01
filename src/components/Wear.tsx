/* eslint-disable ts-patterns/no-magic-numbers -- a drawing: every number is a share of the pet's size */
import { View, type ViewStyle } from 'react-native';

import type { WearId } from '@/data/wardrobe';
import { colors, radius } from '@/theme';

type Box = { w: number; h: number; top: number; left: number } & ViewStyle;

const LENS = { w: 0.23, h: 0.23, top: 0.36 };

/** The shapes each thing is made of, back to front. */
const shapes = (id: WearId, p: (share: number) => number): Box[] => {
  const cone = (color: string, half: number, h: number, top: number): Box => ({
    w: 0,
    h: 0,
    top,
    left: 0.5 - half,
    borderLeftWidth: p(half),
    borderRightWidth: p(half),
    borderBottomWidth: p(h),
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: color,
  });
  const round = { borderRadius: radius.pill };
  switch (id) {
    case 'beanie':
      return [
        { w: 0.13, h: 0.13, top: -0.06, left: 0.435, backgroundColor: colors.white, borderWidth: p(0.012), borderColor: colors.line, ...round },
        { w: 0.56, h: 0.24, top: 0.03, left: 0.22, backgroundColor: colors.blue, borderTopLeftRadius: p(0.28), borderTopRightRadius: p(0.28) },
        { w: 0.62, h: 0.09, top: 0.24, left: 0.19, backgroundColor: colors.blueInk, ...round },
      ];
    case 'leafHat':
      return [cone(colors.goldEdge, 0.46, 0.28, 0), cone(colors.gold, 0.4, 0.24, 0.015), { w: 0.92, h: 0.035, top: 0.27, left: 0.04, backgroundColor: colors.goldEdge, ...round }];
    case 'partyHat':
      return [
        cone(colors.urge, 0.17, 0.32, -0.08),
        { w: 0.11, h: 0.11, top: -0.14, left: 0.445, backgroundColor: colors.gold, ...round },
        { w: 0.07, h: 0.07, top: 0.07, left: 0.44, backgroundColor: colors.white, ...round },
        { w: 0.07, h: 0.07, top: 0.15, left: 0.52, backgroundColor: colors.blueEdge, ...round },
      ];
    case 'crown':
      return [
        cone(colors.gold, 0.1, 0.2, 0),
        { ...cone(colors.gold, 0.1, 0.17, 0.03), left: 0.25 },
        { ...cone(colors.gold, 0.1, 0.17, 0.03), left: 0.55 },
        { w: 0.5, h: 0.1, top: 0.16, left: 0.25, backgroundColor: colors.gold, borderBottomWidth: p(0.025), borderColor: colors.goldEdge, borderRadius: p(0.02) },
        { w: 0.06, h: 0.06, top: 0.175, left: 0.47, backgroundColor: colors.urge, ...round },
      ];
    case 'glasses':
      return [0.21, 0.56].map((left): Box => ({ ...LENS, left, borderWidth: p(0.03), borderColor: colors.night, backgroundColor: 'rgba(255,255,255,0.25)', ...round })).concat({ w: 0.14, h: 0.03, top: 0.45, left: 0.43, backgroundColor: colors.night });
    case 'shades':
      return [0.19, 0.53].map((left): Box => ({ w: 0.28, h: 0.19, top: 0.38, left, backgroundColor: colors.night, borderBottomLeftRadius: p(0.1), borderBottomRightRadius: p(0.1), borderTopLeftRadius: p(0.03), borderTopRightRadius: p(0.03) })).concat({ w: 0.62, h: 0.04, top: 0.38, left: 0.19, backgroundColor: colors.night });
    case 'bowTie':
      return [
        { w: 0.17, h: 0.14, top: 0.72, left: 0.31, backgroundColor: colors.urge, borderRadius: p(0.04), transform: [{ rotate: '12deg' }] },
        { w: 0.17, h: 0.14, top: 0.72, left: 0.52, backgroundColor: colors.urge, borderRadius: p(0.04), transform: [{ rotate: '-12deg' }] },
        { w: 0.09, h: 0.1, top: 0.74, left: 0.455, backgroundColor: colors.urgeEdge, borderRadius: p(0.03) },
      ];
    case 'scarf':
      return [
        { w: 0.11, h: 0.17, top: 0.7, left: 0.67, backgroundColor: colors.gold, borderBottomWidth: p(0.02), borderColor: colors.goldEdge, borderRadius: p(0.03) },
        { w: 0.8, h: 0.09, top: 0.7, left: 0.1, backgroundColor: colors.gold, borderBottomWidth: p(0.02), borderColor: colors.goldEdge, borderRadius: p(0.03) },
      ];
    case 'medal':
      return [
        { w: 0.07, h: 0.16, top: 0.67, left: 0.41, backgroundColor: colors.blue, transform: [{ rotate: '-24deg' }] },
        { w: 0.07, h: 0.16, top: 0.67, left: 0.52, backgroundColor: colors.blue, transform: [{ rotate: '24deg' }] },
        { w: 0.18, h: 0.18, top: 0.79, left: 0.41, backgroundColor: colors.gold, borderWidth: p(0.025), borderColor: colors.goldEdge, ...round },
      ];
  }
};

/** One thing the pet wears, drawn over its body. */
export function Wear({ id, size }: { id: WearId; size: number }) {
  const p = (share: number) => share * size;
  return shapes(id, p).map(({ w, h, top, left, ...style }, index) => (
    <View key={index} style={[style, { position: 'absolute', width: w ? p(w) : 0, height: h ? p(h) : 0, top: p(top), left: p(left) }]} />
  ));
}
