/* eslint ts-patterns/no-magic-numbers: off */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addWatchWins } from '../src/lib/watch';
import type { UrgeLog } from '../src/store/app';

const old: UrgeLog = { id: 'a', at: '2027-01-01T10:00:00.000Z', habit: 'weed', outcome: 'won', seconds: 90 };
const at = (iso: string) => new Date(iso).getTime() / 1000;

test('urges beaten on the Watch are added once, in order', () => {
  const late = { id: 'b', at: at('2027-01-01T11:00:00Z'), seconds: 84 };
  const early = { id: 'c', at: at('2027-01-01T09:00:00Z'), seconds: 84 };
  const urges = addWatchWins([old], [early, late, late], 'weed');
  assert.deepEqual(urges?.map((urge) => urge.id), ['b', 'a', 'c']);
  assert.equal(addWatchWins(urges ?? [], [early, late], 'weed'), null);
  assert.equal(addWatchWins([old], [{ id: '', at: 0, seconds: 0 }], 'weed'), null);
});
