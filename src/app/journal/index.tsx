import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, View } from 'react-native';

import { locale, tr } from '@/i18n';
import { showAlert } from '@/i18n/alert';
import { Button } from '@/components/Button';
import { Card, Label } from '@/components/Card';
import { Bars } from '@/components/charts/Bars';
import { DeleteEntry } from '@/components/DeleteEntry';
import { Icon } from '@/components/Icon';
import { Input } from '@/components/Input';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { fromKey, monthKey, shortDay, toKey, type DayKey } from '@/lib/dates';
import { FREE_PER_WEEK, freeEntriesLeft } from '@/lib/journalLimit';
import { useProgress } from '@/lib/useProgress';
import { restartJournal, useJournal, type Entry } from '@/services/journal';
import { useApp } from '@/store/app';
import { colors, size, space } from '@/theme';

const DREAM_NIGHTS = 14;
const FEWEST_DREAMS = 3;
const MOST_SLEEP = 5;
const LINES = 2;
const SLEEP_WORDS = ['Awful', 'Poor', 'Okay', 'Good', 'Great'];

type Item = { key: string; day: DayKey; at: string; title: string; text: string; entry?: Entry };

const KIND_WORDS: Record<Entry['kind'], string> = { entry: 'Entry', dream: 'Dream', letter: 'Letter to yourself' };

const byMonth = (items: Item[]): { month: string; items: Item[] }[] => {
  const months = new Map<string, Item[]>();
  items.forEach((item) => months.set(monthKey(item.day), [...(months.get(monthKey(item.day)) ?? []), item]));
  return [...months.values()].map((list) => ({ month: fromKey(list[0]?.day ?? '').toLocaleDateString(locale(), { month: 'long', year: 'numeric' }), items: list }));
};

/** Everything as plain text, closed letters too, because a copy should hold all of their words. */
const asText = (items: Item[], closed: Entry[]): string =>
  [
    ...items.map((item) => `${item.day} · ${tr(item.title)}\n${item.text}`),
    ...closed.map((letter) => `${toKey(new Date(letter.at))} · ${tr(`Letter for day ${letter.opensAt}`)}\n${letter.text}`),
  ].join('\n\n');

