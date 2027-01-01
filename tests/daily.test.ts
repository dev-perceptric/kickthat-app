/* eslint-disable ts-patterns/no-magic-numbers -- test values */
/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { AppState, Tracked } from '../src/store/app';
import { cutbackSaved } from '../src/lib/activity';
import { catchUp } from '../src/lib/catchUp';
import { challengeView, type ActiveChallenge } from '../src/lib/challenges';
import { mentionsCrisis } from '../src/lib/crisis';
import { dayTotals } from '../src/lib/cutback';
import { addEarned, balance, earnToday, spend, stepMinutes } from '../src/lib/earn';
import { switchGoal } from '../src/lib/goals';
import { hourCounts, momentsFrom, moodDays, riskyWindow, topHelpers, topTriggers, weeklyUse } from '../src/lib/insights';
import { habitStats } from '../src/lib/progress';
import { advance, averageUse, breakDay, buildLevels, canStepDown, easeStep, finishDay, type StepDown } from '../src/lib/stepdown';

const at = (day: number, hour: number, minute = 0): string => new Date(2026, 11, day, hour, minute).toISOString();
const won = (day: number, hour: number, more = {}) => ({ at: at(day, hour), habit: 'weed', outcome: 'won' as const, ...more });
const key = (day: number): string => `2026-12-${String(day).padStart(2, '0')}`;
const logs = (days: number[], amount: number) => new Map(days.map((day) => [key(day), amount]));

describe('insights', () => {
  it('finds risky hours that cross midnight', () => {
    const moments = momentsFrom([won(1, 23), won(2, 23), won(3, 0), won(4, 1), won(5, 12)], []);
    assert.deepEqual(riskyWindow(hourCounts(moments)), { start: 23, end: 2, count: 4, total: 5 });
  });
  it('waits for five moments', () => assert.equal(riskyWindow(hourCounts(momentsFrom([won(1, 23), won(2, 23)], []))), null));
  it('counts an urge that became a slip once', () => {
    const urge = { at: at(1, 22), habit: 'weed', outcome: 'slip' as const };
    const slip = { at: at(1, 22, 5), habit: 'weed', trigger: 'Bored' };
    assert.equal(momentsFrom([urge], [slip]).length, 1);
    assert.equal(momentsFrom([urge], [{ ...slip, habit: 'porn' }]).length, 2);
  });
  it('ranks triggers and helpers, and skips blanks', () => {
    const urges = [won(1, 9, { trigger: 'Bored', helped: 'Waiting' }), won(2, 9, { trigger: 'Sad' }), won(3, 9, { trigger: 'Sad', helped: 'Waiting' })];
    assert.deepEqual(topTriggers(momentsFrom(urges, []), 1), [{ label: 'Sad', count: 2 }]);
    assert.deepEqual(topHelpers(urges, 3), [{ label: 'Waiting', count: 2 }]);
  });
  it('leaves gaps in mood days', () => {
    assert.deepEqual(moodDays({ [key(2)]: { mood: 3, craving: 1 } }, key(3), 2), [{ day: key(2), mood: 3, craving: 1 }, { day: key(3), mood: null, craving: null }]);
  });
  it('sums weeks from the first week on', () => {
    const weeks = weeklyUse(logs([8, 9, 15], 2), [{ from: key(14), dailyMax: 2, freeDays: 1 }], at(8, 9), key(16), 8);
    assert.deepEqual(weeks, [{ monday: key(7), used: 4, limit: null }, { monday: key(14), used: 2, limit: 12 }]);
  });
});

