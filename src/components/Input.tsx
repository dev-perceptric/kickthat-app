import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { tr } from '@/i18n';
import { colors, radius, size, space, type } from '@/theme';

const TALL = 120;
const TALLER = 220;

type Props = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  /** How much room the box starts with. */
  room?: 'line' | 'tall' | 'taller';
};

const HEIGHTS = { line: size.input, tall: TALL, taller: TALLER } as const;

/** A text box in the app's style. */
export function Input({ room = 'line', ...props }: Props) {
  return (
    <TextInput
      {...props}
      placeholder={props.placeholder && tr(props.placeholder)}
      accessibilityLabel={props.accessibilityLabel && tr(props.accessibilityLabel)}
      multiline={room !== 'line'}
      placeholderTextColor={colors.faint}
      style={[styles.input, { minHeight: HEIGHTS[room] }, room !== 'line' && styles.top]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    ...type.body,
    color: colors.ink,
    borderRadius: radius.md,
    borderWidth: size.border,
    borderColor: colors.line,
    backgroundColor: colors.snow,
    paddingHorizontal: space.lg,
  },
  top: { paddingVertical: space.lg, textAlignVertical: 'top' },
});
