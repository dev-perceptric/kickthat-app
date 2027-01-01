import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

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
import { useAction } from '@/lib/useAction';
import { useLive } from '@/lib/useLive';
import { useNow } from '@/lib/useNow';
import { blockPerson, inviteBuddy, refreshPeople, removeBuddy, shareCode, turnOff, usePeople } from '@/services/people';
import { askPermission } from '@/services/notifications';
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
  const hasHabit = useApp((s) => s.habits.length > 0);
  return (
    <>
      <Label>What buddies see</Label>
      <Card>
        {hasHabit ? (
          <>
            <Row label="My day count">
              <Toggle label="Share my day count" on={online.shareDays} onChange={(shareDays) => actions.setOnline({ shareDays })} />
            </Row>
            <Row label="My habit's name">
              <Toggle label="Share my habit's name" on={online.shareHabit} onChange={(shareHabit) => actions.setOnline({ shareHabit })} />
            </Row>
          </>
        ) : null}
        <Row label="Alerts from them">
          <Toggle
            label="Alerts from buddies and groups"
            on={online.alerts}
            onChange={(alerts) => {
              actions.setOnline({ alerts });
              if (alerts) askPermission();
            }}
          />
        </Row>
      </Card>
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
