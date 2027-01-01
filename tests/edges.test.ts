/* eslint-disable ts-patterns/no-magic-numbers -- test values */
/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { AppState, Tracked } from '../src/store/app';
import { HABITS } from '../src/data/habits';
import { catchUp } from '../src/lib/catchUp';
import { challengeOpen, type ActiveChallenge } from '../src/lib/challenges';
import { dayBefore, toKey } from '../src/lib/dates';
import { needsDoctor } from '../src/lib/safety';
import { advance, averageUse, waitingForLog, type StepDown } from '../src/lib/stepdown';

const key = (day: number): string => `2026-12-${String(day).padStart(2, '0')}`;
const at = (day: number, hour: number): string => new Date(2026, 11, day, hour).toISOString();
const now = new Date(2026, 11, 20, 9);
const logs = (amounts: Record<number, number>) => new Map(Object.entries(amounts).map(([day, amount]) => [key(Number(day)), amount]));

const habit = (id: Tracked['id'], since: number, more: Partial<Tracked> = {}): Tracked => ({
  id, startedAt: at(since, 8), pastRuns: [], dollarsPerWeek: 0, minutesPerDay: 0, goal: 'quit', plans: [], ...more,
});
const state = (change: Partial<AppState>): AppState =>
  ({
    onboarded: true, habits: [], focus: null, answers: {}, doctorOk: false, pledgedDays: [], doneDays: [], checkIns: {}, urges: [], slips: [], uses: [], lessonsDone: [],
    challenge: null, badges: [], earn: { day: '', got: {}, spent: 0 }, focusUntil: null, notice: null, wardrobe: ['beanie', 'leafHat', 'partyHat', 'crown', 'scarf'], outfit: {}, ...change,
  }) as unknown as AppState;
const active = (id: ActiveChallenge['id'], habitId?: Tracked['id']): ActiveChallenge => ({ id, from: key(1), ticks: [], base: 0, habit: habitId });

/** The first alcohol answer that raises the withdrawal warning. */
const flagged = (() => {
  for (const question of HABITS.alcohol.quiz) {
    const option = question.options.findIndex((item) => item.flag === 'alcoholWithdrawal');
    if (option >= 0) return { [`alcohol.${question.id}`]: option };
  }
  throw new Error('No alcohol question raises the withdrawal flag');
})();
const everyDay = Array.from({ length: 19 }, (_, index) => key(index + 1));

describe('people who need a doctor before they stop drinking', () => {
  const s = (change: Partial<AppState>) => state({ answers: flagged, habits: [habit('alcohol', 1)], focus: 'alcohol', pledgedDays: everyDay, ...change });

  it('are recognised', () => {
    assert.equal(needsDoctor('alcohol', s({})), true);
    assert.equal(needsDoctor('alcohol', s({ doctorOk: true })), false);
  });
  it('are not offered a first week or a dry month for alcohol', () => {
    assert.equal(challengeOpen('firstWeek', 'alcohol', s({})), false);
    assert.equal(challengeOpen('dryMonth', 'alcohol', s({})), false);
    assert.equal(challengeOpen('firstWeek', 'weed', s({ habits: [habit('weed', 1)] })), true);
  });
  it('never earn a badge for one that was already running', () => {
    for (const challenge of [active('firstWeek', 'alcohol'), { ...active('dryMonth'), from: '2026-11-01' }]) {
      const change = catchUp(s({ challenge }), now);
      assert.equal(change.challenge, null);
      assert.equal(change.badges, undefined);
    }
  });
  it('never earn a badge from alcohol urges', () => {
    const urges = Array.from({ length: 10 }, (_, index) => ({ id: String(index), at: at(index + 2, 9), habit: 'alcohol' as const, outcome: 'won' as const, helped: 'Moving my body', seconds: 1 }));
    assert.equal(catchUp(s({ challenge: active('move'), urges }), now).badges, undefined);
    assert.equal(catchUp(s({ challenge: active('move'), urges, doctorOk: true }), now).badges?.length, 1);
  });
});

describe('first 7 days', () => {
  it('follows the habit it started with, even when Today shows another one', () => {
    const s = state({ habits: [habit('porn', 19), habit('weed', 1)], focus: 'weed', challenge: active('firstWeek', 'porn') });
    assert.deepEqual(catchUp(s, now), {});
  });
});

describe('step-down edges', () => {
  const plan: StepDown = { levels: [8, 4, 0], index: 0, weekStart: key(1) };
  const close = { 1: 20, 2: 20, 3: 8, 4: 8, 5: 8, 6: 8 };
  it('waits a day when the week depends on a day they can still log', () => {
    assert.equal(waitingForLog(plan, logs(close), key(8)), true);
    assert.equal(advance(plan, logs(close), key(8)).plan, plan);
  });
  it('repeats once that day is logged as hard, and moves once it is logged as good', () => {
    assert.deepEqual(advance(plan, logs({ ...close, 7: 30 }), key(8)).plan, { ...plan, weekStart: key(8) });
    assert.deepEqual(advance(plan, logs({ ...close, 7: 2 }), key(8)).plan, { ...plan, index: 1, weekStart: key(8) });
  });
  it('moves the day after, and never changes the limit for a day that has passed', () => {
    const next = advance(plan, logs(close), key(9));
    assert.deepEqual(next.plan, { ...plan, index: 1, weekStart: key(9) });
    assert.deepEqual(next.limits, [{ from: key(9), dailyMax: 4, freeDays: 0 }]);
  });
  it('averages only the days since logging started', () => {
    const totals = new Map([['2026-05-01', 30], ['2026-05-02', 30], ['2026-05-03', 30], [key(10), 6]]);
    assert.equal(averageUse(totals, key(10), key(12), 1), null);
    assert.equal(averageUse(new Map([...totals, [key(11), 6], [key(12), 6]]), key(10), key(13), 1), 6);
  });
});

describe('yesterday', () => {
  it('is the day before on the calendar, also when the clocks change', () => {
    const was = process.env.TZ;
    process.env.TZ = 'America/New_York';
    try {
      assert.equal(toKey(dayBefore(new Date(2027, 2, 15, 0, 30))), '2027-03-14');
      assert.equal(toKey(dayBefore(new Date(2026, 10, 1, 23, 30))), '2026-10-31');
    } finally {
      if (was === undefined) delete process.env.TZ;
      else process.env.TZ = was;
    }
  });
});
