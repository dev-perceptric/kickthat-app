import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import type { LanguageChoice } from '@/i18n/language';
import type { ChallengeId } from '@/data/challenges';
import { unitOf, type HabitId, type UnitId } from '@/data/habits';
import type { Normal } from '@/lib/activity';
import { catchUp } from '@/lib/catchUp';
import type { WatchWin } from '@/services/screenTime';
import { addWatchWins } from '@/lib/watch';
import type { Slot, WearId } from '@/data/wardrobe';
import type { ActiveChallenge } from '@/lib/challenges';
import { dayTotals, withPlan, type CutPlan } from '@/lib/cutback';
import { addDays, todayKey, toKey, type DayKey } from '@/lib/dates';
import { addEarned, EARN_MINUTES, spend, stepMinutes, type EarnDay, type EarnKind } from '@/lib/earn';
import type { FilterLock } from '@/lib/filterLock';
import { switchGoal } from '@/lib/goals';
import { daysBetween, type Banked } from '@/lib/progress';
import { buildLevels, canStepDown, currentLevel, easeStep, type Break, type StepDown } from '@/lib/stepdown';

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
  /** Set when the habit isn't counted in its usual unit, like cigarettes or Vietnamese alcohol units. */
  unit?: UnitId;
  banked?: Banked;
  /** What they used on a normal day, and when we started comparing. */
  normal?: Normal;
  /** A running step-down plan. */
  stepDown?: StepDown;
  /** Logging first, to find the normal amount for a step-down plan. */
  baseline?: { from: DayKey; target: number; weeks: number };
  /** A running tolerance break. */
  tbreak?: Break;
  /** Their own rules after a tolerance break. */
  rules?: string;
};

/** One logged use of a cut-back habit, in that habit's unit. */
export type UseLog = { id: string; at: string; habit: HabitId; amount: number; unit?: UnitId };
export type UrgeLog = { id: string; at: string; habit: HabitId; outcome: 'won' | 'slip'; trigger?: string; helped?: string; seconds: number };
export type SlipLog = { id: string; at: string; habit: HabitId; trigger: string; feeling: string; change: string };
export type CheckIn = { mood: number; craving: number; note: string };

/** A one-time message on Today, with an optional card to share. */
export type Notice = { title: string; text: string; share?: { big: string; line: string } };
export type Savings = { name: string; price: number; base: number };

export type BlockMode = 'pause' | 'hard' | 'earn';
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
  /** Total minutes a day for the picked apps. */
  dailyLimit: { on: boolean; minutes: number };
};

export type Reminders = { pledge: boolean; pledgeTime: string; checkIn: boolean; checkInTime: string; notes: boolean };

/** Buddies and groups. Off until someone turns them on, and nothing is sent before that. */
export type Online = {
  on: boolean;
  /** The name other people see. */
  name: string;
  shareDays: boolean;
  shareHabit: boolean;
  /** Push alerts from buddies and groups. */
  alerts: boolean;
  /** Proves this is the same person after moving to a new phone. Usually one. More while it's not clear which one counts. */
  moveSecrets: string[];
  /** The secret that replaces them, kept from before the server is asked until it answers. */
  moveNext: string;
  /** Still has to take over the account from before, after a restore or a lost sign-in. */
  moving: boolean;
  /** Kept here so the Urge screen can ask for help right away. */
  buddies: { id: string; name: string }[];
};

export type BackupProblem = 'offline' | 'otherPhone' | 'noCode' | 'journal' | 'tooBig';
/** The locked backup. Its recovery code lives in the keychain, never here. */
export type Backup = { on: boolean; device: string; savedAt: string | null; problem: BackupProblem | null };

/** What the pet wears. Null means they took it off, and missing means they never chose. */
export type Outfit = Partial<Record<Slot, WearId | null>>;

export type AppState = {
  language: LanguageChoice;
  /** Verses and prayers. Off until they ask for it. */
  faith: boolean;
  outfit: Outfit;
  /** Things they've been told about already. */
  wardrobe: WearId[];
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
  /** Lesson ids. Shared lessons are the day number, and a habit's own look like `weed-4`. */
  lessonsDone: string[];
  reminders: Reminders;
  privacy: { faceId: boolean };
  blocker: Blocker;
  plus: boolean;
  challenge: ActiveChallenge | null;
  badges: { id: ChallengeId; day: DayKey }[];
  savings: Savings | null;
  earn: EarnDay;
  /** They let us count steps. */
  walk: boolean;
  /** Plans written for a trigger, from Insights. */
  triggerPlans: Record<string, string>;
  /** When the current focus session ends, in milliseconds. */
  focusUntil: number | null;
  notice: Notice | null;
  /** The AI coach. Off until someone agrees to send it messages. */
  coach: { on: boolean; day: DayKey; asked: number };
  online: Online;
  backup: Backup;
};

