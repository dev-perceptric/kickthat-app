import { router } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { showCode } from '@/lib/codes';
import { confirm } from '@/lib/confirm';
import { ago } from '@/lib/peopleText';
import { useAction } from '@/lib/useAction';
import { useNow } from '@/lib/useNow';
import { newBackup, saveBackup, savedCode, turnOffBackup, turnOnBackup, type NewBackup } from '@/services/backup';
import { useApp, type BackupProblem } from '@/store/app';
import { colors } from '@/theme';

const PROBLEMS: Record<BackupProblem, string> = {
  offline: "The last save didn't go through. We'll try again when you're online.",
  otherPhone: 'Another phone restored this backup, so this one stopped saving. Turn backup off and on again here to start a new one.',
  noCode: "This phone can't find your recovery code, so saving has stopped. Enter the code you wrote down to carry on.",
  journal: "Your journal can't be opened right now, so saving has stopped. Open the Journal to fix it.",
  tooBig: 'Your backup is too big to save right now.',
};

const OFF_TEXT: Partial<Record<BackupProblem, string>> & { none: string } = {
  none: 'Your saved copy will be deleted, and the code will stop working. Everything on this phone stays.',
  otherPhone: 'This phone stops here. Your other phone keeps its backup.',
  noCode: "This phone stops saving. Without the code it can't find your saved copy to delete it, so enter your code first if you want it gone.",
};

export default function BackupScreen() {
  const on = useApp((s) => s.backup.on);
  return (
    <Screen>
      <T variant="title">Backup</T>
      {on ? <Running /> : <Setup />}
    </Screen>
  );
}

/** Shows the code first and asks them to save it, because nobody can open the backup without it. */
function Setup() {
  const [made, setMade] = useState<NewBackup | null>(null);
  const { busy, error, run } = useAction();

  if (!made) {
    return (
      <>
        <T>Keep your days, logs and journal safe if you lose this phone or get a new one.</T>
        <Card>
          <Label>How it stays private</Label>
          <T>{"Everything is locked on this phone before it leaves, and only your recovery code opens it. We never see the code, so we can't read your backup or tell whose it is."}</T>
        </Card>
        {error ? <T color={colors.streakInk}>{error}</T> : null}
        <Button label="Make my code" icon="lock" disabled={busy} onPress={() => run(async () => setMade(await newBackup()))} />
        <Button label="I have a code" kind="secondary" onPress={() => router.push('/backup/restore')} />
      </>
    );
  }
  return (
    <>
      <T>This is your recovery code. Please save it somewhere outside this phone, like a password manager or a piece of paper.</T>
      <Code code={made.code} />
      <T color={colors.streakInk}>If you lose the code, nobody can open your backup, and that includes us.</T>
      {error ? <T color={colors.streakInk}>{error}</T> : null}
      <Button label={busy ? 'Saving' : 'I saved it, turn on'} disabled={busy} onPress={() => run(() => turnOnBackup(made))} />
    </>
  );
}

function Running() {
  const { savedAt, problem } = useApp((s) => s.backup);
  const now = useNow();
  const [code, setCode] = useState<string | null>(null);
  const { busy, error, run } = useAction();
  return (
    <>
      <Card tint={problem ? 'gold' : 'green'}>
        <T variant="heading">{problem ? 'Backup needs a look' : 'Backup is on'}</T>
        {problem ? <T>{PROBLEMS[problem]}</T> : null}
        {savedAt ? <T>{`Last saved ${ago(savedAt, now)}`}</T> : null}
      </Card>
      {problem === 'otherPhone' || problem === 'noCode' ? null : <Button label={busy ? 'Saving' : 'Save now'} disabled={busy} onPress={() => run(() => saveBackup(true))} />}
      {problem === 'noCode' ? <Button label="Enter my code" onPress={() => router.push({ pathname: '/backup/restore', params: { kind: 'code' } })} /> : null}
      {code ? <Code code={code} /> : problem === 'noCode' ? null : <Button label="Show my code" kind="secondary" onPress={() => run(async () => setCode(await savedCode()))} />}
      {error ? <T color={colors.streakInk}>{error}</T> : null}
      <Button
        label="Turn off backup"
        kind="ghost"
        disabled={busy}
        onPress={() =>
          confirm('Turn off backup?', OFF_TEXT[problem ?? 'none'] ?? OFF_TEXT.none, 'Turn off', () => {
            run(turnOffBackup);
          })
        }
      />
    </>
  );
}

function Code({ code }: { code: string }) {
  return (
    <Card tint="blue">
      <Label color={colors.blueInk}>Recovery code</Label>
      <T variant="heading" color={colors.blueInk} selectable>
        {showCode(code)}
      </T>
    </Card>
  );
}
