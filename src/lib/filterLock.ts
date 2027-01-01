/* Pure rules for the adult filter lock. */
const HOURS = 24;
const MS_PER_HOUR = 3_600_000;
export const LOCK_WAIT_MS = HOURS * MS_PER_HOUR;

/** `unlockAt` is set when someone asks to turn the filter off. ISO time. */
export type FilterLock = { on: boolean; unlockAt: string | null };

export const startUnlock = (now: Date): string => new Date(now.getTime() + LOCK_WAIT_MS).toISOString();

/** True when the filter can be turned off now. */
export const canTurnOff = (lock: FilterLock, now: Date): boolean => !lock.on || (lock.unlockAt !== null && new Date(lock.unlockAt).getTime() <= now.getTime());