const STORAGE_KEY = 'kickthat.state.v1';
const SAVE_DELAY_MS = 250;
const ID_RADIX = 36;
const ID_RANDOM_START = 2;
const DEFAULT_PASS_MINUTES = 5;
const DEFAULT_LIMIT_MINUTES = 60;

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
  faith: false,
  language: 'auto',
  outfit: {},
  wardrobe: [],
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
    dailyLimit: { on: false, minutes: DEFAULT_LIMIT_MINUTES },
  },
  plus: false,
  challenge: null,
  badges: [],
  savings: null,
  earn: { day: '', got: {}, spent: 0 },
  walk: false,
  triggerPlans: {},
  focusUntil: null,
  notice: null,
  coach: { on: false, day: '', asked: 0 },
  online: { on: false, name: '', shareDays: true, shareHabit: false, alerts: true, moveSecrets: [], moveNext: '', moving: false, buddies: [] },
  backup: { on: false, device: '', savedAt: null, problem: null },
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

/** Fields added after a save was made get their defaults here. */
const hydrate = (saved: Partial<AppState>): AppState => ({
  ...initialState,
  ...saved,
  habits: (saved.habits ?? []).map((habit) => ({ ...habit, goal: habit.goal ?? 'quit', plans: habit.plans ?? [] })),
  // Lessons used to be saved as day numbers.
  lessonsDone: (saved.lessonsDone ?? []).map(String),
  reminders: { ...initialState.reminders, ...saved.reminders },
  blocker: { ...initialState.blocker, ...saved.blocker },
  coach: { ...initialState.coach, ...saved.coach },
  online: { ...initialState.online, ...saved.online },
  backup: { ...initialState.backup, ...saved.backup },
});

