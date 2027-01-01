import { getRandomBytesAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { deleteDatabaseAsync, openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { newId } from '@/store/app';

/**
 * The journal has its own encrypted database, and the key lives in the iPhone keychain.
 * It never stores anything when encryption is missing from the build.
 */
export type EntryKind = 'entry' | 'dream' | 'letter';
export type Entry = {
  id: string;
  at: string;
  kind: EntryKind;
  text: string;
  /** Mood for entries, sleep quality for dreams. Null when skipped. */
  score: number | null;
  prompt: string | null;
  tags: string[];
  /** The habit on Today when it was written. Letters count that habit's days. */
  habit: string | null;
  /** Letters open at this many days. */
  opensAt: number | null;
  opened: boolean;
};

/** `off`: this build has no encryption. `locked`: the journal is there but its key is gone. */
type Status = 'loading' | 'ready' | 'off' | 'locked';
type Journal = { status: Status; entries: Entry[] };
type Row = Omit<Entry, 'tags' | 'opened'> & { tags: string; opened: number };

const DB_NAME = 'journal.db';
const KEY_NAME = 'kickthat.journal.key';
const KEY_BYTES = 32;
const HEX = 16;
const HEX_DIGITS = 2;

let journal: Journal = { status: 'loading', entries: [] };
let db: SQLiteDatabase | null = null;
let opening: Promise<void> | undefined;
const listeners = new Set<() => void>();

const set = (next: Partial<Journal>): void => {
  journal = { ...journal, ...next };
  listeners.forEach((listener) => listener());
};

const newKey = async (): Promise<string> => {
  const bytes = await getRandomBytesAsync(KEY_BYTES);
  const key = [...bytes].map((byte) => byte.toString(HEX).padStart(HEX_DIGITS, '0')).join('');
  await SecureStore.setItemAsync(KEY_NAME, key, { keychainAccessible: SecureStore.WHEN_UNLOCKED });
  return key;
};

const fromRow = (row: Row): Entry => ({ ...row, tags: JSON.parse(row.tags) as string[], opened: row.opened === 1 });

/** Unlocks the file and reads it. Returns why it can't be used, or the entries. */
const unlock = async (file: SQLiteDatabase): Promise<'off' | 'locked' | Entry[]> => {
  // `PRAGMA key` does nothing at all without SQLCipher, so this check has to come first.
  const cipher = await file.getFirstAsync<{ cipher_version: string }>('PRAGMA cipher_version');
  if (!cipher) return 'off';
  const key = (await SecureStore.getItemAsync(KEY_NAME)) ?? (await newKey());
  await file.execAsync(`PRAGMA key = "x'${key}'"`);
  try {
    await file.execAsync(
      'CREATE TABLE IF NOT EXISTS entries (id TEXT PRIMARY KEY NOT NULL, at TEXT NOT NULL, kind TEXT NOT NULL, text TEXT NOT NULL, score INTEGER, prompt TEXT, tags TEXT NOT NULL, habit TEXT, opensAt INTEGER, opened INTEGER NOT NULL)',
    );
  } catch {
    return 'locked';
  }
  return (await file.getAllAsync<Row>('SELECT * FROM entries ORDER BY at DESC')).map(fromRow);
};

const open = async (): Promise<void> => {
  // Web is only used for previews, so entries stay in memory there.
  if (Platform.OS === 'web') return set({ status: 'ready' });
  const file = await openDatabaseAsync(DB_NAME);
  // The file is closed on every other way out, because an open one can't be deleted.
  const result = await unlock(file).catch(async (error: unknown) => {
    await file.closeAsync();
    throw error;
  });
  if (typeof result === 'string') {
    await file.closeAsync();
    return set({ status: result });
  }
  db = file;
  set({ status: 'ready', entries: result });
};

const load = (): void => {
  opening ??= open().catch(() => {
    opening = undefined;
    set({ status: 'off' });
  });
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Entries, newest first. Opens the journal the first time a screen needs it. */
export const useJournal = (): Journal => {
  useEffect(load, []);
  return useSyncExternalStore(subscribe, () => journal, () => journal);
};

/** Waits for the journal and returns every entry. Null means it can't be read right now. */
export const readJournal = async (): Promise<Entry[] | null> => {
  load();
  await opening;
  return journal.status === 'ready' ? journal.entries : null;
};

/** Calls back when an entry changes. */
export const onJournalChange = subscribe;

const write = (file: SQLiteDatabase, entry: Entry) =>
  file.runAsync(
    'INSERT OR REPLACE INTO entries (id, at, kind, text, score, prompt, tags, habit, opensAt, opened) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [entry.id, entry.at, entry.kind, entry.text, entry.score, entry.prompt, JSON.stringify(entry.tags), entry.habit, entry.opensAt, entry.opened ? 1 : 0],
  );

/** Saves a new entry, or changes an old one when `id` is set. Throws when it can't be saved. */
export const saveEntry = async (entry: Omit<Entry, 'id' | 'at' | 'opened'> & Partial<Pick<Entry, 'id' | 'at' | 'opened'>>): Promise<void> => {
  const full: Entry = { ...entry, id: entry.id ?? newId(), at: entry.at ?? new Date().toISOString(), opened: entry.opened ?? false };
  if (Platform.OS !== 'web') {
    if (!db) throw new Error('The journal is not open');
    await write(db, full);
  }
  const rest = journal.entries.filter((item) => item.id !== full.id);
  set({ entries: [...rest, full].sort((a, b) => b.at.localeCompare(a.at)) });
};

export const removeEntry = async (id: string): Promise<void> => {
  await db?.runAsync('DELETE FROM entries WHERE id = ?', [id]);
  set({ entries: journal.entries.filter((entry) => entry.id !== id) });
};

/** Deletes the database file and its key. The keychain can outlive the app, so the key has to go too. */
export const deleteJournal = async (): Promise<void> => {
  await opening;
  if (Platform.OS !== 'web') {
    await db?.closeAsync();
    db = null;
    opening = undefined;
    await deleteDatabaseAsync(DB_NAME).catch((error: unknown) => {
      // A journal that was never opened has no file, which is fine. Anything else has to be reported.
      if (!String(error).includes('not found')) throw error;
    });
    await SecureStore.deleteItemAsync(KEY_NAME);
  }
  opening = undefined;
  set({ status: 'loading', entries: [] });
};

/** For a journal whose key is gone. Nothing in it can be read, so this starts an empty one. */
export const restartJournal = async (): Promise<void> => {
  await deleteJournal();
  load();
};

/** A locked journal can be replaced too. It can't when this build has no encryption. */
export const canReplaceJournal = async (): Promise<boolean> => {
  load();
  await opening;
  return journal.status === 'ready' || journal.status === 'locked';
};

/** Swaps every entry for the ones from a backup, all at once. If it fails partway, a readable journal stays as it was. */
export const replaceJournal = async (entries: Entry[]): Promise<void> => {
  await canReplaceJournal();
  if (journal.status === 'locked') {
    await restartJournal();
    await opening;
  }
  if (Platform.OS !== 'web') {
    const file = db;
    if (!file) throw new Error('The journal is not open');
    await file.withTransactionAsync(async () => {
      await file.runAsync('DELETE FROM entries');
      for (const entry of entries) await write(file, entry);
    });
  }
  set({ entries: [...entries].sort((a, b) => b.at.localeCompare(a.at)) });
};
