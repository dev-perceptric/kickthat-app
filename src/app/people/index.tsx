import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Row, Toggle } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { TurnOn } from '@/components/TurnOn';
import { showCode } from '@/lib/codes';
import { confirm } from '@/lib/confirm';
import { isUnder18 } from '@/lib/onboarding';
import { buddyLine, pingLine } from '@/lib/peopleText';
import { sharedStatus } from '@/lib/share';
import { useAction } from '@/lib/useAction';
import { useLive } from '@/lib/useLive';
import { useNow } from '@/lib/useNow';
import { useProgress } from '@/lib/useProgress';
import { blockPerson, inviteBuddy, refreshPeople, removeBuddy, sendStatus, shareCode, turnOff, usePeople } from '@/services/people';
import { askPermission, hasPermission } from '@/services/notifications';
import { actions, useApp } from '@/store/app';
import { colors, size, space } from '@/theme';

const MAX_BUDDIES = 3;

/** Buddies and groups in one place. */
export default function PeopleScreen() {
  const on = useApp((s) => s.online.on);
  const { error } = usePeople();
  return (
    <Screen>
      <T variant="title">{"You don't have to do this alone"}</T>
      {on ? (
        <Everyone />
      ) : (
        <>
          {error ? <T color={colors.streakInk}>{error}</T> : null}
          <T color={colors.muted}>A buddy can cheer you on and answer when an urge hits. A group is a small, private circle you invite people to.</T>
          <TurnOn />
        </>
      )}
    </Screen>
  );
}

function Everyone() {
  const { people, error: loadError } = usePeople();
  const age = useApp((s) => s.age);
  const now = useNow();
  const { busy, error, run } = useAction();
  useLive(refreshPeople);
  const invite = people?.invite;

  const inviteNow = () =>
    run(async () => {
      const code = await inviteBuddy();
      // The code is on screen either way, so a closed or missing share sheet is fine.
      await shareCode(code, 'buddy').catch(() => undefined);
    });

  return (
    <>
      {error ?? loadError ? <T color={colors.streakInk}>{error ?? loadError}</T> : null}
      {!people && !loadError ? <T color={colors.muted}>Loading...</T> : null}

      <Label>Buddies</Label>
      {people?.buddies.map((buddy) => {
        const last = buddy.pings[0];
        return (
          <Link key={buddy.id} title={buddy.name} onPress={() => router.push({ pathname: '/people/buddy/[id]', params: { id: buddy.id } })}>
            <T color={colors.muted}>{buddyLine(buddy)}</T>
            {last ? <T variant="small">{pingLine(last, buddy.name, now)}</T> : null}
          </Link>
        );
      })}
      {invite ? (
        <Card tint="blue">
          <Label color={colors.blueInk}>Waiting for your buddy</Label>
          <T variant="big" color={colors.blueInk} selectable>
            {showCode(invite.code)}
          </T>
          <T>Send them this code. It works once, for 7 days.</T>
          <Button label="Send code" icon="share" onPress={() => shareCode(invite.code, 'buddy').catch(() => undefined)} />
          <Button label="Take it back" kind="ghost" onPress={() => run(() => removeBuddy(invite.id))} />
        </Card>
      ) : people && people.buddies.length < MAX_BUDDIES ? (
        <>
          {people.buddies.length === 0 ? <T color={colors.muted}>Pick someone you trust. They can get the app just to support you.</T> : null}
          <Button label="Invite a buddy" icon="plus" disabled={busy} onPress={inviteNow} />
        </>
      ) : null}

      {isUnder18(age) ? null : (
        <>
          <Label>Groups</Label>
          {people?.groups.map((group) => (
            <Link key={group.id} title={group.name} onPress={() => router.push({ pathname: '/people/group/[id]', params: { id: group.id } })}>
              <T color={colors.muted}>{`${group.members.length} ${group.members.length === 1 ? 'person' : 'people'}`}</T>
            </Link>
          ))}
          <Button label="Start a group" kind="secondary" onPress={() => router.push('/people/group/new')} />
        </>
      )}
      <Button label="Join with a code" kind="secondary" onPress={() => router.push('/people/join')} />

      <Sharing />

      {people && people.blocked.length > 0 ? (
        <>
          <Label>Blocked</Label>
          <Card>
            {people.blocked.map((person) => (
              <Row key={person.id} label={person.name} value="Unblock" onPress={() => run(() => blockPerson(person.id, false))} />
            ))}
          </Card>
        </>
      ) : null}
      <Button
        label="Turn off and delete"
        kind="ghost"
        disabled={busy}
        onPress={() =>
          confirm('Turn off buddies and groups?', 'Your buddies, groups and messages will be deleted from our server. Your days and journal stay on this phone.', 'Turn off', () => {
            run(turnOff);
          })
        }
      />
    </>
  );
}

function Sharing() {
  const online = useApp((s) => s.online);
  const doneDays = useApp((s) => s.doneDays);
  const { focus } = useProgress();
  const [allowed, setAllowed] = useState(true);
  const { error, run } = useAction();

  useEffect(() => {
    if (online.alerts) hasPermission().then(setAllowed, () => undefined);
  }, [online.alerts]);

  /** Sends it right away, because switching something off should mean off. */
  const share = (change: { shareDays?: boolean; shareHabit?: boolean }) => {
    actions.setOnline(change);
    run(() => sendStatus(sharedStatus({ online: { ...online, ...change }, focus, doneDays })));
  };

  return (
    <>
      <Label>What buddies see</Label>
      <Card>
        {focus ? (
          <>
            <Row label="My day count">
              <Toggle label="Share my day count" on={online.shareDays} onChange={(shareDays) => share({ shareDays })} />
            </Row>
            <Row label="My habit's name">
              <Toggle label="Share my habit's name" on={online.shareHabit} onChange={(shareHabit) => share({ shareHabit })} />
            </Row>
          </>
        ) : null}
        <Row label="Alerts from them">
          <Toggle
            label="Alerts from buddies and groups"
            on={online.alerts}
            onChange={(alerts) => {
              actions.setOnline({ alerts });
              if (alerts) askPermission().then(setAllowed, () => undefined);
            }}
          />
        </Row>
        {online.alerts && !allowed ? (
          <>
            <T variant="small" color={colors.muted}>
              {"Notifications are off for KickThat, so you won't hear when a buddy needs you."}
            </T>
            <Button label="Open Settings" kind="secondary" onPress={() => Linking.openSettings()} />
          </>
        ) : null}
      </Card>
      {error ? <T color={colors.streakInk}>{"We couldn't tell the server yet, so your buddies still see what they saw before. We'll try again the next time you open KickThat."}</T> : null}
    </>
  );
}

function Link({ title, onPress, children }: { title: string; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <Card>
        <View style={styles.row}>
          <View style={styles.flex}>
            <T variant="heading">{title}</T>
            {children}
          </View>
          <Icon name="chevronRight" color={colors.faint} size={size.iconSmall} />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1, gap: space.xs },
});