const load = (): AppState => {
  try {
    const raw = backend.read();
    return raw ? hydrate(JSON.parse(raw) as Partial<AppState>) : initialState;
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

/** Writes now. For things that must survive even if the app closes in the next moment. */
export const saveState = (): void => {
  clearTimeout(saveTimer);
  backend.write(JSON.stringify(state));
};

export const getState = (): AppState => state;

export const setState = (update: (current: AppState) => Partial<AppState>): void => {
  state = { ...state, ...update(state) };
  notify();
  scheduleSave();
};

export const subscribe = (listener: () => void): (() => void) => {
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

const earned = (s: AppState, kind: Exclude<EarnKind, 'steps'>): EarnDay => addEarned(s.earn, todayKey(), kind, EARN_MINUTES[kind]);

/** Cutting back, counted in this unit. Starts fresh when the goal or the unit changes. */
const cuttingIn = (s: AppState, habit: Tracked, unit: UnitId | undefined): Tracked =>
  habit.goal === 'cutback' && habit.unit === unit ? habit : { ...switchGoal(s, habit, 'cutback', new Date()), unit };

/* ---------- actions ---------- */

export const actions = {
  setProfile: (profile: Partial<Pick<AppState, 'name' | 'age' | 'source' | 'why'>>) => setState(() => profile),

  /** Picks or unpicks a habit during onboarding or from Me. */
  toggleHabit: (id: HabitId, unit?: UnitId) =>
    setState((s) => {
      const has = s.habits.some((habit) => habit.id === id);
      const habits = has
        ? s.habits.filter((habit) => habit.id !== id)
        : [...s.habits, { id, startedAt: new Date().toISOString(), pastRuns: [], dollarsPerWeek: 0, minutesPerDay: 0, goal: 'quit' as const, plans: [], unit }];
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
    setState((s) => ({
      habits: updateHabit(s.habits, id, (h) => {
        const switched = h.goal !== goal;
        const totals = dayTotals(s.uses, id, h.unit);
        const plans = goal === 'cutback' && limits ? withPlan(switched ? [] : h.plans, limits, totals, todayKey()) : [];
        // Setting a goal by hand ends a step-down plan or a break.
        const base = switched ? switchGoal(s, h, goal, new Date()) : { ...h, stepDown: undefined, baseline: undefined, tbreak: undefined };
        return { ...base, plans };
      }),
    })),

  /** Three days of logging first, for people who don't know their normal amount. */
  startBaseline: (id: HabitId, unit: UnitId | undefined, target: number, weeks: number) =>
    setState((s) => ({
      habits: updateHabit(s.habits, id, (h) =>
        canStepDown(id) ? { ...cuttingIn(s, h, unit), plans: [], stepDown: undefined, baseline: { from: todayKey(), target, weeks } } : h,
      ),
    })),

  /** Starts a step-down plan today, or tomorrow when something is already logged today. */
  startStepDown: (id: HabitId, plan: { unit: UnitId | undefined; normal: number; target: number; weeks: number }) =>
    setState((s) => ({
      habits: updateHabit(s.habits, id, (h) => {
        if (!canStepDown(id)) return h;
        const today = todayKey();
        const weekStart = dayTotals(s.uses, id, plan.unit).get(today) ? addDays(today, 1) : today;
        const levels = buildLevels(plan.normal, plan.target, plan.weeks, unitOf({ id, unit: plan.unit })?.step ?? 1);
        const base = cuttingIn(s, h, plan.unit);
        const kept = base.plans.filter((item) => item.from < weekStart);
        return {
          ...base,
          plans: [...kept, { from: weekStart, dailyMax: levels[0] ?? plan.target, freeDays: 0 }],
          baseline: undefined,
          stepDown: { levels, index: 0, weekStart },
          normal: { from: base.normal?.from ?? weekStart, amount: plan.normal },
        };
      }),
    })),

  /** Adds a smaller step. When there is none, this step gets a fresh week. */
  easeStepDown: (id: HabitId) =>
    setState((s) => ({
      habits: updateHabit(s.habits, id, (h) => {
        if (!h.stepDown) return h;
        const today = todayKey();
        const stepDown = easeStep(h.stepDown, h.normal?.amount ?? 0, unitOf(h)?.step ?? 1, today) ?? { ...h.stepDown, weekStart: today };
        return { ...h, stepDown, plans: [...h.plans.filter((item) => item.from < today), { from: today, dailyMax: currentLevel(stepDown), freeDays: 0 }] };
      }),
    })),

  /** The normal amount for a cut-back habit, so savings can be worked out. */
  setNormal: (id: HabitId, amount: number) =>
    setState((s) => ({ habits: updateHabit(s.habits, id, (h) => ({ ...h, normal: { from: toKey(new Date(h.startedAt)), amount } })) })),

  startBreak: (id: HabitId, days: number) =>
    setState((s) => ({
      habits: updateHabit(s.habits, id, (h) => ({
        ...(h.goal === 'quit' ? h : switchGoal(s, h, 'quit', new Date())),
        tbreak: { from: todayKey(), days },
        rules: undefined,
      })),
    })),

  /** Ends the break and keeps the day counter going. */
  endBreak: (id: HabitId) => setState((s) => ({ habits: updateHabit(s.habits, id, (h) => ({ ...h, tbreak: undefined })) })),

  /** Goes back with their own rules, and logs without a limit. */
  setRules: (id: HabitId, rules: string) =>
    setState((s) => ({ habits: updateHabit(s.habits, id, (h) => ({ ...switchGoal(s, h, 'cutback', new Date()), rules })) })),

  startChallenge: (id: ChallengeId) => setState((s) => ({ challenge: { id, from: todayKey(), ticks: [], base: s.lessonsDone.length, habit: s.focus ?? undefined } })),

  stopChallenge: () => setState(() => ({ challenge: null })),

  tickChallenge: () => setState((s) => (s.challenge ? { challenge: { ...s.challenge, ticks: addOnce(s.challenge.ticks, todayKey()) } } : {})),

  setSavings: (savings: Savings | null) => setState(() => ({ savings })),

  earn: (kind: Exclude<EarnKind, 'steps'>) => setState((s) => ({ earn: earned(s, kind) })),

  setWalk: (walk: boolean) => setState(() => ({ walk })),

  earnSteps: (steps: number) => setState((s) => (stepMinutes(steps) > 0 ? { earn: addEarned(s.earn, todayKey(), 'steps', stepMinutes(steps)) } : {})),

  /** Takes minutes from today's balance. Returns false when there aren't enough. */
  spendMinutes: (minutes: number): boolean => {
    const earn = spend(state.earn, todayKey(), minutes);
    if (earn) setState(() => ({ earn }));
    return earn !== null;
  },

  setTriggerPlan: (trigger: string, plan: string) => setState((s) => ({ triggerPlans: { ...s.triggerPlans, [trigger]: plan } })),

  setFocusUntil: (focusUntil: number | null) => setState(() => ({ focusUntil })),

  clearNotice: () => setState(() => ({ notice: null })),

  /** Moves plans, challenges and focus sessions up to now. Does nothing when there is nothing to move. */
  catchUp: () => {
    const change = catchUp(state, new Date());
    if (Object.keys(change).length > 0) setState(() => change);
  },

  setLanguage: (language: LanguageChoice) => setState(() => ({ language })),

  setFaith: (faith: boolean) => setState(() => ({ faith })),

  wear: (slot: Slot, id: WearId | null) => setState((s) => ({ outfit: { ...s.outfit, [slot]: id } })),

  setDoctorOk: () => setState(() => ({ doctorOk: true })),

  logUse: (habit: HabitId, amount: number, at: Date) =>
    setState((s) => ({ uses: [{ id: newId(), at: at.toISOString(), habit, amount, unit: s.habits.find((h) => h.id === habit)?.unit }, ...s.uses] })),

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

  pledge: () => setState((s) => ({ earn: earned(s, 'pledge'), pledgedDays: addOnce(s.pledgedDays, todayKey()) })),

  kickIt: () => setState((s) => ({ doneDays: addOnce(s.doneDays, todayKey()) })),

  saveCheckIn: (checkIn: CheckIn) => setState((s) => ({ earn: earned(s, 'checkIn'), checkIns: { ...s.checkIns, [todayKey()]: checkIn } })),

  logUrge: (urge: Omit<UrgeLog, 'id' | 'at'>) =>
    setState((s) => ({ urges: [{ ...urge, id: newId(), at: new Date().toISOString() }, ...s.urges] })),

  /** Urges beaten on the Watch. They count for the habit shown on Today. Ones saved before are skipped. */
  logWatchWins: (wins: WatchWin[]) =>
    setState((s) => {
      const urges = s.focus ? addWatchWins(s.urges, wins, s.focus) : null;
      return urges ? { urges } : {};
    }),

  /** Adds what set off the last urge, or what helped. Both are optional. */
  noteLastUrge: (note: Pick<UrgeLog, 'trigger' | 'helped'>) =>
    setState((s) => ({ urges: s.urges.map((urge, index) => (index === 0 ? { ...urge, ...note } : urge)) })),

  /** Ends the current run. Total days and best streak keep it. */
  logSlip: (slip: Omit<SlipLog, 'id' | 'at'>, restartBreak = false) =>
    setState((s) => {
      const now = new Date();
      return {
        slips: [{ ...slip, id: newId(), at: now.toISOString() }, ...s.slips],
        habits: updateHabit(s.habits, slip.habit, (h) => ({
          ...h,
          pastRuns: [...h.pastRuns, daysBetween(new Date(h.startedAt), now)],
          startedAt: now.toISOString(),
          tbreak: h.tbreak && restartBreak ? { ...h.tbreak, from: toKey(now) } : h.tbreak,
        })),
      };
    }),

  finishLesson: (id: string) =>
    setState((s) => (s.lessonsDone.includes(id) ? {} : { earn: earned(s, 'lesson'), lessonsDone: [...s.lessonsDone, id] })),

  setReminders: (reminders: Partial<Reminders>) => setState((s) => ({ reminders: { ...s.reminders, ...reminders } })),

  setPrivacy: (privacy: Partial<AppState['privacy']>) => setState((s) => ({ privacy: { ...s.privacy, ...privacy } })),

  setBlocker: (blocker: Partial<Blocker>) => setState((s) => ({ blocker: { ...s.blocker, ...blocker } })),

  setCoach: (on: boolean) => setState((s) => ({ coach: { ...s.coach, on } })),

  /** Counts a message the coach answered today. */
  countCoach: () =>
    setState((s) => {
      const day = todayKey();
      return { coach: { ...s.coach, day, asked: s.coach.day === day ? s.coach.asked + 1 : 1 } };
    }),

  setOnline: (online: Partial<Online>) => setState((s) => ({ online: { ...s.online, ...online } })),

  /** Their account now belongs to another phone, so buddies and groups stop here. Today tells them why. */
  buddiesMoved: () =>
    setState((s) => ({
      online: { ...s.online, on: false, moving: false, moveSecrets: [], moveNext: '', buddies: [] },
      notice: { title: 'Your buddies moved', text: "Your buddies and groups aren't on this phone any more. If you set up another phone, you'll find them there. Your days and journal are still here." },
    })),

  setBackup: (backup: Partial<Backup>) => setState((s) => ({ backup: { ...s.backup, ...backup } })),

  /** Opens the app for someone who came to support a buddy. They have no habit, so the daily reminders are off. */
  startSupporting: (name: string, age: string) => 
    setState((s) => ({ onboarded: true, habits: [], focus: null, name, age, reminders: { ...s.reminders, pledge: false, checkIn: false, notes: false } })),

  /** Puts a backup on this phone. Plus, Face ID and the blocker belong to the phone, so they stay as they are. */
  restore: (saved: Partial<AppState>, backup: Backup) =>
    setState((s) => ({ ...hydrate(saved), plus: s.plus, privacy: s.privacy, blocker: s.blocker, focusUntil: s.focusUntil, notice: null, backup })),

  setPlus: (plus: boolean) => setState(() => ({ plus })),

  /** Deletes everything stored on this phone and returns to onboarding. A paid plan belongs to the Apple ID, so Plus stays on. */
  deleteEverything: () => {
    clearTimeout(saveTimer);
    backend.clear();
    state = { ...initialState, plus: state.plus };
    notify();
  },
};