/** A private journal: entries, dreams, letters, and notes from check-ins in one list. */
export default function JournalList() {
  const { status, entries } = useJournal();
  const plus = useApp((s) => s.plus);
  const checkIns = useApp((s) => s.checkIns);
  const { today, focus, byId, habits } = useProgress();
  const [search, setSearch] = useState('');

  if (status === 'loading') return <Screen>{null}</Screen>;
  if (status !== 'ready') return <Closed locked={status === 'locked'} />;

  const left = freeEntriesLeft(entries, today);
  const write = (kind: Entry['kind']) => {
    if (!plus && kind !== 'letter' && left === 0) return router.push('/paywall');
    router.push({ pathname: '/journal/[id]', params: { id: 'new', kind } });
  };

  const closed = entries.filter((entry) => entry.kind === 'letter' && !entry.opened);
  const items: Item[] = [
    ...entries.filter((entry) => !closed.includes(entry)).map((entry) => ({ key: entry.id, day: toKey(new Date(entry.at)), at: entry.at, title: entry.prompt ?? KIND_WORDS[entry.kind], text: entry.text, entry })),
    ...Object.entries(checkIns)
      .filter(([, checkIn]) => checkIn.note)
      .map(([day, checkIn]) => ({ key: `check-in-${day}`, day, at: fromKey(day).toISOString(), title: 'Evening check-in', text: checkIn.note })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const wanted = search.trim().toLowerCase();
  const found = wanted ? items.filter((item) => `${tr(item.title)} ${item.text}`.toLowerCase().includes(wanted)) : items;

  return (
    <Screen>
      <T variant="title">Journal</T>
      <T color={colors.muted}>{Platform.OS === 'web' ? 'This is a preview, so entries here are lost when you close it.' : 'What you write here is encrypted on this phone. Notes from your check-ins show up too, and they stay with your other logs.'}</T>
      <Button label="Write" icon="pencil" onPress={() => write('entry')} />
      {byId('weed') ? <Button label="Log a dream" icon="moon" kind="secondary" onPress={() => write('dream')} /> : null}
      <Button label="Write a letter to yourself" kind="ghost" onPress={() => write('letter')} />
      {plus ? null : (
        <T variant="small" color={colors.muted}>{`${left} of ${FREE_PER_WEEK} free entries left this week. Reading, saving a copy and deleting are always free.`}</T>
      )}

      {closed.map((letter) => (
        <LetterCard key={letter.id} letter={letter} days={(habits.find((habit) => habit.id === letter.habit) ?? focus)?.current ?? 0} />
      ))}
      <DreamCard dreams={entries.filter((entry) => entry.kind === 'dream')} today={today} />

      {items.length > 0 ? <Input value={search} onChangeText={setSearch} placeholder="Search" accessibilityLabel="Search your journal" /> : null}
      {items.length === 0 ? (
        <Card>
          <T>{'Nothing here yet. A line or two is plenty to start with.'}</T>
        </Card>
      ) : null}
      {wanted && found.length === 0 ? <T color={colors.muted}>No entries match that.</T> : null}

      {byMonth(found).map((group) => (
        <View key={group.month} style={styles.list}>
          <Label>{group.month}</Label>
          {group.items.map((item) => (
            <EntryCard key={item.key} item={item} today={today} />
          ))}
        </View>
      ))}
      {items.length + closed.length > 0 ? <Button label="Save a copy" icon="share" kind="ghost" onPress={() => Share.share({ message: asText(items, closed) }).catch(() => undefined)} /> : null}
    </Screen>
  );
}

function EntryCard({ item, today }: { item: Item; today: DayKey }) {
  const { entry } = item;
  const body = (
    <Card>
      <T variant="tiny" color={colors.muted}>
        {shortDay(item.day, today)}
      </T>
      <T variant="option">{item.title}</T>
      {item.text ? <T numberOfLines={LINES} raw>{item.text}</T> : null}
      {entry && entry.tags.length > 0 ? <T variant="small" color={colors.muted}>{entry.tags.map(tr).join(', ')}</T> : null}
    </Card>
  );
  if (!entry) return body;
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/journal/[id]', params: { id: entry.id } })}>
      {body}
    </Pressable>
  );
}

function LetterCard({ letter, days }: { letter: Entry; days: number }) {
  const ready = days >= (letter.opensAt ?? 0);
  return (
    <Card tint={ready ? 'gold' : 'white'}>
      <View style={styles.row}>
        <Icon name={ready ? 'heart' : 'lock'} color={ready ? colors.streakInk : colors.faint} size={size.iconSmall} />
        <T variant="heading" style={styles.flex}>
          {ready ? 'A letter from you' : `A letter for day ${letter.opensAt}`}
        </T>
      </View>
      {ready ? <Button label="Open it" onPress={() => router.push({ pathname: '/journal/[id]', params: { id: letter.id } })} /> : <DeleteEntry id={letter.id} />}
    </Card>
  );
}

function DreamCard({ dreams, today }: { dreams: Entry[]; today: DayKey }) {
  const nights = dreams.filter((dream) => dream.score !== null).slice(0, DREAM_NIGHTS).reverse();
  if (nights.length < FEWEST_DREAMS) return null;
  const strong = nights.filter((dream) => dream.tags.length > 0).length;
  return (
    <Card>
      <T variant="heading">Your sleep</T>
      <Bars
        bars={nights.map((dream) => ({
          key: dream.id,
          value: (dream.score ?? 0) + 1,
          note: `${shortDay(toKey(new Date(dream.at)), today)}: ${SLEEP_WORDS[dream.score ?? 0]?.toLowerCase()} sleep${dream.tags.length > 0 ? `, ${dream.tags.join(', ').toLowerCase()} dreams` : ''}`,
        }))}
        max={MOST_SLEEP}
        color={colors.blue}
        summary={`Strong dreams on ${strong} of the last ${nights.length} nights you logged.`}
        axis={['Earlier', 'Latest']}
      />
    </Card>
  );
}

function Closed({ locked }: { locked: boolean }) {
  const backedUp = useApp((s) => s.backup.on);
  const startOver = () => {
    showAlert('Start a new journal?', `The old one will be deleted for good. Nobody can open it without its key, including us.${backedUp ? ' The copy in your backup will be replaced too, so bring that one back first if you want to keep it.' : ''}`, [
      { text: 'Not now', style: 'cancel' },
      { text: 'Start new', style: 'destructive', onPress: () => restartJournal() },
    ]);
  };
  return (
    <Screen>
      <T variant="title">Journal</T>
      <Card>
        <T variant="heading">{locked ? "We can't open your old journal" : "The journal isn't available"}</T>
        <T>
          {locked
            ? 'Its key is missing from this iPhone. This can happen after moving to a new phone without an encrypted backup.'
            : "We couldn't turn on encryption, so we've kept the journal closed to protect what you write. Updating KickThat may fix this."}
        </T>
        {locked && backedUp ? <Button label="Bring it back from my backup" onPress={() => router.push({ pathname: '/backup/restore', params: { kind: 'journal' } })} /> : null}
        {locked ? <Button label="Start a new journal" kind="secondary" onPress={startOver} /> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
});
