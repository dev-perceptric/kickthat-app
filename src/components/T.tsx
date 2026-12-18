import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, size, type as typeScale, type TypeVariant } from '@/theme';

export type TProps = TextProps & { variant?: TypeVariant; color?: string; center?: boolean };

/** Big styles stop growing at 140% so they still fit; body text follows Dynamic Type fully. */
const CAPPED: ReadonlySet<TypeVariant> = new Set(['hero', 'big', 'title', 'button', 'label']);

export function T({ variant = 'body', color = colors.ink, center, style, ...rest }: TProps) {
  return (
    <Text
      maxFontSizeMultiplier={CAPPED.has(variant) ? size.maxText : undefined}
      style={[typeScale[variant], { color }, center && styles.center, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
