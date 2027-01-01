import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { tr } from '@/i18n';
import { T } from '@/components/T';
import { colors, radius, space } from '@/theme';

const CHART_HEIGHT = 96;
const BAR_TOP = 4;
/** A zero still shows as a thin line, so it looks different from a day with no data. */
const LOWEST = 3;
const FADED = 0.35;

export type Bar = {
  key: string;
  /** Null when there is nothing logged. */
  value: number | null;
  /** What the caption says when this bar is tapped. */
  note: string;
  /** Draws a line across this bar, for a limit. */
  mark?: number | null;
  strong?: boolean;
};

type Props = {
  bars: Bar[];
  max: number;
  color: string;
  /** Read by VoiceOver, and shown under the chart until a bar is tapped. */
  summary: string;
  /** Words under the chart, spread from left to right. */
  axis: string[];
};

/** One series of bars. Tap a bar to see its value. */
export function Bars({ bars, max, color, summary, axis }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const top = Math.max(1, max);
  const anyStrong = bars.some((bar) => bar.strong);
  const note = bars.find((bar) => bar.key === picked)?.note;
  const fade = (bar: Bar): number => {
    if (picked) return bar.key === picked ? 1 : FADED;
    return anyStrong && !bar.strong ? FADED : 1;
  };
  const height = (value: number): number => Math.max(LOWEST, (value / top) * CHART_HEIGHT);

  return (
    <View style={styles.wrap}>
      <View style={styles.plot}>
        {bars.map((bar) => (
          <Pressable key={bar.key} accessibilityRole="button" accessibilityLabel={tr(bar.note)} onPress={() => setPicked(bar.key === picked ? null : bar.key)} style={styles.slot}>
            {bar.value === null ? null : <View style={[styles.bar, { height: height(bar.value), backgroundColor: color, opacity: fade(bar) }]} />}
            {bar.mark ? <View style={[styles.mark, { bottom: Math.min(CHART_HEIGHT, height(bar.mark)) }]} /> : null}
          </Pressable>
        ))}
      </View>
      <View style={styles.axis}>
        {axis.map((word, index) => (
          <T key={`${word}-${index}`} variant="tiny" color={colors.muted}>
            {word}
          </T>
        ))}
      </View>
      <T variant="small" accessibilityLiveRegion="polite">
        {note ?? summary}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  plot: { flexDirection: 'row', alignItems: 'flex-end', height: CHART_HEIGHT, gap: space.xxs, borderBottomWidth: 1, borderColor: colors.line },
  slot: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { borderTopLeftRadius: BAR_TOP, borderTopRightRadius: BAR_TOP },
  mark: { position: 'absolute', left: 0, right: 0, height: space.xxs, backgroundColor: colors.ink, borderRadius: radius.pill },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
});
