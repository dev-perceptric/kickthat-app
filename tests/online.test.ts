/* eslint-disable ts-patterns/no-magic-numbers -- test data */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BACKUP_VERSION, pickBackup, readBackup } from '../src/lib/backupData';
import { cleanCode, codeFromBytes, showCode } from '../src/lib/codes';
import { ago, buddyLine, waitingForYou } from '../src/lib/peopleText';
import { sharedStatus } from '../src/lib/share';

const NOW = new Date('2027-01-10T12:00:00Z').getTime();
const at = (hoursAgo: number): string => new Date(NOW - hoursAgo * 3_600_000).toISOString();

test('codes survive being typed by hand', () => {
  const code = codeFromBytes(Uint8Array.from({ length: 24 }, (_, index) => index * 11));
  assert.equal(code.length, 24);
  assert.match(code, /^[A-HJ-NP-Z2-9]{24}$/);
  assert.equal(cleanCode(` ${showCode(code).toLowerCase().replaceAll('-', ' ')} `), code);
});

test('nothing switched off ever leaves the phone', () => {
  const focus = { current: 12, dayWord: 'days dry', label: 'Alcohol' };
  const share = (shareDays: boolean, shareHabit: boolean) => sharedStatus({ online: { name: 'Ana', shareDays, shareHabit }, focus, doneDays: ['2027-01-02', '2027-01-01'] });
  assert.deepEqual(share(false, false), { name: 'Ana', days: null, day_word: null, habit: null, checked_in: null });
  // "days dry" would give the habit away, so it only goes along when the habit does.
  assert.deepEqual(share(true, false), { name: 'Ana', days: 12, day_word: 'days', habit: null, checked_in: '2027-01-02' });
  assert.deepEqual(share(true, true), { name: 'Ana', days: 12, day_word: 'days dry', habit: 'Alcohol', checked_in: '2027-01-02' });
  assert.deepEqual(sharedStatus({ online: { name: 'Ben', shareDays: true, shareHabit: true }, focus: undefined, doneDays: [] }).habit, null);
});

test('a backup leaves out what belongs to the phone', () => {
  const state = { habits: [], plus: true, privacy: {}, blocker: {}, focusUntil: 1, notice: null, backup: { on: true }, why: 'x' } as never;
  assert.deepEqual(pickBackup(state), { habits: [], why: 'x' });
});

test('a broken or newer backup is refused', () => {
  const good = { version: BACKUP_VERSION, state: { habits: [] }, journal: [] };
  assert.deepEqual(readBackup(JSON.stringify(good)), good);
  for (const bad of ['', 'null', '[]', '{"version":1}', JSON.stringify({ ...good, version: BACKUP_VERSION + 1 }), JSON.stringify({ ...good, journal: null })]) {
    assert.equal(readBackup(bad), null, bad);
  }
});

test('a call for help waits until it is answered or 12 hours pass', () => {
  const buddy = (pings: object[]) => ({ id: 'b', name: 'Ben', days: 1, dayWord: 'days free', habit: null, checkedIn: null, statusAt: at(1), pings }) as never;
  const help = (hours: number) => ({ id: '1', kind: 'help', mine: false, at: at(hours) });
  assert.ok(waitingForYou([buddy([help(1)])], NOW));
  assert.equal(waitingForYou([buddy([help(13)])], NOW), null);
  assert.equal(waitingForYou([buddy([{ id: '2', kind: 'here', mine: true, at: at(0.5) }, help(1)])], NOW), null);
  assert.ok(waitingForYou([buddy([help(1), { id: '2', kind: 'here', mine: true, at: at(2) }])], NOW), 'an older answer does not count');
  assert.equal(waitingForYou([buddy([{ id: '3', kind: 'help', mine: true, at: at(1) }])], NOW), null, 'my own call is not waiting for me');
});

test('people text reads well', () => {
  assert.equal(buddyLine({ days: 1, dayWord: 'days free', habit: null }), '1 day free');
  assert.equal(buddyLine({ days: 3, dayWord: 'days', habit: 'Weed' }), '3 days · Weed');
  assert.equal(buddyLine({ days: null, dayWord: null, habit: null }), 'Here to support you');
  assert.deepEqual([ago(at(0), NOW), ago(at(1), NOW), ago(at(50), NOW)], ['just now', '1 hour ago', '2 days ago']);
});
