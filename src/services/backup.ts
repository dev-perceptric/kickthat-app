import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync, getRandomBytesAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { BACKUP_VERSION, pickBackup, readBackup, type BackupFile } from '@/lib/backupData';
import { cleanCode, codeFromBytes, RECOVERY_LENGTH } from '@/lib/codes';
import { actions, getState, type BackupProblem } from '@/store/app';
import { deleteJournal, readJournal, saveEntry } from './journal';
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
let saving: Promise<void> = Promise.resolve();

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

/** Saves when something changed, or every time with `always`. Runs one at a time. */
export const saveBackup = (always = false): Promise<void> => {
  saving = saving.catch(() => undefined).then(() => saveNow(always));
  return saving;
};

export const newRecoveryCode = async (): Promise<string> => codeFromBytes(await getRandomBytesAsync(RECOVERY_LENGTH));

/** Makes the first save, and only then turns backup on. Throws when it fails, so nobody thinks they're covered. */
export const turnOnBackup = async (code: string): Promise<void> => {
  const file = await fileNow();
  if (!file) throw new OnlineError('journal');
  const device = await randomHex(DEVICE_BYTES);
  const savedAt = await send(code, device, file);
  await keepCode(code);
  actions.setBackup({ on: true, device, savedAt, problem: null });
};

/** Deletes the copy on the server. When another phone uses it now, it only stops here. */
export const turnOffBackup = async (): Promise<void> => {
  await saving;
  const code = await savedCode();
  if (code && getState().backup.problem !== 'otherPhone') await call('delete_backup', { id: await idFor(code) });
  await keepCode(null);
  lastSaved = '';
  actions.setBackup({ on: false, device: '', savedAt: null, problem: null });
};

export type Found = { code: string; savedAt: string; file: BackupFile };

/** Finds and opens a backup without changing anything on this phone. Returns null when the code matches nothing. */
export const findBackup = async (typed: string): Promise<Found | null> => {
  const code = cleanCode(typed);
  if (code.length !== RECOVERY_LENGTH) return null;
  const found = await call<{ data: string; savedAt: string } | null>('load_backup', { id: await idFor(code) });
  if (!found) return null;
  const file = readBackup(await unlock(found.data, code));
  return file ? { code, savedAt: found.savedAt, file } : null;
};

/** Replaces what's on this phone with the backup, and makes this the phone that saves it from now on. */
export const restoreBackup = async ({ code, savedAt, file }: Found): Promise<void> => {
  // Saving stays off until everything is back, so a half-restored phone can't overwrite the good copy.
  actions.setBackup({ on: false });
  await saving;
  await deleteJournal();
  if (!(await readJournal())) throw new OnlineError('journal');
  for (const entry of file.journal) await saveEntry(entry);
  const device = await randomHex(DEVICE_BYTES);
  await call('take_backup', { id: await idFor(code), device });
  await keepCode(code);
  lastSaved = '';
  const online = { ...file.state.online, moving: file.state.online.on };
  actions.restore({ ...file.state, online }, { on: true, device, savedAt, problem: null });
};
