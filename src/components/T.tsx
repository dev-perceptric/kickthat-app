import { Children, type ReactNode } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';

import { tr } from '@/i18n';
import { colors, size, type as typeScale, type TypeVariant } from '@/theme';

/** `raw` is for words people wrote themselves, which must never be translated. */
export type TProps = TextProps & { variant?: TypeVariant; color?: string; center?: boolean; raw?: boolean };

/** Big styles stop growing at 140% so they still fit; body text follows Dynamic Type fully. */
const CAPPED: ReadonlySet<TypeVariant> = new Set(['hero', 'big', 'title', 'button', 'label']);

const isWords = (child: ReactNode): child is string | number => typeof child === 'string' || typeof child === 'number';

const translated = (children: ReactNode): ReactNode => {
  const list = Children.toArray(children);
  if (list.every(isWords)) return tr(list.join(''));
  return list.map((child) => (typeof child === 'string' ? tr(child) : child));
};

export function T({ variant = 'body', color = colors.ink, center, raw, style, children, accessibilityLabel, ...rest }: TProps) {
  return (
    <Text
      maxFontSizeMultiplier={CAPPED.has(variant) ? size.maxText : undefined}
      style={[typeScale[variant], { color }, center && styles.center, style]}
      accessibilityLabel={accessibilityLabel && tr(accessibilityLabel)}
      {...rest}>
      {raw ? children : translated(children)}
    </Text>
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
