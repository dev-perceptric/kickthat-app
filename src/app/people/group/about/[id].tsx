import { router, useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Row } from '@/components/Controls';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { MAX_MEMBERS } from '@/data/people';
import { showCode } from '@/lib/codes';
import { confirm } from '@/lib/confirm';
import { useAction } from '@/lib/useAction';
import { leaveGroup, newGroupCode, removeMember, shareCode, usePeople, type Group, type Member } from '@/services/people';
import { colors } from '@/theme';

export default function AboutGroup() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { people, error } = usePeople();
  const group = people?.groups.find((item) => item.id === id);
  if (!people || !group) {
    return (
      <Screen>
        <T color={colors.muted}>{error ?? (people ? "You're not in this group any more." : 'Loading...')}</T>
      </Screen>
    );
  }
  return <Details group={group} me={people.me} />;
}

function Details({ group, me }: { group: Group; me: string }) {
  const { busy, error, run } = useAction();
  const { id, code, owner, members } = group;

  const remove = (member: Member) =>
    confirm(`Remove ${member.name}?`, 'Their messages go too, and the group gets a new code so the old one stops working.', 'Remove', () => {
      run(() => removeMember(id, member.id));
    });

  const leave = () =>
    confirm('Leave this group?', members.length === 1 ? "You're the last one here, so the group and its messages will be deleted." : 'Messages you shared stay until you delete them.', 'Leave', async () => {
      if (await run(() => leaveGroup(id))) router.dismissTo('/people');
    });

  return (
    <Screen>
      <T variant="title">{group.name}</T>
      {members.length < MAX_MEMBERS ? (
        <Card tint="blue">
          <Label color={colors.blueInk}>Group code</Label>
          <T variant="big" color={colors.blueInk} selectable>
            {showCode(code)}
          </T>
          <T>Anyone with this code can join, so only send it to people you trust.</T>
          <Button label="Send code" icon="share" onPress={() => shareCode(code, 'group').catch(() => undefined)} />
          {owner ? <Button label="Make a new code" kind="ghost" disabled={busy} onPress={() => run(() => newGroupCode(id))} /> : null}
        </Card>
      ) : null}
      <Label>{`${members.length} of ${MAX_MEMBERS} people`}</Label>
      <Card>
        {members.map((member) => (
          <Row
            key={member.id}
            label={member.id === me ? `${member.name} (you)` : member.name}
            value={owner && member.id !== me ? 'Remove' : member.owner ? 'Runs the group' : undefined}
            onPress={owner && member.id !== me ? () => remove(member) : undefined}
          />
        ))}
      </Card>
      <T variant="small" color={colors.muted}>
        Messages disappear after 90 days. Alerts never show what anyone wrote.
      </T>
      {error ? <T color={colors.streakInk}>{error}</T> : null}
      <Button label="Leave group" kind="ghost" disabled={busy} onPress={leave} />
    </Screen>
  );
}
