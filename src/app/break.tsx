import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Input } from '@/components/Input';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { breakDay } from '@/lib/stepdown';
import { useProgress } from '@/lib/useProgress';
import { actions } from '@/store/app';
import { colors, space } from '@/theme';

const SHORT = 21;
const USUAL = 28;
const LENGTHS = [
  { days: USUAL, detail: 'In small studies, brain receptors were back to normal at about 4 weeks.' },
  { days: SHORT, detail: 'Three weeks. Most withdrawal symptoms have faded by then.' },
] as const;

/** A tolerance break from weed: pick a length, then choose what comes next when it ends. */
export default function BreakScreen() {
  const { byId, today } = useProgress();
  const weed = byId('weed');
  const [days, setDays] = useState<number>(USUAL);
  const [writing, setWriting] = useState(false);
  const [rules, setRules] = useState('');
  if (!weed) return null;
  const close = () => router.dismissTo('/');

  if (weed.tbreak && breakDay(weed.tbreak, today).done) {
    return (
      <Screen>
        <T variant="title">{`You did it. ${weed.tbreak.days} days.`}</T>
        <T color={colors.muted}>{"Take a moment to notice what's different. Then pick what comes next. There's no wrong answer."}</T>
        <View style={styles.list}>
          <Option label="Keep going" detail="Your day counter carries on." picked={false} onPress={() => {
            actions.endBreak('weed');
            close();
          }} />
          <Option label="Cut back" detail="Set a daily limit and days off." picked={false} onPress={() => router.replace({ pathname: '/goal/[id]', params: { id: 'weed', cut: '1' } })} />
          <Option label="Go back with my own rules" detail="Write them down now, while your head is clear." picked={writing} onPress={() => setWriting(true)} />
        </View>
        {writing ? (
          <>
            <Input value={rules} onChangeText={setRules} placeholder="Only on weekends. Never before 8 PM." room="tall" autoFocus accessibilityLabel="Your rules" />
            <T variant="small" color={colors.muted}>{"Your tolerance is lower now, so the same amount can feel much stronger. It's safer to start low."}</T>
            <Button
              label="Save my rules"
              disabled={!rules.trim()}
              onPress={() => {
                actions.setRules('weed', rules.trim());
                close();
              }}
            />
          </>
        ) : null}
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <Button
          label={weed.tbreak ? 'Done' : `Start ${days} days`}
          onPress={() => {
            if (!weed.tbreak) actions.startBreak('weed', days);
            close();
          }}
        />
      }>
      <T variant="title">Tolerance break</T>
      {weed.tbreak ? (
        <>
          <T variant="heading">{`Day ${breakDay(weed.tbreak, today).day} of ${weed.tbreak.days}`}</T>
          <T>{"When it's over, you choose what comes next."}</T>
          <Button label="Stop the break" kind="ghost" onPress={() => {
            actions.endBreak('weed');
            close();
          }} />
        </>
      ) : (
        <>
          <T color={colors.muted}>{"A set number of days without weed. At the end, you decide what's next."}</T>
          <Label>How long?</Label>
          <View style={styles.list}>
            {LENGTHS.map((item) => (
              <Option key={item.days} label={`${item.days} days`} detail={item.detail} picked={days === item.days} onPress={() => setDays(item.days)} />
            ))}
          </View>
          <Card tint="blue">
            <T color={colors.blueInk}>{"Days 2 to 6 are often the hardest. Poor sleep, vivid dreams and a short temper are common, and they pass. If you feel really unwell, talk to a doctor."}</T>
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
