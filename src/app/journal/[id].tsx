import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { locale } from '@/i18n';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { DeleteEntry } from '@/components/DeleteEntry';
import { Input } from '@/components/Input';
import { Option } from '@/components/Option';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { promptFor } from '@/components/TodayExtra';
import { MOODS } from '@/data/support';
import { mentionsCrisis } from '@/lib/crisis';
import { freeEntriesLeft } from '@/lib/journalLimit';
import { MILESTONES } from '@/lib/progress';
import { useProgress } from '@/lib/useProgress';
import { saveEntry, useJournal, type Entry, type EntryKind } from '@/services/journal';
import { actions, useApp } from '@/store/app';
import { colors, space } from '@/theme';

const DREAM_TAGS = ['Vivid', 'Strange', 'Scary'];
const LETTER_CHOICES = 3;
const MANY_PROMPTS = 1000;

const TITLES: Record<EntryKind, string> = { entry: 'Write', dream: 'Last night', letter: 'A letter to yourself' };
const HINTS: Record<EntryKind, string> = {
  entry: "What's on your mind?",
  dream: 'What do you remember?',
  letter: 'Tell your future self why you started, and what you want to remember.',
};

/** Write a new entry, or open an old one. */
export default function JournalEntry() {
  const params = useLocalSearchParams<{ id: string; kind?: EntryKind; prompt?: string }>();
  const { status, entries } = useJournal();
  const entry = entries.find((item) => item.id === params.id);
  if (status !== 'ready' || (params.id !== 'new' && !entry)) return null;
  if (entry?.kind === 'letter') return <Letter letter={entry} />;
  if (entry) return <Editor entry={entry} kind={entry.kind} startPrompt={entry.prompt} />;
  return <NewEntry kind={params.kind ?? 'entry'} prompt={params.prompt ?? null} />;
}

/** Checks the free limit once, on the way in. Saving the last free entry must not close the screen on them. */
function NewEntry({ kind, prompt }: { kind: EntryKind; prompt: string | null }) {
  const plus = useApp((s) => s.plus);
  const { entries } = useJournal();
  const { today } = useProgress();
  const [full] = useState(() => !plus && kind !== 'letter' && freeEntriesLeft(entries, today) === 0);
  return full && !plus ? <Redirect href="/paywall" /> : <Editor kind={kind} startPrompt={prompt} />;
}

function Letter({ letter }: { letter: Entry }) {
  useEffect(() => {
    // If this fails, the letter stays ready to open, so nothing is lost.
    if (!letter.opened) saveEntry({ ...letter, opened: true }).catch(() => undefined);
  }, [letter]);
  return (
    <Screen footer={<Button label="Close" onPress={() => router.back()} />}>
      <T variant="title">A letter from you</T>
      <T color={colors.muted}>{new Date(letter.at).toLocaleDateString(locale(), { month: 'long', day: 'numeric', year: 'numeric' })}</T>
      <Card tint="green">
        <T raw>{letter.text}</T>
      </Card>
      <DeleteEntry id={letter.id} onDeleted={router.back} />
    </Screen>
  );
}

function Editor({ entry, kind, startPrompt }: { entry?: Entry; kind: EntryKind; startPrompt: string | null }) {
  const { focus } = useProgress();
  const [text, setText] = useState(entry?.text ?? '');
  const [score, setScore] = useState<number | null>(entry?.score ?? null);
  const [tags, setTags] = useState<string[]>(entry?.tags ?? []);
  const [prompt, setPrompt] = useState(startPrompt);
  const ahead = MILESTONES.filter((mark) => mark > (focus?.current ?? 0)).slice(0, LETTER_CHOICES);
  const [opensAt, setOpensAt] = useState<number | null>(entry?.opensAt ?? ahead[0] ?? null);
  const [hurting, setHurting] = useState(false);
  const [failed, setFailed] = useState(false);
  const empty = !text.trim() && !(kind === 'dream' && score !== null);

  const save = async () => {
    try {
      await saveEntry({ ...entry, kind, text: text.trim(), score, tags, prompt, habit: entry?.habit ?? focus?.id ?? null, opensAt: kind === 'letter' ? opensAt : null });
    } catch {
      return setFailed(true);
    }
    if (!entry) actions.earn('journal');
    if (mentionsCrisis(text)) setHurting(true);
    else router.back();
  };

  if (hurting) {
    return (
      <Screen footer={<Button label="Close" kind="ghost" onPress={() => router.back()} />}>
        <T variant="title">{"You don't have to carry this alone"}</T>
        <T>{"Your entry is saved, and only you can see it. Some of your words sounded really heavy. If you're thinking about hurting yourself, please talk to someone now."}</T>
        <Button label="See people to call or text" kind="urge" icon="call" onPress={() => router.replace('/crisis')} />
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label="Save" disabled={empty} onPress={save} />}>
      <T variant="title">{TITLES[kind]}</T>
      {prompt ? (
        <Card tint="blue">
          <T variant="heading" color={colors.blueInk}>
            {prompt}
          </T>
        </Card>
      ) : null}
      {failed ? <T color={colors.streakInk}>{"That didn't save. Your words are still here, so please try again."}</T> : null}
      <Input value={text} onChangeText={setText} placeholder={HINTS[kind]} room="taller" autoFocus={!entry} accessibilityLabel={TITLES[kind]} />
      {kind === 'entry' && !entry ? (
        <Button
          label={prompt ? 'Another prompt' : 'Give me a prompt'}
          kind="ghost"
          onPress={() => setPrompt(promptFor(focus?.id ?? 'custom', Math.floor(Math.random() * MANY_PROMPTS)))}
        />
      ) : null}

      {kind === 'letter' ? (
        <>
          <Label>Open it at</Label>
          <View style={styles.chips}>
            {ahead.map((mark) => (
              <View key={mark} style={styles.chip}>
                <Option label={`Day ${mark}`} picked={opensAt === mark} onPress={() => setOpensAt(mark)} />
              </View>
            ))}
          </View>
        </>
      ) : (
        <>
          <Label>{kind === 'dream' ? 'How did you sleep?' : 'Mood'}</Label>
          <View style={styles.chips}>
            {MOODS.map((label, index) => (
              <View key={label} style={styles.chip}>
                <Option label={label} picked={score === index} onPress={() => setScore(score === index ? null : index)} />
              </View>
            ))}
          </View>
        </>
      )}
      {kind === 'dream' ? (
        <>
          <Label>Your dreams</Label>
          <View style={styles.chips}>
            {DREAM_TAGS.map((tag) => (
              <View key={tag} style={styles.chip}>
                <Option label={tag} picked={tags.includes(tag)} multi onPress={() => setTags(tags.includes(tag) ? tags.filter((item) => item !== tag) : [...tags, tag])} />
              </View>
            ))}
          </View>
          <T variant="small" color={colors.muted}>
            Vivid dreams are common after stopping weed, and they usually settle with time.
          </T>
        </>
      ) : null}
      <Button label="Need help now?" kind="ghost" onPress={() => router.push('/crisis')} />
      {entry ? <DeleteEntry id={entry.id} onDeleted={router.back} /> : null}
    </Screen>
  );
}

const HALF_WIDTH = '47%';
const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { width: HALF_WIDTH, flexGrow: 1 },
});
