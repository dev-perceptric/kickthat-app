/* Pure rules for moving things up to now. No runtime imports with the @ alias, so node tests can load this file. */
import type { AppState, Notice, Tracked } from '@/store/app';
import { runningChallenge } from './challenges';
import { dayTotals } from './cutback';
import { toKey, type DayKey } from './dates';
import { addEarned, EARN_MINUTES } from './earn';
import { switchGoal } from './goals';
import { advance, currentLevel } from './stepdown';
import { earnedWear, WARDROBE } from '../data/wardrobe';

const AT_ZERO: Notice = { title: 'You reached zero', text: 'You stepped down all the way. Your day counter starts now, and every day before this still counts.' };
const AT_TARGET: Notice = { title: 'You reached your goal', text: 'You stepped down to the amount you chose. This is your daily limit now, and you can change it anytime.' };

const moveHabit = (s: AppState, habit: Tracked, now: Date): { habit: Tracked; notice?: Notice } => {
  if (!habit.stepDown) return { habit };
  const { plan, limits, finished } = advance(habit.stepDown, dayTotals(s.uses, habit.id, habit.unit), toKey(now));
  if (finished && currentLevel(plan) === 0) return { habit: switchGoal(s, habit, 'quit', now), notice: AT_ZERO };
  const plans = [...habit.plans, ...limits];
  if (finished) return { habit: { ...habit, plans, stepDown: undefined }, notice: AT_TARGET };
  return plan === habit.stepDown ? { habit } : { habit: { ...habit, plans, stepDown: plan } };
};

const finishedChallenge = (s: AppState, now: Date, today: DayKey): Partial<AppState> => {
  if (!s.challenge) return {};
  const view = runningChallenge(s, now);
  if (!view) return { challenge: null };
  if (!view.done) return {};
  return {
    challenge: null,
    badges: [...s.badges, { id: s.challenge.id, day: today }],
    notice: {
      title: `You finished ${view.challenge.title}`,
      text: 'You earned a badge. Your pet wears a scarf for your first one.',
      share: { big: String(view.challenge.goal), line: view.challenge.id === 'dryMonth' ? 'days. Challenge done.' : `${view.challenge.unit}. Challenge done.` },
    },
  };
};

/** Everything that time alone can change: step-down weeks, finished challenges and ended focus sessions. Empty when nothing moved. */
export const catchUp = (s: AppState, now: Date): Partial<AppState> => {
  if (!s.onboarded) return {};
  const today = toKey(now);
  const moved = s.habits.map((habit) => moveHabit(s, habit, now));
  const habits = moved.map((item) => item.habit);
  const notice = moved.find((item) => item.notice)?.notice;
  const ended = s.focusUntil !== null && s.focusUntil <= now.getTime();
  const sameDay = s.focusUntil !== null && toKey(new Date(s.focusUntil)) === today;
  const challenge = finishedChallenge(s, now, today);
  // Counted after the challenge, so a first badge brings its scarf along right away.
  const fresh = earnedWear({ ...s, ...challenge }, now).filter((id) => !s.wardrobe.includes(id));
  const gift = WARDROBE.find((item) => item.id === fresh[0]);
  return {
    ...(gift ? { wardrobe: [...s.wardrobe, ...fresh] } : {}),
    // News about the plan or a challenge matters more, so those replace this one.
    ...(gift && !s.notice ? { notice: { title: 'Something new for your pet', text: `You earned the ${gift.name.toLowerCase()}. Tap your pet on Progress to change what it wears.` } } : {}),
    ...(habits.some((habit, index) => habit !== s.habits[index]) ? { habits } : {}),
    ...challenge,
    ...(notice ? { notice } : {}),
    ...(ended ? { focusUntil: null } : {}),
    ...(ended && sameDay ? { earn: addEarned(s.earn, today, 'focus', EARN_MINUTES.focus) } : {}),
  };
};
