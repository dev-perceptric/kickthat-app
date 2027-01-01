import { requireOptionalNativeModule } from 'expo';

import type { Blocker } from '@/store/app';

/**
 * Apple Screen Time blocking (iPhone only), from our own Swift module in modules/screen-time.
 * On Android, web and Expo Go the module is missing, and every call here is a safe no-op.
 */
type Native = {
  authorizationStatus: () => 'approved' | 'denied' | 'notDetermined';
  requestAuthorization: () => Promise<boolean>;
  pickApps: () => Promise<number>;
  pickedCount: () => number;
  applyRules: (rules: NativeRules) => void;
  reconcile: () => void;
  grantPass: (minutes: number) => void;
  endPass: () => void;
  takePassRequest: () => number;
  startFocus: (minutes: number, keepApps: boolean) => number;
  stats: () => Stats;
  countBackedOut: () => void;
  setWidget: (widget: WidgetData) => void;
  clearAll: () => void;
  takeRoute: () => string;
  takeWatchWins: () => WatchWin[];
  addListener: (event: 'onRoute' | 'onWatch', listener: () => void) => { remove: () => void };
};

/** What the widgets show. `startedAt` lets a quit counter move on its own; `days` is used when it is 0. */
export type WidgetData = { startedAt: number; days: number; level: number; language: string };

/** An urge beaten on the Watch. `at` is in seconds since 1970. */
export type WatchWin = { id: string; at: number; seconds: number };

/** `limitHit` and `extraUsed` are 1 or 0. */
type Stats = { passesToday: number; backedOut: number; limitHit: number; extraUsed: number };
const NO_STATS: Stats = { passesToday: 0, backedOut: 0, limitHit: 0, extraUsed: 0 };

type NativeRules = {
  mode: Blocker['mode'];
  adultFilter: boolean;
  scheduleOn: boolean;
  scheduleStart: number;
  scheduleEnd: number;
  limitMinutes: number;
  title: string;
  subtitle: string;
};

const native = requireOptionalNativeModule<Native>('KickThatScreenTime');

const MINUTES_PER_HOUR = 60;
const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const FRESH_MINUTES = 10;
/** A pass request older than this is ignored, so an old tap doesn't open the pause screen later. */
const REQUEST_FRESH_MS = FRESH_MINUTES * SECONDS_PER_MINUTE * MS_PER_SECOND;

const FIRST_WAIT = 15;
const SECOND_WAIT = 30;
const THIRD_WAIT = 60;
const LONGEST_WAIT = 90;
/** Waits before a pass, in seconds. Each pass today makes the next wait longer; it resets at midnight. */
const WAITS = [FIRST_WAIT, SECOND_WAIT, THIRD_WAIT, LONGEST_WAIT] as const;

export const screenTime = {
  available: native !== null,

  isAuthorized: (): boolean => native?.authorizationStatus() === 'approved',

  requestAccess: async (): Promise<boolean> => {
    if (!native) return false;
    try {
      return await native.requestAuthorization();
    } catch {
      return false;
    }
  },

  /** Opens Apple's picker. Returns the new count, or null when cancelled or not available. */
  pickApps: async (): Promise<number | null> => {
    if (!native) return null;
    const count = await native.pickApps();
    return count < 0 ? null : count;
  },

  pickedCount: (): number => native?.pickedCount() ?? 0,

  apply: (blocker: Blocker, shield: { title: string; subtitle: string }): void => {
    native?.applyRules({
      mode: blocker.mode,
      adultFilter: blocker.adultFilter,
      scheduleOn: blocker.schedule.on,
      scheduleStart: toMinutes(blocker.schedule.start),
      scheduleEnd: toMinutes(blocker.schedule.end),
      limitMinutes: blocker.dailyLimit.on ? blocker.dailyLimit.minutes : 0,
      title: shield.title,
      subtitle: shield.subtitle,
    });
  },

  reconcile: (): void => native?.reconcile(),

  grantPass: (minutes: number): void => native?.grantPass(minutes),

  /** True when the block screen asked to open the pause screen in the last few minutes. */
  takePassRequest: (): boolean => {
    const at = native?.takePassRequest() ?? 0;
    return at > 0 && Date.now() - at * MS_PER_SECOND < REQUEST_FRESH_MS;
  },

  stats: (): Stats => native?.stats() ?? NO_STATS,

  /** Blocks the picked apps now. Returns when it ends, in milliseconds, or null when it could not start. */
  startFocus: (minutes: number, keepApps: boolean): number | null => {
    const until = native?.startFocus(minutes, keepApps) ?? 0;
    return until > 0 ? until * MS_PER_SECOND : null;
  },

  countBackedOut: (): void => native?.countBackedOut(),

  /** Seconds to breathe before the next pass. */
  waitSeconds: (passesToday: number): number => WAITS[Math.min(passesToday, WAITS.length - 1)] ?? WAITS[0],

  setWidget: (widget: WidgetData): void => native?.setWidget(widget),

  /** Urges beaten on the Watch that aren't saved yet. */
  takeWatchWins: (): WatchWin[] => native?.takeWatchWins() ?? [],
  onWatch: (listener: () => void): (() => void) => {
    const subscription = native?.addListener('onWatch', listener);
    return () => subscription?.remove();
  },

  clearAll: (): void => native?.clearAll(),

  /** The screen Siri or Control Center just asked for, once. */
  takeRoute: (): string => native?.takeRoute() ?? '',
  onRoute: (listener: () => void): (() => void) => {
    const subscription = native?.addListener('onRoute', listener);
    return () => subscription?.remove();
  },
};

export const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return (hours ?? 0) * MINUTES_PER_HOUR + (minutes ?? 0);
};
