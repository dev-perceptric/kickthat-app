import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Row, Toggle } from '@/components/Controls';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { useProgress } from '@/lib/useProgress';
import { screenTime } from '@/services/screenTime';
import { actions, useApp, type Blocker } from '@/store/app';
import { colors, space } from '@/theme';

const SCHEDULES = [
  { label: '10 PM to 7 AM', start: '22:00', end: '07:00' },
  { label: '11 PM to 8 AM', start: '23:00', end: '08:00' },
  { label: '9 AM to 5 PM', start: '09:00', end: '17:00' },
] as const;

export default function Block() {
  const blocker = useApp((s) => s.blocker);
  const plus = useApp((s) => s.plus);
  const { focus, wins } = useProgress();
  const stats = screenTime.stats();
  const authorized = blocker.authorized || screenTime.isAuthorized();

  /** Saves the setting here and pushes the new rules to Screen Time. */
  const update = (change: Partial<Blocker>) => {
    actions.setBlocker(change);
    const next = { ...blocker, ...change };
    const subtitle = focus ? `${focus.current} ${focus.dayWord} · ${wins} urges beaten` : 'You can do hard things.';
    screenTime.apply(next, { title: '', subtitle });
  };

  /** Plus-only settings open the paywall for free users. */
  const plusOnly = (change: Partial<Blocker>) => (plus ? update(change) : router.push('/paywall'));

  if (!screenTime.available) {
    return (
      <Screen tabs>
        <T variant="title">Block</T>
        <Card>
          <T>Blocking uses Apple Screen Time, so it works in the iPhone app. Android support is coming.</T>
        </Card>
      </Screen>
    );
  }

  if (!authorized) {
    return (
      <Screen tabs>
        <T variant="title">Block</T>
        <T color={colors.muted}>A pause before the scroll. Breathe first, then decide.</T>
        <Button
          label="Allow Screen Time"
          onPress={async () => {
            const authorized = await screenTime.requestAccess();
            actions.setBlocker({ authorized });
          }}
        />
      </Screen>
    );
  }

  const pick = async () => {
    const count = await screenTime.pickApps();
    if (count !== null) update({ picked: count });
  };

  return (
    <Screen tabs>
      <T variant="title">Block</T>
      <T color={colors.muted}>A pause before the scroll. Breathe first, then decide.</T>

      <Card>
        <Label>Apps and sites</Label>
        <T variant="heading">{blocker.picked > 0 ? `${blocker.picked} picked` : 'None picked yet'}</T>
        <Button label={blocker.picked > 0 ? 'Change apps' : 'Pick apps to block'} kind="secondary" onPress={pick} />
        <T variant="tiny" color={colors.muted}>
          iPhone can block a whole app, not only Reels. Apple keeps your picks private, even from us.
        </T>
      </Card>

      <View style={styles.list}>
        <Label>When you open one</Label>
        <Option
          label="Pause"
          detail={`Breathe first, then open for ${blocker.passMinutes} minutes. Each pass makes the next wait longer.`}
          picked={blocker.mode === 'pause'}
          onPress={() => update({ mode: 'pause' })}
        />
        <Option label="Hard block" detail="No way in. Only a button to close." picked={blocker.mode === 'hard'} onPress={() => plusOnly({ mode: 'hard' })} />
      </View>

      <Card>
        <Row label="Block hours">
          <Toggle label="Block hours" on={blocker.schedule.on} onChange={(on) => plusOnly({ schedule: { ...blocker.schedule, on } })} />
        </Row>
        {blocker.schedule.on ? (
          <View style={styles.list}>
            {SCHEDULES.map((option) => (
              <Option
                key={option.label}
                label={option.label}
                picked={blocker.schedule.start === option.start && blocker.schedule.end === option.end}
                onPress={() => update({ schedule: { on: true, start: option.start, end: option.end } })}
              />
            ))}
          </View>
        ) : (
          <T variant="small" color={colors.muted}>
            Off: picked apps are paused all day.
          </T>
        )}
      </Card>

      <Card>
        <Row label="Adult site filter">
          <Toggle label="Adult site filter" on={blocker.adultFilter} onChange={(adultFilter) => update({ adultFilter })} />
        </Row>
        <T variant="small" color={colors.muted}>
          {"Apple's filter for Safari and other browsers. It also turns off private browsing."}
        </T>
      </Card>

      <Card tint="green">
        <Label>Today</Label>
        <T variant="heading" color={colors.greenInk}>{`${stats.backedOut} times you backed out`}</T>
        <T color={colors.greenInk}>{`${stats.passesToday} passes taken`}</T>
      </Card>

      <Button label="Preview the pause screen" kind="secondary" onPress={() => router.push('/pause')} />
      <T variant="tiny" color={colors.muted}>
        You can always remove Screen Time access in Settings.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