describe('step-down', () => {
  const plan: StepDown = { levels: [8, 4, 0], index: 0, weekStart: key(1) };
  it('is never offered for alcohol, or for a habit we know nothing about', () => {
    assert.equal(canStepDown('alcohol'), false);
    assert.equal(canStepDown('custom'), false);
    assert.equal(canStepDown('nicotine'), true);
  });
  it('builds even steps that end on the target', () => {
    assert.deepEqual(buildLevels(12, 0, 4, 1), [10, 7, 5, 2, 0]);
    assert.deepEqual(buildLevels(180, 60, 4, 15), [150, 135, 105, 90, 60]);
    assert.deepEqual(buildLevels(1, 0, 4, 1), [1, 1, 0]);
  });
  it('moves on after five good days', () => {
    const totals = new Map([...logs([1, 2, 3, 4, 5], 8), ...logs([6, 7], 20)]);
    const next = advance(plan, totals, key(8));
    assert.deepEqual(next.plan, { ...plan, index: 1, weekStart: key(8) });
    assert.deepEqual(next.limits, [{ from: key(8), dailyMax: 4, freeDays: 0 }]);
  });
  it('repeats a hard week and moves the end date', () => {
    const next = advance(plan, logs([1, 2, 3], 20), key(8));
    assert.deepEqual(next.plan, { ...plan, weekStart: key(8) });
    assert.equal(finishDay(plan), key(15));
    assert.equal(finishDay(next.plan), key(22));
  });
  it('never counts a silent week as progress', () => assert.equal(advance(plan, new Map(), key(29)).plan.index, 0));
  it('finishes when the last level starts, and running it twice changes nothing', () => {
    const totals = new Map([...logs([1, 2], 8), ...logs([9, 10], 4)]);
    const done = advance(plan, totals, key(20));
    assert.equal(done.finished, true);
    assert.equal(done.plan.weekStart, key(15));
    assert.deepEqual(advance(done.plan, totals, key(28)).limits, []);
  });
  it('adds a smaller step, and says when there is no room', () => {
    assert.deepEqual(easeStep({ ...plan, index: 1 }, 12, 1, key(10)), { levels: [8, 6, 4, 0], index: 1, weekStart: key(10) });
    assert.equal(easeStep({ levels: [2, 1], index: 1, weekStart: key(1) }, 3, 1, key(3)), null);
  });
  it('averages only after three logged days', () => {
    assert.equal(averageUse(logs([1, 2], 10), key(1), key(4), 1), null);
    assert.equal(averageUse(logs([1, 2, 3, 4], 10), key(1), key(4), 1), 10);
  });
  it('counts a break and ends it after the last day', () => {
    assert.deepEqual(breakDay({ from: key(1), days: 21 }, key(9)), { day: 9, done: false });
    assert.deepEqual(breakDay({ from: key(1), days: 21 }, key(21)), { day: 21, done: false });
    assert.equal(breakDay({ from: key(1), days: 21 }, key(22)).done, true);
  });
});

describe('challenges', () => {
  const none = { pledgedDays: [], doneDays: [], checkIns: {}, uses: [], slips: [], urges: [], lessonsDone: [], currentDays: 0 };
  const dry: ActiveChallenge = { id: 'dryMonth', from: key(1), ticks: [], base: 0 };
  it('counts dry days only when they used the app and logged no alcohol', () => {
    const view = challengeView(dry, { ...none, pledgedDays: [key(1), key(2), key(4)], uses: [{ at: at(2, 20), habit: 'alcohol' }, { at: at(1, 20), habit: 'weed' }] }, key(5));
    assert.equal(view?.count, 2);
  });
  it('counts only new lessons, and stops at the goal', () => {
    const view = challengeView({ id: 'lessons', from: key(1), ticks: [], base: 2 }, { ...none, lessonsDone: ['1', 'weed-2', '3'] }, key(2));
    assert.equal(view?.count, 1);
    assert.equal(challengeView({ id: 'firstWeek', from: key(1), ticks: [], base: 0 }, { ...none, currentDays: 40 }, key(2))?.count, 7);
  });
});

describe('savings', () => {
  it('counts the share not used, on days we know about', () => {
    const active = new Set([key(1), key(2)]);
    assert.equal(cutbackSaved({ from: key(1), amount: 10 }, 70, logs([1], 5), active, key(5)), 15);
    assert.equal(cutbackSaved(undefined, 70, logs([1], 5), active, key(5)), 0);
  });
});

