import type { Entry } from '@/services/journal';
import type { AppState } from '@/store/app';

/** Things that belong to one phone or to the Apple ID. They never go into a backup. */
type PhoneOnly = 'plus' | 'privacy' | 'blocker' | 'focusUntil' | 'notice' | 'backup';
export type BackupState = Omit<AppState, PhoneOnly>;
export type BackupFile = { version: number; state: BackupState; journal: Entry[] };

export const BACKUP_VERSION = 1;

export const pickBackup = (state: AppState): BackupState => {
  const { plus: _plus, privacy: _privacy, blocker: _blocker, focusUntil: _focus, notice: _notice, backup: _backup, ...rest } = state;
  return rest;
};

/** Reads an opened backup. Returns null when it isn't one of ours, or comes from a newer app. */
export const readBackup = (text: string): BackupFile | null => {
  try {
    const file = JSON.parse(text) as Partial<BackupFile> | null;
    if (!file || typeof file.version !== 'number' || file.version > BACKUP_VERSION) return null;
    if (!file.state || !Array.isArray(file.state.habits) || !Array.isArray(file.journal)) return null;
    return file as BackupFile;
  } catch {
    return null;
  }
};
