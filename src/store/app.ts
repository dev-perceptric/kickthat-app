import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import type { HabitId } from '@/data/habits';
import { dayTotals, withPlan, type CutPlan } from '@/lib/cutback';
import { todayKey, type DayKey } from '@/lib/dates';
import type { FilterLock } from '@/lib/filterLock';
import { daysBetween, statsFor } from '@/lib/progress';

export type Goal = 'quit' | 'cutback';

export type Tracked = {
  id: HabitId;
  /** When the current run started: the quit date, or the last slip. ISO time. */
  startedAt: string;
  /** Lengths in days of runs that ended in a slip. They still count toward total days. */
  pastRuns: number[];
  dollarsPerWeek: number;
  minutesPerDay: number;
  /** Name for the "Something else" habit. */
  name?: string;
  goal: Goal;
  /** Cut-back limits, oldest first. Empty means track only, with no target. */
  plans: CutPlan[];
};

/** One logged use of a cut-back habit, in that habit's unit. */
export type UseLog = { id: string; at: string; habit: HabitId; amount: number };
export type UrgeLog = { id: string; at: string; habit: HabitId; outcome: 'won' | 'slip'; trigger?: string; seconds: number };
export type SlipLog = { id: string; at: string; habit: HabitId; trigger: string; feeling: string; change: string };
export type CheckIn = { mood: number; craving: number; note: string };

export type BlockMode = 'pause' | 'hard';
export type Blocker = {
  /** Screen Time access granted. */
  authorized: boolean;
  /** How many apps, categories and sites are picked. The picks themselves live in native code as tokens. */
  picked: number;
  mode: BlockMode;
  /** Adult-site filter in Safari and other browsers. */
  adultFilter: boolean;
  /** Turning the filter off takes a day while this is on. */
  filterLock: FilterLock;
  /** Block hours, as "HH:MM". */
  schedule: { on: boolean; start: string; end: string };
  /** Minutes a pass stays open. */
  passMinutes: number;
};

export type Reminders = { pledge: boolean; pledgeTime: string; checkIn: boolean; checkInTime: string; notes: boolean };

export type AppState = {
  onboarded: boolean;
  name: string;
  age: string;
  source: string;
  habits: Tracked[];
  /** The habit shown big on Today. */
  focus: HabitId | null;
  answers: Record<string, number>;
  triggers: string[];
  why: string;
  pledgedDays: DayKey[];
  /** Days closed with Kick it. */
  doneDays: DayKey[];
  checkIns: Record<DayKey, CheckIn>;
  urges: UrgeLog[];
  slips: SlipLog[];
  uses: UseLog[];
  /** They told us a doctor is helping them stop drinking safely. */
  doctorOk: boolean;
  /** Lesson days finished in the 30-day program. */
  lessonsDone: number[];
  reminders: Reminders;
  privacy: { faceId: boolean };
  blocker: Blocker;
  plus: boolean;
};

const STORAGE_KEY = 'kickthat.state.v1';
const SAVE_DELAY_MS = 250;
const ID_RADIX = 36;
const ID_RANDOM_START = 2;
const DEFAULT_PASS_MINUTES = 5;

export const initialState: AppState = {
  onboarded: false,
  name: '',
  age: '',
  source: '',
  habits: [],
  focus: null,
  answers: {},
  triggers: [],
  why: '',
  pledgedDays: [],
  doneDays: [],
  checkIns: {},
  urges: [],
  slips: [],
  uses: [],
  doctorOk: false,
  lessonsDone: [],
  reminders: { pledge: true, pledgeTime: '08:00', checkIn: true, checkInTime: '21:00', notes: true },
  privacy: { faceId: false },
  blocker: {
    authorized: false,
    picked: 0,
    mode: 'pause',
    adultFilter: false,
    filterLock: { on: false, unlockAt: null },
    schedule: { on: false, start: '22:00', end: '07:00' },
    passMinutes: DEFAULT_PASS_MINUTES,
  },
  plus: false,
};

