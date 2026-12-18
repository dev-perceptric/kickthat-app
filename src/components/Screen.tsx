import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, size, space } from '@/theme';

type Props = {
  children: ReactNode;
  /** Sticks to the bottom, above the home bar. */
  footer?: ReactNode;
  /** Sits above the scroll area. */
  header?: ReactNode;
  scroll?: boolean;
  /** Leaves room at the bottom for the tab bar and the Urge button. */
  tabs?: boolean;
  style?: StyleProp<ViewStyle>;
  background?: string;
};

const TAB_ROOM = 120;

/** A safe-area page with an optional sticky header and footer. */
export function Screen({ children, footer, header, scroll = true, tabs, style, background = colors.white }: Props) {
  const insets = useSafeAreaInsets();
  const body = [styles.body, tabs && { paddingBottom: TAB_ROOM }, style];
  return (
    <View style={[styles.page, { backgroundColor: background, paddingTop: insets.top }]}>
      {header}
      {scroll ? (
        <ScrollView contentContainerStyle={body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[body, styles.fill]}>{children}</View>
      )}
      {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + space.lg }]}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  body: { paddingHorizontal: space.xl, paddingTop: space.lg, paddingBottom: space.xxl, gap: space.lg, width: '100%', maxWidth: size.maxWidth, alignSelf: 'center' },
  fill: { flex: 1 },
  footer: { paddingHorizontal: space.xl, paddingTop: space.md, gap: space.sm, width: '100%', maxWidth: size.maxWidth, alignSelf: 'center' },
});
