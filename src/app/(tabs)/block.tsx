import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Row, Toggle } from '@/components/Controls';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { canTurnOff, startUnlock, type FilterLock } from '@/lib/filterLock';
import { useNow } from '@/lib/useNow';
import { useProgress } from '@/lib/useProgress';
import { askPermission, hasPermission } from '@/services/notifications';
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

  const lock = blocker.filterLock;

  const setFilter = (adultFilter: boolean) => {
    if (adultFilter || canTurnOff(lock, new Date())) {
      update({ adultFilter, filterLock: { ...lock, unlockAt: null } });
      return;
    }
    if (lock.unlockAt) return;
    Alert.alert('The filter is locked', 'You asked us to make this slow on purpose. If you still want it off in 24 hours, you can turn it off then.', [
      { text: 'Keep it on', style: 'cancel' },
      { text: 'Start the 24 hours', onPress: () => update({ filterLock: { on: true, unlockAt: startUnlock(new Date()) } }) },
    ]);
  };

  /** Locking is Plus. Unlocking always follows the same 24-hour wait, with or without Plus. */
  const setLock = (on: boolean) => {
    if (on) plusOnly({ filterLock: { on: true, unlockAt: null } });
    else if (canTurnOff(lock, new Date())) update({ filterLock: { on: false, unlockAt: null } });
    else setFilter(false);
  };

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

      {blocker.mode === 'pause' ? <NotificationCheck /> : null}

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
          <Toggle label="Adult site filter" on={blocker.adultFilter} onChange={setFilter} />
        </Row>
        <T variant="small" color={colors.muted}>
          {"Apple's filter for Safari and other browsers. It also turns off private browsing."}
        </T>
        {blocker.adultFilter ? (
          <>
            <Row label="Lock the filter">
              <Toggle label="Lock the filter" on={lock.on} onChange={setLock} />
            </Row>
            <LockNote lock={lock} onKeep={() => update({ filterLock: { on: true, unlockAt: null } })} />
          </>
        ) : null}
      </Card>

      <Card tint="green">
        <Label>Today</Label>
        <T variant="heading" color={colors.greenInk}>{`${stats.backedOut} times you backed out`}</T>
        <T color={colors.greenInk}>{`${stats.passesToday} passes taken`}</T>
      </Card>

      <Button label="Preview the pause screen" kind="secondary" onPress={() => router.push({ pathname: '/pause', params: { preview: '1' } })} />
      <T variant="tiny" color={colors.muted}>
        You can always remove Screen Time access in Settings.
      </T>
    </Screen>
  );
}

/** On iOS before 26.5, "Breathe to open" works through a notification, so it needs permission. */
function NotificationCheck() {
  const now = useNow();
  const [allowed, setAllowed] = useState(true);
  useEffect(() => {
    hasPermission().then(setAllowed, () => undefined);
  }, [now]);
  if (allowed) return null;
  return (
    <Card tint="gold">
      <T variant="heading">Turn on notifications</T>
      <T>{'On some iPhones, "Breathe to open" sends a notification that opens the pause screen. Without it, the button may seem to do nothing.'}</T>
      <Button
        label="Turn on"
        kind="secondary"
        onPress={async () => {
          const ok = await askPermission();
          setAllowed(ok);
          if (!ok) Linking.openSettings();
        }}
      />
    </Card>
  );
}

function LockNote({ lock, onKeep }: { lock: FilterLock; onKeep: () => void }) {
  const now = useNow();
  if (!lock.on || !lock.unlockAt) {
    return (
      <T variant="small" color={colors.muted}>
        {lock.on ? 'Locked. Turning the filter off takes 24 hours.' : 'Adds a 24-hour wait before the filter can be turned off, so a hard moment has time to pass.'}
      </T>
    );
  }
  const open = canTurnOff(lock, new Date(now));
  const when = new Date(lock.unlockAt).toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' });
  return (
    <>
      <T variant="small" color={colors.muted}>
        {open ? 'The wait is over. You can turn the filter off now, or keep it locked.' : `You can turn it off ${when}. Changed your mind?`}
      </T>
      <Button label="Keep it locked" kind="secondary" onPress={onKeep} />
    </>
  );
}

const styles = StyleSheet.create({ list: { gap: space.md } });