type Backend = { read: () => string | null; write: (value: string) => void; clear: () => void };

const webBackend: Backend = {
  read: () => globalThis.localStorage?.getItem(STORAGE_KEY) ?? null,
  write: (value) => globalThis.localStorage?.setItem(STORAGE_KEY, value),
  clear: () => globalThis.localStorage?.removeItem(STORAGE_KEY),
};

const nativeBackend: Backend = {
  read: () => Storage.getItemSync(STORAGE_KEY),
  write: (value) => Storage.setItemSync(STORAGE_KEY, value),
  clear: () => {
    Storage.removeItemSync(STORAGE_KEY);
  },
};

const backend = Platform.OS === 'web' ? webBackend : nativeBackend;

const load = (): AppState => {
  try {
    const raw = backend.read();
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<AppState>;
    return {
      ...initialState,
      ...saved,
      // Fields added after the first build get their defaults here.
      habits: (saved.habits ?? []).map((habit) => ({ ...habit, goal: habit.goal ?? 'quit', plans: habit.plans ?? [] })),
      reminders: { ...initialState.reminders, ...saved.reminders },
      blocker: { ...initialState.blocker, ...saved.blocker },
    };
  } catch {
    return initialState;
  }
};

let state: AppState = load();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | undefined;

const notify = (): void => listeners.forEach((listener) => listener());

const scheduleSave = (): void => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => backend.write(JSON.stringify(state)), SAVE_DELAY_MS);
};

export const getState = (): AppState => state;

