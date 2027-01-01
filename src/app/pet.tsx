import { Pressable, StyleSheet, View } from 'react-native';

import { tr } from '@/i18n';
import { Label } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { Pet } from '@/components/Pet';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Wear } from '@/components/Wear';
import { countsFor, WARDROBE, type Slot } from '@/data/wardrobe';
import { useNow } from '@/lib/useNow';
import { useOutfit } from '@/lib/useOutfit';
import { useProgress } from '@/lib/useProgress';
import { actions, getState, useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

/** `lift` moves the drawing up by a share of its size, so each thing sits in the middle of its tile. */
const SLOTS: { slot: Slot; label: string; lift: number }[] = [
  { slot: 'head', label: 'Hats', lift: -0.16 },
  { slot: 'face', label: 'Glasses', lift: 0.18 },
  { slot: 'neck', label: 'Around the neck', lift: 0.5 },
];

/** Dress the pet in what they've earned. Tap something to put it on, and tap it again to take it off. */
export default function PetScreen() {
  const { pet, sleepy } = useProgress();
  const owned = useApp((s) => s.wardrobe);
  const on = useOutfit();
  const now = useNow();
  const counts = countsFor(getState(), new Date(now));

  return (
    <Screen>
      <View style={styles.top}>
        <Pet level={pet.level} sleepy={sleepy} />
        <T variant="title" center>{`${pet.name} · level ${pet.level}`}</T>
        <T color={colors.muted} center>
          Everything here is earned by showing up, and a slip never takes it away.
        </T>
      </View>
      {SLOTS.map(({ slot, label, lift }) => (
        <View key={slot} style={styles.section}>
          <Label>{label}</Label>
          <View style={styles.grid}>
            {WARDROBE.filter((item) => item.slot === slot).map((item) => {
              const has = owned.includes(item.id);
              const worn = on.includes(item.id);
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={tr(has ? item.name : `${item.name}, locked. ${item.how}. You have ${Math.min(counts[item.by], item.need)}.`)}
                  accessibilityState={{ selected: worn, disabled: !has }}
                  disabled={!has}
                  onPress={() => actions.wear(slot, worn ? null : item.id)}
                  style={[styles.item, worn && styles.worn]}>
                  <View style={[styles.preview, !has && styles.faded]}>
                    <View style={{ top: -lift * size.petSmall }}>
                      <Wear id={item.id} size={size.petSmall} />
                    </View>
                  </View>
                  <T variant="small" center>
                    {item.name}
                  </T>
                  {has ? (
                    <Icon name="check" color={worn ? colors.green : colors.line} size={size.iconSmall} />
                  ) : (
                    <T variant="tiny" color={colors.muted} center>
                      {`${Math.min(counts[item.by], item.need)} of ${item.how}`}
                    </T>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </Screen>
  );
}

const ITEM_WIDTH = '45%';
const PREVIEW_SHARE = 0.55;
const FADED = 0.35;

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: space.sm },
  section: { gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  item: {
    flexBasis: ITEM_WIDTH,
    flexGrow: 1,
    alignItems: 'center',
    gap: space.xs,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: size.border,
    borderColor: colors.line,
  },
  worn: { borderColor: colors.greenLight, backgroundColor: colors.greenSoft },
  preview: { width: size.petSmall, height: size.petSmall * PREVIEW_SHARE },
  faded: { opacity: FADED },
});
