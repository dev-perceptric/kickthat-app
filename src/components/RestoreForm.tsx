import { useEffect, useState } from 'react';

import { cleanCode, RECOVERY_LENGTH, showCode } from '@/lib/codes';
import { useAction } from '@/lib/useAction';
import { findBackup, restoreBackup, savedCode, type Found } from '@/services/backup';
import { colors } from '@/theme';
import { Button } from './Button';
import { Card } from './Card';
import { Input } from './Input';
import { T } from './T';

/** Type the code, see what's in the backup, then bring it back. */
export function RestoreForm({ replaces, onDone }: { replaces: boolean; onDone: () => void }) {
  const [code, setCode] = useState('');
  const [found, setFound] = useState<Found | null>(null);
  const [wrong, setWrong] = useState(false);
  const { busy, error, run } = useAction();

  // The keychain often keeps the code after the app is deleted, so fill it in when it's there.
  useEffect(() => {
    savedCode()
      .then((saved) => saved && setCode((typed) => typed || showCode(saved)))
      .catch(() => undefined);
  }, []);

  if (found) {
    const { state, journal } = found.file;
    return (
      <>
        <Card tint="green">
          <T variant="heading">We found your backup</T>
          <T>{`Saved ${new Date(found.savedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`}</T>
          <T>{`${state.habits.length} ${state.habits.length === 1 ? 'habit' : 'habits'} and ${journal.length} journal ${journal.length === 1 ? 'entry' : 'entries'}`}</T>
        </Card>
        {replaces ? <T color={colors.streakInk}>This replaces everything in KickThat on this phone, and it cannot be undone.</T> : null}
        <T variant="small" color={colors.muted}>
          {"You'll set up app blocking and Face ID again, because those belong to each phone. Your old phone will stop saving to this backup."}
        </T>
        {error ? <T color={colors.streakInk}>{error}</T> : null}
        <Button
          label={busy ? 'Bringing it back' : 'Restore'}
          disabled={busy}
          onPress={async () => {
            if (await run(() => restoreBackup(found))) onDone();
          }}
        />
      </>
    );
  }

  const look = () =>
    run(async () => {
      const backup = await findBackup(code);
      setFound(backup);
      setWrong(!backup);
    });

  return (
    <>
      <Input
        value={code}
        onChangeText={(text) => {
          setCode(text);
          setWrong(false);
        }}
        placeholder="ABCD-EFGH-JKLM-NPQR-STUV-WXYZ"
        autoCapitalize="characters"
        autoCorrect={false}
        accessibilityLabel="Recovery code"
      />
      {wrong ? <T color={colors.streakInk}>{"We couldn't find a backup for that code. Please check each letter."}</T> : null}
      {error ? <T color={colors.streakInk}>{error}</T> : null}
      <Button label={busy ? 'Looking' : 'Find my backup'} disabled={busy || cleanCode(code).length !== RECOVERY_LENGTH} onPress={look} />
    </>
  );
}
