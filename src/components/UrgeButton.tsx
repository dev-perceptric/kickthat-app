import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Raised } from './Raised';
import { T } from './T';

const FROM_BOTTOM = 96;

/** The round red Urge button that floats above the tab bar on every tab. Free forever. People with no habit don't need it. */
export function UrgeButton() {
  const hasHabit = useApp((s) => s.habits.length > 0);
  if (!hasHabit) return null;
  return (
    <Raised
      accessibilityRole="button"
      accessibilityLabel="Urge"
      accessibilityHint="Opens help to ride out an urge"
      onPress={() => router.push('/urge')}
      color={colors.urge}
      edgeColor={colors.urgeEdge}
      radius={radius.pill}
      style={styles.spot}
      faceStyle={styles.face}>
      <Icon name="bolt" color={colors.white} size={size.icon} weight="bold" />
      <T variant="label" color={colors.white}>
        Urge
      </T>
    </Raised>
  );
}

const styles = StyleSheet.create({
  spot: { position: 'absolute', right: space.xl, bottom: FROM_BOTTOM },
  face: { height: size.urge, paddingHorizontal: space.xl, flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