export const setState = (update: (current: AppState) => Partial<AppState>): void => {
  state = { ...state, ...update(state) };
  notify();
  scheduleSave();
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Read a slice of app state. Return stored values, never new arrays or objects, from the selector. */
export const useApp = <T>(selector: (current: AppState) => T): T =>
  useSyncExternalStore(subscribe, () => selector(state), () => selector(state));

export const newId = (): string => `${Date.now().toString(ID_RADIX)}${Math.random().toString(ID_RADIX).slice(ID_RANDOM_START)}`;

const toggle = <T>(list: T[], item: T): T[] => (list.includes(item) ? list.filter((value) => value !== item) : [...list, item]);
const addOnce = <T>(list: T[], item: T): T[] => (list.includes(item) ? list : [...list, item]);

const updateHabit = (habits: Tracked[], id: HabitId, change: (habit: Tracked) => Tracked): Tracked[] =>
  habits.map((habit) => (habit.id === id ? change(habit) : habit));

/* ---------- actions ---------- */

export const actions = {
  setProfile: (profile: Partial<Pick<AppState, 'name' | 'age' | 'source' | 'why'>>) => setState(() => profile),

  /** Picks or unpicks a habit during onboarding or from Me. */
  toggleHabit: (id: HabitId) =>
    setState((s) => {
      const has = s.habits.some((habit) => habit.id === id);
      const habits = has
        ? s.habits.filter((habit) => habit.id !== id)
        : [...s.habits, { id, startedAt: new Date().toISOString(), pastRuns: [], dollarsPerWeek: 0, minutesPerDay: 0, goal: 'quit' as const, plans: [] }];
      const focus = habits.some((habit) => habit.id === s.focus) ? s.focus : (habits[0]?.id ?? null);
      return { habits, focus };
    }),

  setHabitName: (id: HabitId, name: string) => setState((s) => ({ habits: updateHabit(s.habits, id, (h) => ({ ...h, name })) })),

  setHabitCosts: (id: HabitId, costs: { dollarsPerWeek?: number; minutesPerDay?: number }) =>
    setState((s) => ({ habits: updateHabit(s.habits, id, (h) => ({ ...h, ...costs })) })),

  /** Keeps one habit, for the free version. */
  keepOnly: (id: HabitId) => setState((s) => ({ habits: s.habits.filter((habit) => habit.id === id), focus: id })),

  /**
   * Sets quit or cut back. Limits are left out when someone only tracks.
   * Switching goals banks the days so far and starts a new run.
   */
  setGoal: (id: HabitId, goal: Goal, limits?: Omit<CutPlan, 'from'>) =>
    setState((s) => {
      const totals = dayTotals(s.uses, id);
      return {
        habits: updateHabit(s.habits, id, (h) => {
          const switched = h.goal !== goal;
          const kept = switched ? [] : h.plans;
          const plans = goal === 'cutback' && limits ? withPlan(kept, limits, totals, todayKey()) : [];
          if (!switched) return { ...h, plans };
          const now = new Date();
          return { ...h, goal, plans, pastRuns: s.onboarded ? [...h.pastRuns, statsFor(h, s.uses, now).current] : h.pastRuns, startedAt: now.toISOString() };
        }),
      };
    }),

  setDoctorOk: () => setState(() => ({ doctorOk: true })),

  logUse: (habit: HabitId, amount: number, at: Date) =>
    setState((s) => ({ uses: [{ id: newId(), at: at.toISOString(), habit, amount }, ...s.uses] })),

  removeUse: (id: string) => setState((s) => ({ uses: s.uses.filter((use) => use.id !== id) })),

  setFocus: (focus: HabitId) => setState(() => ({ focus })),

  answer: (key: string, option: number) => setState((s) => ({ answers: { ...s.answers, [key]: option } })),

  toggleTrigger: (trigger: string) => setState((s) => ({ triggers: toggle(s.triggers, trigger) })),

  /** Starts every habit's clock now and opens the app. */
  finishOnboarding: () =>
    setState((s) => {
      const now = new Date().toISOString();
      return {
        onboarded: true,
        habits: s.habits.map((habit) => ({ ...habit, startedAt: now })),
        pledgedDays: addOnce(s.pledgedDays, todayKey()),
      };
    }),

  pledge: () => setState((s) => ({ pledgedDays: addOnce(s.pledgedDays, todayKey()) })),

  kickIt: () => setState((s) => ({ doneDays: addOnce(s.doneDays, todayKey()) })),

  saveCheckIn: (checkIn: CheckIn) => setState((s) => ({ checkIns: { ...s.checkIns, [todayKey()]: checkIn } })),

  logUrge: (urge: Omit<UrgeLog, 'id' | 'at'>) =>
    setState((s) => ({ urges: [{ ...urge, id: newId(), at: new Date().toISOString() }, ...s.urges] })),

  /** Ends the current run. Total days and best streak keep it. */
  logSlip: (slip: Omit<SlipLog, 'id' | 'at'>) =>
    setState((s) => {
      const now = new Date();
      return {
        slips: [{ ...slip, id: newId(), at: now.toISOString() }, ...s.slips],
        habits: updateHabit(s.habits, slip.habit, (h) => ({
          ...h,
          pastRuns: [...h.pastRuns, daysBetween(new Date(h.startedAt), now)],
          startedAt: now.toISOString(),
        })),
      };
    }),

  finishLesson: (day: number) => setState((s) => ({ lessonsDone: addOnce(s.lessonsDone, day) })),

  setReminders: (reminders: Partial<Reminders>) => setState((s) => ({ reminders: { ...s.reminders, ...reminders } })),

  setPrivacy: (privacy: Partial<AppState['privacy']>) => setState((s) => ({ privacy: { ...s.privacy, ...privacy } })),

  setBlocker: (blocker: Partial<Blocker>) => setState((s) => ({ blocker: { ...s.blocker, ...blocker } })),

  setPlus: (plus: boolean) => setState(() => ({ plus })),

  /** Deletes everything stored on this phone and returns to onboarding. A paid plan belongs to the Apple ID, so Plus stays on. */
  deleteEverything: () => {
    clearTimeout(saveTimer);
    backend.clear();
    state = { ...initialState, plus: state.plus };
    notify();
  },
};
