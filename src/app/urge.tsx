import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { tr } from '@/i18n';
import { AskBuddy } from '@/components/AskBuddy';
import { Breath } from '@/components/Breath';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { Option } from '@/components/Option';
import { Pet } from '@/components/Pet';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { HABITS, TRIGGERS, type HabitId } from '@/data/habits';
import { ACTIONS, EMERGENCY_SIGNS, HELPERS, THOUGHTS } from '@/data/support';
import { useNeedsDoctor } from '@/lib/onboarding';
import { useProgress } from '@/lib/useProgress';
import { coachReady } from '@/services/coach';
import { actions, useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

type Phase = 'pick' | 'breathe' | 'think' | 'do' | 'won';

const SECONDS_PER_MINUTE = 60;
const TWO_DIGITS = 2;
const TICK_MS = 1000;

const clock = (seconds: number): string =>
  `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${String(seconds % SECONDS_PER_MINUTE).padStart(TWO_DIGITS, '0')}`;

/** The Urge flow: pick, breathe with a timer, check the thought, do something, then log the result. Free forever. */
export default function Urge() {
  const habits = useApp((s) => s.habits);
  const why = useApp((s) => s.why);
  const faith = useApp((s) => s.faith);
  const coachOn = useApp((s) => s.coach.on);
  const slips = useApp((s) => s.slips);
  const progress = useProgress();
  const [habit, setHabit] = useState<HabitId | null>(habits.length === 1 ? (habits[0]?.id ?? null) : null);
  const [phase, setPhase] = useState<Phase>(habit ? 'breathe' : 'pick');
  const [left, setLeft] = useState(habit ? HABITS[habit].urgeSeconds : 0);
  const [startedAt] = useState(() => Date.now());
  const [thought, setThought] = useState<number | null>(null);
  const [trigger, setTrigger] = useState<string>();
  const [helped, setHelped] = useState<string>();

  useEffect(() => {
    if (phase !== 'breathe' || left <= 0) return;
    const timer = setTimeout(() => setLeft(left - 1), TICK_MS);
    return () => clearTimeout(timer);
  }, [phase, left]);

  useEffect(() => {
    if (phase === 'breathe' && left === 0) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [phase, left]);

  const cutting = habits.find((item) => item.id === habit)?.goal === 'cutback';
  const gated = useNeedsDoctor(habit ?? undefined);
  /** What they said they'd do next time, from their latest slip. */
  const ownPlan = slips.find((slip) => slip.habit === habit && slip.change)?.change;

  const choose = (id: HabitId) => {
    setHabit(id);
    setLeft(HABITS[id].urgeSeconds);
    setPhase('breathe');
  };

  const seconds = () => Math.round((Date.now() - startedAt) / TICK_MS);

  const won = () => {
    if (habit) actions.logUrge({ habit, outcome: 'won', seconds: seconds() });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPhase('won');
  };

  const finish = () => {
    if (trigger || helped) actions.noteLastUrge({ trigger, helped });
    router.back();
  };

  const slipped = () => {
    if (cutting) {
      router.replace({ pathname: '/log', params: { habit: habit ?? '' } });
      return;
    }
    if (habit) actions.logUrge({ habit, outcome: 'slip', seconds: seconds() });
    router.replace({ pathname: '/slip', params: { habit: habit ?? '' } });
  };

  const slipButton = <Button label={cutting ? 'Log it' : 'I slipped'} kind="ghost" onPress={slipped} />;

  const close = (
    <Pressable accessibilityRole="button" accessibilityLabel={tr('Close')} hitSlop={space.md} onPress={() => router.back()} style={styles.close}>
      <Icon name="close" color={colors.faint} size={size.icon} weight="bold" />
    </Pressable>
  );

  if (phase === 'pick') {
    return (
      <Screen header={close}>
        <T variant="title">{"What's the urge?"}</T>
        <View style={styles.list}>
          {habits.map((item) => (
            <Option key={item.id} label={item.name || HABITS[item.id].label} icon={HABITS[item.id].icon} picked={false} onPress={() => choose(item.id)} />
          ))}
        </View>
      </Screen>
    );
  }

  if (phase === 'breathe') {
    return (
      <Screen
        header={close}
        footer={
          <>
            <Button label={left > 0 ? 'Next' : 'The wave passed'} onPress={() => setPhase('think')} />
            {slipButton}
          </>
        }>
        <T variant="title" center>
          Ride the wave
        </T>
        <Breath running />
        <T variant="big" color={colors.greenInk} center accessibilityLabel={`${left} seconds left`}>
          {clock(left)}
        </T>
        {gated ? (
          <Card tint="streak">
            <T variant="heading">Feeling shaky, sweaty or sick?</T>
            <T>{"That can be withdrawal, and it needs a doctor today. Please don't try to push through it alone."}</T>
            <T variant="small">{EMERGENCY_SIGNS}</T>
          </Card>
        ) : null}
        <AskBuddy />
        {why ? (
          <Card tint="green">
            <Label color={colors.greenInk}>Your why</Label>
            <T variant="heading" color={colors.greenInk} raw>
              {why}
            </T>
          </Card>
        ) : null}
        <T color={colors.muted} center>
          Urges rise and fall like a wave. This one will pass too.
        </T>
        <Button label="Let a voice guide me" kind="secondary" onPress={() => router.push({ pathname: '/listen/[id]', params: { id: 'wave' } })} />
        {coachReady && coachOn ? <Button label="Talk to the coach" kind="secondary" onPress={() => router.push('/coach')} /> : null}
        {faith ? <Button label="Pray first" kind="ghost" onPress={() => router.push({ pathname: '/faith', params: { moment: 'urge' } })} /> : null}
      </Screen>
    );
  }

  if (phase === 'think') {
    const reply = thought === null ? null : THOUGHTS[thought];
    return (
      <Screen header={close} footer={<Button label="Next" onPress={() => setPhase('do')} />}>
        <T variant="title">What is your brain telling you?</T>
        <View style={styles.list}>
          {THOUGHTS.map((item, index) => (
            <Option key={item.thought} label={`"${item.thought}"`} picked={thought === index} onPress={() => setThought(index)} />
          ))}
        </View>
        {reply ? (
          <Card tint="blue">
            <T color={colors.blueInk}>{reply.reply}</T>
          </Card>
        ) : null}
        <T color={colors.muted}>If you give in, how will you feel in an hour? Tomorrow morning?</T>
      </Screen>
    );
  }

  if (phase === 'do') {
    const list = [...(habit ? ACTIONS[habit] : []), ...ACTIONS.any];
    return (
      <Screen
        header={close}
        footer={
          <>
            <Button label="Yes, it passed" onPress={won} />
            <Button label="Not yet, breathe again" kind="secondary" onPress={() => {
              setLeft(habit ? HABITS[habit].urgeSeconds : 0);
              setPhase('breathe');
            }} />
            {slipButton}
          </>
        }>
        <T variant="title">Do one of these now</T>
        {ownPlan ? (
          <Card tint="green">
            <Label color={colors.greenInk}>Your own plan</Label>
            <T variant="heading" color={colors.greenInk}>
              {ownPlan}
            </T>
          </Card>
        ) : null}
        <Card>
          {list.map((item) => (
            <T key={item} variant="option" style={styles.action}>
              {`•  ${item}`}
            </T>
          ))}
        </Card>
        <T variant="heading">Did the urge pass?</T>
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label="Done" onPress={finish} />}>
      <View style={styles.center}>
        <Pet level={progress.pet.level} size={size.petSmall} />
        <T variant="title" center>
          You beat it.
        </T>
        <T color={colors.muted} center>
          {`That's ${progress.wins} ${progress.wins === 1 ? 'urge' : 'urges'} beaten. Your pet grew a little.`}
        </T>
      </View>
      <Label>What set it off? (optional)</Label>
      <Chips items={TRIGGERS} picked={trigger} onPick={setTrigger} />
      <Label>What helped? (optional)</Label>
      <Chips items={HELPERS} picked={helped} onPick={setHelped} />
    </Screen>
  );
}

function Chips({ items, picked, onPick }: { items: readonly string[]; picked: string | undefined; onPick: (item: string | undefined) => void }) {
  return (
    <View style={styles.chips}>
      {items.map((item) => (
        <Pressable
          key={item}
          accessibilityRole="radio"
          accessibilityState={{ checked: picked === item }}
          onPress={() => onPick(picked === item ? undefined : item)}
          style={[styles.chip, picked === item && styles.chipOn]}>
          <T variant="small" color={picked === item ? colors.greenInk : colors.ink}>
            {item}
          </T>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { paddingHorizontal: space.md, height: size.chip, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.line, justifyContent: 'center' },
  chipOn: { borderColor: colors.greenLight, backgroundColor: colors.greenSoft },
  close: { alignSelf: 'flex-end', paddingHorizontal: space.xl, paddingTop: space.md },
  list: { gap: space.md },
  action: { paddingVertical: space.xs },
  center: { alignItems: 'center', justifyContent: 'center', gap: space.lg },
});