describe('earn', () => {
  const empty = { day: key(1), got: {}, spent: 0 };
  it('counts each kind once and caps the day', () => {
    const twice = addEarned(addEarned(empty, key(1), 'lesson', 10), key(1), 'lesson', 10);
    assert.equal(balance(twice, key(1)), 10);
    assert.equal(balance({ ...empty, got: { lesson: 50, focus: 50 } }, key(1)), 60);
  });
  it('clears at midnight and never goes below zero', () => {
    const day = addEarned(empty, key(1), 'focus', 10);
    assert.equal(spend(day, key(1), 15), null);
    assert.equal(balance(spend(day, key(1), 5) ?? empty, key(1)), 5);
    assert.equal(balance(day, key(2)), 0);
    assert.deepEqual(earnToday(day, key(2)).got, {});
  });
  it('turns steps into minutes, up to 20', () => assert.deepEqual([999, 1000, 9000].map(stepMinutes), [0, 5, 20]));
});

describe('crisis words', () => {
  it('spots clear signs and leaves everyday talk alone', () => {
    assert.ok(['I want to die', 'thinking about suicide', 'I don’t want to be here', 'hurting myself again'].every(mentionsCrisis));
    assert.ok(!['I could kill for a cigarette', 'dying to see the beach', 'cut back today'].some(mentionsCrisis));
  });
});

describe('goal changes', () => {
  const now = new Date(2026, 11, 20, 12);
  const weed: Tracked = { id: 'weed', startedAt: at(1, 9), pastRuns: [], dollarsPerWeek: 70, minutesPerDay: 0, goal: 'cutback', plans: [{ from: key(1), dailyMax: 4, freeDays: 0 }] };
  const state = (change: Partial<AppState>): AppState => ({
    onboarded: true, habits: [weed], focus: 'weed', answers: {}, doctorOk: false, uses: [], pledgedDays: [], doneDays: [], checkIns: {}, slips: [], urges: [], lessonsDone: [],
    challenge: null, badges: [], earn: { day: '', got: {}, spent: 0 }, focusUntil: null, notice: null, wardrobe: ['beanie', 'leafHat', 'partyHat', 'crown', 'scarf'], outfit: {}, ...change,
  }) as unknown as AppState;
  const uses = (days: number[], amount: number) => days.map((day) => ({ id: String(day), at: at(day, 9), habit: 'weed' as const, amount }));

  it('keeps best and total when a cut-back habit becomes a quit habit', () => {
    const next = switchGoal(state({ uses: uses([10], 9) }), weed, 'quit', now);
    const stats = habitStats(next, now);
    assert.deepEqual([stats.current, stats.best, stats.total, stats.dollarsSaved], [0, 9, 18, 0]);
  });
  it('turns a finished step-down into a quit goal', () => {
    const habit: Tracked = { ...weed, stepDown: { levels: [1, 0], index: 0, weekStart: key(10) } };
    const change = catchUp(state({ habits: [habit], uses: uses([10, 11], 1) }), now);
    assert.equal(change.habits?.[0]?.goal, 'quit');
    assert.equal(change.habits?.[0]?.stepDown, undefined);
    assert.equal(change.notice?.title, 'You reached zero');
  });
  it('does nothing when there is nothing to move', () => assert.deepEqual(catchUp(state({}), now), {}));
  it('gives a badge once, and credits a focus session that ended today', () => {
    const change = catchUp(state({ challenge: { id: 'checkIns', from: key(1), ticks: [], base: 0 }, checkIns: Object.fromEntries(Array.from({ length: 14 }, (_, i) => [key(i + 1), { mood: 1, craving: 1, note: '' }])), focusUntil: now.getTime() - 1 }), now);
    assert.equal(change.challenge, null);
    assert.equal(change.badges?.length, 1);
    assert.equal(change.earn?.got.focus, 10);
  });
  it('never mixes units', () => {
    const mixed = [{ habit: 'nicotine', at: at(1, 9), amount: 5 }, { habit: 'nicotine', at: at(1, 9), amount: 40, unit: 'puff' }];
    assert.equal(dayTotals(mixed, 'nicotine').get(key(1)), 5);
    assert.equal(dayTotals(mixed, 'nicotine', 'puff').get(key(1)), 40);
  });
});
