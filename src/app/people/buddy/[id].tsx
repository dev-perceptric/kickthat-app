import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { CHEERS, PINGS, REPLIES, type PingKind } from '@/data/people';
import { confirm } from '@/lib/confirm';
import { todayKey } from '@/lib/dates';
import { ago, buddyLine, pingLine, waitingForYou } from '@/lib/peopleText';
import { useAction } from '@/lib/useAction';
import { useLive } from '@/lib/useLive';
import { useNow } from '@/lib/useNow';
import { refreshPeople, removeBuddy, sendPing, usePeople } from '@/services/people';
import { colors, space } from '@/theme';

export default function BuddyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { people, error: loadError } = usePeople();
  const now = useNow();
  const { busy, error, run } = useAction();
  useLive(refreshPeople);
  const buddy = people?.buddies.find((item) => item.id === id);

  if (!buddy) {
    return (
      <Screen>
        <T color={colors.muted}>{loadError ?? (people ? "You two aren't buddies any more." : 'Loading...')}</T>
      </Screen>
    );
  }

  const waiting = waitingForYou([buddy], now);
  const choices: readonly PingKind[] = waiting ? REPLIES : CHEERS;

  return (
    <Screen>
      <T variant="title" raw>{buddy.name}</T>
      <Card tint={buddy.checkedIn === todayKey() ? 'green' : 'white'}>
        <T variant="heading">{buddyLine(buddy)}</T>
        {buddy.checkedIn === todayKey() ? <T color={colors.greenInk}>Closed today strong</T> : null}
        {buddy.days === null ? null : (
          <T variant="small" color={colors.muted}>
            {`Updated ${ago(buddy.statusAt, now)}`}
          </T>
        )}
      </Card>

      {waiting ? (
        <Card tint="gold">
          <T variant="heading">{`${buddy.name} could use you`}</T>
          <T>{"A quick reply helps. You don't need perfect words. Just being there counts."}</T>
        </Card>
      ) : null}

      <Label>{waiting ? 'Reply' : 'Send a note'}</Label>
      <View style={styles.grid}>
        {choices.map((kind) => (
          <Button key={kind} label={PINGS[kind].label} kind="secondary" disabled={busy} onPress={() => run(() => sendPing(buddy.id, kind))} style={styles.half} />
        ))}
      </View>
      <Button label={PINGS.help.label} icon="hand" disabled={busy} onPress={() => run(() => sendPing(buddy.id, 'help'))} />
      {error ? <T color={colors.streakInk}>{error}</T> : null}
      <T variant="small" color={colors.muted}>
        {"Alerts can be late or missed. If someone is in danger, call for help right away."}
      </T>
      <Button label="Crisis lines" kind="ghost" onPress={() => router.push('/crisis')} />

      {buddy.pings.length > 0 ? (
        <>
          <Label>Lately</Label>
          <Card>
            {buddy.pings.map((ping) => (
              <T key={ping.id} color={ping.mine ? colors.muted : colors.ink}>
                {pingLine(ping, buddy.name, now)}
              </T>
            ))}
          </Card>
        </>
      ) : null}
      <Button
        label="Stop being buddies"
        kind="ghost"
        onPress={() =>
          confirm('Stop being buddies?', `${buddy.name} won't see your days any more, and your notes to each other will be deleted. They won't get an alert.`, 'Stop', async () => {
            if (await run(() => removeBuddy(buddy.id))) router.back();
          })
        }
      />
    </Screen>
  );
}

const HALF = '48%';
const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  half: { flexGrow: 1, flexBasis: HALF, minWidth: HALF },
});
