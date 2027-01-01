/* eslint ts-patterns/no-magic-numbers: off */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { HabitId } from '../src/data/habits';
import { findLesson, nextLesson, programFor } from '../src/data/tracks';
import { DEVOTIONS, devotionFor, findMoment, MOMENTS, verseOf } from '../src/data/faith';
import { earnedWear, wearing } from '../src/data/wardrobe';
import { catchUp } from '../src/lib/catchUp';

const HABITS: HabitId[] = ['porn', 'weed', 'alcohol', 'nicotine', 'scrolling'];

test('each habit has 30 days, with ten of its own', () => {
  for (const habit of HABITS) {
    const program = programFor(habit);
    assert.deepEqual(program.map((lesson) => lesson.day), Array.from({ length: 30 }, (_, index) => index + 1));
    assert.equal(program.filter((lesson) => lesson.id.startsWith(habit)).length, 10, habit);
    for (const lesson of program) assert.equal(findLesson(lesson.id)?.title, lesson.title);
  }
  assert.ok(programFor('custom').every((lesson) => !lesson.id.includes('-')));
  assert.equal(findLesson('weed-3'), undefined);
});

test('a shared lesson counts for every habit, and a special one only for its own', () => {
  assert.equal(nextLesson(programFor('weed'), ['1'])?.id, 'weed-2');
  assert.equal(nextLesson(programFor('porn'), ['1', 'weed-2'])?.id, 'porn-2');
  const all = programFor('weed').map((lesson) => lesson.id);
  assert.equal(nextLesson(programFor('weed'), all)?.day, 30);
});

test('lessons keep to the warm voice', () => {
  const words = HABITS.flatMap((habit) => programFor(habit)).filter((lesson) => lesson.id.includes('-')).flatMap((lesson) => [lesson.title, ...lesson.body, lesson.task]);
  for (const text of words) assert.doesNotMatch(text, /\bquietly\b|\bsimply\b|\bobviously\b|!!|\bdetox\b|dopamine reset|rewir/i, text);
});

test('outfits come from showing up, and a slip keeps them', () => {
  const now = new Date(2027, 0, 30);
  const habit = (daysAgo: number, pastRuns: number[]) => ({ startedAt: new Date(now.getTime() - daysAgo * 864e5).toISOString(), pastRuns });
  const earned = (habits: object[]) => earnedWear({ habits, urges: [], lessonsDone: [], badges: [] } as never, now);
  assert.deepEqual(earned([]), []);
  assert.deepEqual(earned([habit(6, [])]), []);
  assert.deepEqual(earned([habit(0, [7])]), ['beanie']);
  assert.deepEqual(wearing({}, ['beanie', 'leafHat', 'scarf']), ['scarf', 'leafHat']);
  assert.deepEqual(wearing({ head: null, neck: 'scarf' }, ['beanie', 'scarf']), ['scarf']);
  assert.deepEqual(wearing({ head: 'crown' }, ['beanie']), ['beanie'], 'something not earned never shows');
});

test('a new outfit is announced once, and never over other news', () => {
  const now = new Date(2027, 0, 30, 9);
  const habit = { id: 'weed', goal: 'quit', plans: [], startedAt: new Date(now.getTime() - 8 * 864e5).toISOString(), pastRuns: [] };
  const state = { onboarded: true, habits: [habit], urges: [], uses: [], slips: [], lessonsDone: [], badges: [], challenge: null, focusUntil: null, notice: null, wardrobe: [], outfit: {} };
  const moved = catchUp(state as never, now);
  assert.deepEqual(moved.wardrobe, ['beanie']);
  assert.match(moved.notice?.text ?? '', /beanie/);
  assert.deepEqual(catchUp({ ...state, ...moved } as never, now), {});
  const busy = catchUp({ ...state, notice: { title: 'x', text: 'y' } } as never, now);
  assert.deepEqual(busy, { wardrobe: ['beanie'] });
});

test('every verse has its text in both languages', () => {
  const all = [...DEVOTIONS, ...Object.values(MOMENTS)];
  assert.equal(new Set(all.map((item) => item.ref)).size, all.length);
  for (const item of all) {
    for (const language of ['en', 'vi'] as const) {
      const verse = verseOf(item.ref, language);
      assert.ok(verse.text.length > 20 && /\d/.test(verse.place), `${item.ref} ${language}`);
    }
  }
  assert.equal(devotionFor(30), devotionFor(0));
  assert.equal(findMoment('toString'), undefined);
});
