import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync, getRandomBytesAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { BACKUP_VERSION, pickBackup, readBackup, type BackupFile } from '@/lib/backupData';
import { cleanCode, codeFromBytes, RECOVERY_LENGTH } from '@/lib/codes';
import { actions, getState, saveState, type BackupProblem, type Online } from '@/store/app';
import { canReplaceJournal, readJournal, replaceJournal } from './journal';
import { call, OnlineError, randomHex, sha256 } from './online';

/**
 * Everything is locked on the phone with AES-256 before it leaves. The key and the backup's id both come from the
 * recovery code, which the server never sees. So we can't open a backup, or tell whose it is.
 */
const CODE_NAME = 'kickthat.backup.code';
const DEVICE_BYTES = 16;

/** Web is only used for previews, and it has no keychain. */
let webCode: string | null = null;

export const savedCode = async (): Promise<string | null> => (Platform.OS === 'web' ? webCode : SecureStore.getItemAsync(CODE_NAME));

const keepCode = async (code: string | null): Promise<void> => {
  if (Platform.OS === 'web') webCode = code;
  else if (code) await SecureStore.setItemAsync(CODE_NAME, code, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK });
  else await SecureStore.deleteItemAsync(CODE_NAME);
};

export const forgetCode = (): Promise<void> => keepCode(null);

/** The code is 120 random bits, so one round of SHA-256 is enough. A password would need a slow hash. */
const idFor = (code: string): Promise<string> => sha256(`kickthat.backup.id.${code}`);
const keyFor = async (code: string) => AESEncryptionKey.import(await sha256(`kickthat.backup.key.${code}`), 'hex');

const lock = async (text: string, code: string): Promise<string> =>
  (await aesEncryptAsync(new TextEncoder().encode(text), await keyFor(code))).combined('base64');

const unlock = async (data: string, code: string): Promise<string> =>
  new TextDecoder().decode(await aesDecryptAsync(AESSealedData.fromCombined(data), await keyFor(code), { output: 'bytes' }));

const problemOf = (error: unknown): BackupProblem => {
  if (!(error instanceof OnlineError)) return 'offline';
  if (error.reason === 'other_phone') return 'otherPhone';
  return error.reason === 'too_big' ? 'tooBig' : 'offline';
};

let lastSaved = '';
let queue: Promise<unknown> = Promise.resolve();
/** Saving, turning off and restoring wait for each other, so a late save can't undo a delete. */
const inTurn = <T>(work: () => Promise<T>): Promise<T> => {
  const turn = queue.then(work);
  queue = turn.catch(() => undefined);
  return turn;
};

/** Locks everything and sends it. Throws when it doesn't get there. */
const send = async (code: string, device: string, file: BackupFile): Promise<string> => {
  const text = JSON.stringify(file);
  const savedAt = await call<string>('save_backup', { id: await idFor(code), device, data: await lock(text, code) });
  lastSaved = text;
  return savedAt;
};

const fileNow = async (): Promise<BackupFile | null> => {
  const journal = await readJournal();
  return journal && { version: BACKUP_VERSION, state: pickBackup(getState()), journal };
};

const report = (problem: BackupProblem): void => {
  // Every change starts a new save later, so only tell the app about news.
  if (getState().backup.problem !== problem) actions.setBackup({ problem });
};

const saveNow = async (always: boolean): Promise<void> => {
  const { backup } = getState();
  if (!backup.on || backup.problem === 'otherPhone') return;
  const code = await savedCode();
  if (!code) return report('noCode');
  const file = await fileNow();
  // Saving without the journal would wipe the good copy in the backup.
  if (!file) return report('journal');
  if (!always && JSON.stringify(file) === lastSaved && !backup.problem) return;
  try {
    actions.setBackup({ savedAt: await send(code, backup.device, file), problem: null });
  } catch (error) {
    report(problemOf(error));
  }
};

