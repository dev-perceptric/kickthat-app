import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { locale } from '@/i18n';
import { showAlert } from '@/i18n/alert';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Row, Toggle } from '@/components/Controls';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { hourLabel } from '@/lib/insights';
import { canTurnOff, startUnlock, type FilterLock } from '@/lib/filterLock';
import { useNow } from '@/lib/useNow';
import { todayKey } from '@/lib/dates';
import { balance } from '@/lib/earn';
import { useBlocker } from '@/lib/useBlocker';
import { askPermission, hasPermission } from '@/services/notifications';
import { screenTime } from '@/services/screenTime';
import { Stepper } from '@/components/Stepper';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';

const SCHEDULES = [
  { label: '10 PM to 7 AM', start: '22:00', end: '07:00' },
  { label: '11 PM to 8 AM', start: '23:00', end: '08:00' },
  { label: '9 AM to 5 PM', start: '09:00', end: '17:00' },
] as const;

const LIMIT_STEP = 15;
const LIMIT_MOST = 180;

const hourName = (time: string): string => hourLabel(Number(time.split(':')[0]));

export default function Block() {
  const blocker = useApp((s) => s.blocker);
  const earn = useApp((s) => s.earn);
  const focusUntil = useApp((s) => s.focusUntil);
  const { update, plusOnly } = useBlocker();
  const stats = screenTime.stats();
  const authorized = blocker.authorized || screenTime.isAuthorized();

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
  const limit = blocker.dailyLimit;

  const setFilter = (adultFilter: boolean) => {
    if (adultFilter || canTurnOff(lock, new Date())) {
      update({ adultFilter, filterLock: { ...lock, unlockAt: null } });
      return;
    }
    if (lock.unlockAt) return;
    showAlert('The filter is locked', 'You asked us to make this slow on purpose. If you still want it off in 24 hours, you can turn it off then.', [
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

      <Card tint="green">
        <Label color={colors.greenInk}>Focus</Label>
        <T variant="heading" color={colors.greenInk}>
          {focusUntil ? `On until ${new Date(focusUntil).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' })}` : 'Block your apps now'}
        </T>
        <T color={colors.greenInk}>{focusUntil ? 'Your apps open again on their own.' : 'Pick 15 minutes to 2 hours, with no way to end early.'}</T>
        <Button label={focusUntil ? 'See the countdown' : 'Start a focus session'} onPress={() => router.push('/focus')} />
      </Card>

      <Card>
        <Label>Apps and sites</Label>
        <T variant="heading">{blocker.picked > 0 ? `${blocker.picked} picked` : 'None picked yet'}</T>
        <Button label={blocker.picked > 0 ? 'Change apps' : 'Pick apps to block'} kind="secondary" disabled={focusUntil !== null} onPress={pick} />
        <T variant="tiny" color={colors.muted}>
          iPhone can block a whole app, not only Reels. Apple keeps your picks private, even from us.
        </T>
      </Card>

      {blocker.mode !== 'hard' ? <NotificationCheck /> : null}

      <View style={styles.list}>
        <Label>When you open one</Label>
        <Option
          label="Pause"
          detail={`Breathe first, then open for ${blocker.passMinutes} minutes. Each pass makes the next wait longer.`}
          picked={blocker.mode === 'pause'}
          onPress={() => update({ mode: 'pause' })}
        />
        <Option label="Earn your scroll" detail="Do something good first, then spend the minutes you earned." picked={blocker.mode === 'earn'} onPress={() => plusOnly({ mode: 'earn' })} />
        {blocker.mode === 'earn' ? <Button label={`${balance(earn, todayKey())} min left · earn more`} kind="ghost" onPress={() => router.push('/earn')} /> : null}
        <Option label="Hard block" detail="No way in. Only a button to close." picked={blocker.mode === 'hard'} onPress={() => plusOnly({ mode: 'hard' })} />
      </View>

      <Card>
        <Row label="Block hours">
          <Toggle label="Block hours" on={blocker.schedule.on} onChange={(on) => (on ? plusOnly : update)({ schedule: { ...blocker.schedule, on } })} />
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
            {SCHEDULES.some((option) => blocker.schedule.start === option.start && blocker.schedule.end === option.end) ? null : (
              <Option label={`${hourName(blocker.schedule.start)} to ${hourName(blocker.schedule.end)}`} detail="Your hard hours, from Insights" picked onPress={() => undefined} />
            )}
          </View>
        ) : (
          <T variant="small" color={colors.muted}>
            Off: picked apps are paused all day.
          </T>
        )}
      </Card>

      <Card>
        <Row label="Daily limit">
          <Toggle label="Daily limit" on={limit.on} onChange={(on) => (on ? plusOnly : update)({ dailyLimit: { ...limit, on } })} />
        </Row>
        {limit.on ? (
          <Stepper
            label="All picked apps"
            value={`${limit.minutes} min`}
            onLess={limit.minutes > LIMIT_STEP ? () => update({ dailyLimit: { on: true, minutes: limit.minutes - LIMIT_STEP } }) : undefined}
            onMore={limit.minutes < LIMIT_MOST ? () => update({ dailyLimit: { on: true, minutes: limit.minutes + LIMIT_STEP } }) : undefined}
          />
        ) : null}
        <T variant="small" color={colors.muted}>
          {stats.limitHit === 1
            ? 'You reached your limit today. Changes here start tomorrow.'
            : 'At the limit, your picked apps are blocked until midnight. Changing it starts the count again.'}
        </T>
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
  const when = new Date(lock.unlockAt).toLocaleString(locale(), { weekday: 'long', hour: 'numeric', minute: '2-digit' });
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
