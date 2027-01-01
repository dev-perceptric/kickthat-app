import { router } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { MAX_MEMBERS, MAX_NAME } from '@/data/people';
import { useAction } from '@/lib/useAction';
import { startGroup } from '@/services/people';
import { colors } from '@/theme';

export default function NewGroup() {
  const [name, setName] = useState('');
  const { busy, error, run } = useAction();

  const start = () =>
    run(async () => {
      const id = await startGroup(name);
      router.replace({ pathname: '/people/group/[id]', params: { id } });
    });

  return (
    <Screen>
      <T variant="title">Start a group</T>
      <T color={colors.muted}>{`Up to ${MAX_MEMBERS} people, and only the ones with your code can join. Groups are for people 18 and over.`}</T>
      <Input value={name} onChangeText={setName} maxLength={MAX_NAME} placeholder="Sunday crew" accessibilityLabel="Group name" />
      {error ? <T color={colors.streakInk}>{error}</T> : null}
      <Button label={busy ? 'One moment' : 'Start'} disabled={busy || !name.trim()} onPress={start} />
    </Screen>
  );
}
