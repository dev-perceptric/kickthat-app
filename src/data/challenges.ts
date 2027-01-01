/* eslint-disable ts-patterns/no-magic-numbers -- content: challenge lengths are data */
import type { IconName } from '../components/Icon';

export type ChallengeId = 'dryMonth' | 'firstWeek' | 'bed' | 'mornings' | 'move' | 'evenings' | 'checkIns' | 'lessons';

/** The "what helped" answer that the move challenge counts. */
export const MOVED = 'Moving my body';

export type Challenge = {
  id: ChallengeId;
  title: string;
  /** What to do, and why it helps. */
  detail: string;
  icon: IconName;
  goal: number;
  unit: string;
  /** Tracked with one tap a day. The others count from logs. */
  tap?: string;
  free?: boolean;
};

export const CHALLENGES: Challenge[] = [
  { id: 'firstWeek', title: 'First 7 days', detail: 'The first week is often the hardest, so reaching day 7 is a big deal.', icon: 'flame', goal: 7, unit: 'days', free: true },
  { id: 'dryMonth', title: 'Dry month', detail: '30 days without a drink, starting any day. A day counts when you open the app and nothing is logged.', icon: 'wineglass', goal: 30, unit: 'dry days', free: true },
  { id: 'bed', title: 'Phone out of bed', detail: 'Charge your phone across the room for 7 nights, so late scrolling takes more effort.', icon: 'moon', goal: 7, unit: 'nights', tap: 'My phone slept across the room' },
  { id: 'mornings', title: 'Phone-free mornings', detail: 'Keep your first 30 minutes screen-free for 7 days, so you set the tone of the day.', icon: 'sun', goal: 7, unit: 'mornings', tap: 'I kept my morning screen-free' },
  { id: 'move', title: 'Move when it hits', detail: 'Beat 10 urges by moving. Pick "Moving my body" after an urge passes.', icon: 'bolt', goal: 10, unit: 'urges' },
  { id: 'evenings', title: 'Screen-free evenings', detail: 'Put the phone away for the last hour of 5 evenings, because rest makes tomorrow easier.', icon: 'timer', goal: 5, unit: 'evenings', tap: 'I had a screen-free evening' },
  { id: 'checkIns', title: 'Check in 14 times', detail: 'Close 14 days with a check-in. It gives Insights enough to show your patterns.', icon: 'calendar', goal: 14, unit: 'check-ins' },
  { id: 'lessons', title: '7 lessons', detail: 'Finish 7 lessons at your own pace. Each one ends with a small task.', icon: 'book', goal: 7, unit: 'lessons' },
];
