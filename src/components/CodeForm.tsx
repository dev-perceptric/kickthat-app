import { router } from 'expo-router';
import { useState } from 'react';

import { cleanCode, INVITE_LENGTH } from '@/lib/codes';
import { useAction } from '@/lib/useAction';
import { enterCode } from '@/services/people';
import { colors } from '@/theme';
import { Button } from './Button';
import { Input } from './Input';
import { T } from './T';

/** One box for buddy and group codes. Opens whatever the code was for. */
export function CodeForm({ start = '' }: { start?: string }) {
  const [code, setCode] = useState(start);
  const [wrong, setWrong] = useState(false);
  const { busy, error, run } = useAction();

  const join = () =>
    run(async () => {
      const joined = await enterCode(cleanCode(code));
      setWrong(!joined);
      if (joined?.kind === 'buddy') router.replace({ pathname: '/people/buddy/[id]', params: { id: joined.id } });
      if (joined?.kind === 'group') router.replace({ pathname: '/people/group/[id]', params: { id: joined.id } });
    });

  return (
    <>
      <Input
        value={code}
        onChangeText={(text) => {
          setCode(text);
          setWrong(false);
        }}
        placeholder="ABCD-2345"
        autoCapitalize="characters"
        autoCorrect={false}
        accessibilityLabel="Code"
      />
      {wrong ? <T color={colors.streakInk}>{"That code doesn't match anything. Check the letters, or ask for a new one."}</T> : null}
      {error ? <T color={colors.streakInk}>{error}</T> : null}
      <Button label={busy ? 'One moment' : 'Join'} disabled={busy || cleanCode(code).length !== INVITE_LENGTH} onPress={join} />
    </>
  );
}