/** Saves when something changed, or every time with `always`. */
export const saveBackup = (always = false): Promise<void> => inTurn(() => saveNow(always));

/** The code, and the id this phone saves under. Made together, so trying again after a lost reply still counts as this phone. */
export type NewBackup = { code: string; device: string };
export const newBackup = async (): Promise<NewBackup> => ({
  code: codeFromBytes(await getRandomBytesAsync(RECOVERY_LENGTH)),
  device: await randomHex(DEVICE_BYTES),
});

/** Makes the first save, and only then turns backup on. Throws when it fails, so nobody thinks they're covered. */
export const turnOnBackup = ({ code, device }: NewBackup): Promise<void> =>
  inTurn(async () => {
    const file = await fileNow();
    if (!file) throw new OnlineError('journal');
    const savedAt = await send(code, device, file);
    await keepCode(code);
    actions.setBackup({ on: true, device, savedAt, problem: null });
  });

/** Deletes the copy on the server. When another phone uses it now, the server keeps it and this phone only stops. */
export const turnOffBackup = (): Promise<void> =>
  inTurn(async () => {
    const code = await savedCode();
    if (code) await call('delete_backup', { id: await idFor(code), device: getState().backup.device });
    await keepCode(null);
    lastSaved = '';
    actions.setBackup({ on: false, device: '', savedAt: null, problem: null });
  });

type Stored = { data: string; savedAt: string };
export type Found = { code: string; savedAt: string; file: BackupFile };

/** Finds and opens a backup without changing anything on this phone. Returns null when the code matches nothing. */
export const findBackup = async (typed: string): Promise<Found | null> => {
  const code = cleanCode(typed);
  if (code.length !== RECOVERY_LENGTH) return null;
  const stored = await call<Stored | null>('load_backup', { id: await idFor(code) });
  if (!stored) return null;
  const file = readBackup(await unlock(stored.data, code));
  return file ? { code, savedAt: stored.savedAt, file } : null;
};

/** The backup's account, or the one this phone has now when the backup came from before buddies were turned on. */
const accountFrom = (saved: Online): Online => {
  const here = getState().online;
  if (!saved.on) return here;
  const secrets = [...saved.moveSecrets, saved.moveNext, ...here.moveSecrets, here.moveNext].filter(Boolean);
  return { ...saved, moving: true, moveSecrets: [...new Set(secrets)], moveNext: '' };
};

/** Replaces what's on this phone with the backup, and makes this the phone that saves it from now on. */
export const restoreBackup = (found: Found): Promise<void> =>
  inTurn(async () => {
    if (!(await canReplaceJournal())) throw new OnlineError('journal');
    const device = await randomHex(DEVICE_BYTES);
    // The other phone may have saved since they looked, so this brings back the newest copy. Nothing here changes before it arrives.
    const newest = await call<Stored | null>('take_backup', { id: await idFor(found.code), device });
    const file = (newest && readBackup(await unlock(newest.data, found.code))) ?? found.file;
    await replaceJournal(file.journal);
    await keepCode(found.code);
    lastSaved = '';
    actions.restore({ ...file.state, online: accountFrom(file.state.online) }, { on: true, device, savedAt: newest?.savedAt ?? found.savedAt, problem: null });
    saveState();
  });

/** Gives this phone its code back after the keychain lost it. */
const reuse = async (code: string): Promise<void> => {
  const { backup } = getState();
  if (!backup.on || (await savedCode())) return;
  await keepCode(code);
  actions.setBackup({ problem: null });
};

/** Brings back only the journal. Days and logs on this phone stay as they are. */
export const restoreJournal = ({ code, file }: Found): Promise<void> =>
  inTurn(async () => {
    if (!(await canReplaceJournal())) throw new OnlineError('journal');
    await replaceJournal(file.journal);
    await reuse(code);
  });

export const reuseCode = ({ code }: Found): Promise<void> => inTurn(() => reuse(code));
