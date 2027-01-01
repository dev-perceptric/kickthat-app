/* eslint-disable ts-patterns/no-magic-numbers -- test data */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { tetNear } from '../src/data/tet';
import { translate } from '../src/i18n/translate';
import vi from '../src/i18n/vi.json';
import { findWords, readIgnored } from '../scripts/words.mjs';

const inVietnamese = (text: string) => translate(text, 'vi');
const places = (text: string) => [...text.matchAll(/\{(\d+)n?\}/g)].map((match) => match[1]).sort();

/** The English plural ending has no match in Vietnamese. */
const DROPPED: Record<string, string[]> = { '{0n} {1}{2} ago': ['2'] };

test('every text in the app has a Vietnamese translation', () => {
  const ignored = readIgnored();
  const missing = [...findWords().keys()].filter((key) => !(key in vi) && !ignored.has(key));
  assert.deepEqual(missing, [], 'Run node scripts/words.mjs, then add these to src/i18n/vi.json');
});

test('no changing part of a sentence gets lost', () => {
  for (const [english, vietnamese] of Object.entries(vi)) {
    assert.ok(vietnamese.trim(), english);
    const wanted = places(english).filter((place) => !(DROPPED[english] ?? []).includes(place ?? ''));
    assert.deepEqual([...new Set(places(vietnamese))], [...new Set(wanted)], english);
    assert.equal(vietnamese, vietnamese.normalize('NFC'), english);
  }
});

test('numbers and words inside a sentence are put back in Vietnamese', () => {
  assert.equal(inVietnamese('Today'), 'Hôm nay');
  assert.match(inVietnamese('3 days'), /^3 ngày$/);
  assert.equal(inVietnamese('8 PM'), '20 giờ');
  assert.equal(inVietnamese('12:30 AM'), '0:30');
  assert.equal(inVietnamese(' days '), ' ngày ');
});

test('words nobody translated, and English, come back as they are', () => {
  assert.equal(inVietnamese('Zebra crossing at noon'), 'Zebra crossing at noon');
  assert.equal(inVietnamese('12'), '12');
  assert.equal(translate('Today', 'en'), 'Today');
});

test('the Tết card shows around the holiday only', () => {
  assert.equal(tetNear('2027-01-15'), false);
  assert.equal(tetNear('2027-01-16'), true);
  assert.equal(tetNear('2027-02-15'), true);
  assert.equal(tetNear('2027-02-16'), false);
});

test('a line made of short pieces is translated piece by piece', () => {
  assert.equal(inVietnamese('Weed · 12'), `${inVietnamese('Weed')} · 12`);
  assert.equal(inVietnamese('Yearly · $49.99/yr'), 'Gói năm · $49.99/năm');
});

test('a sentence never comes out half in English when a better match exists', () => {
  assert.equal(inVietnamese('2 days to 14'), 'Còn 2 ngày tới mốc 14');
  assert.equal(inVietnamese('Today: 0 units of alcohol'), 'Hôm nay: 0 đơn vị cồn');
  assert.match(inVietnamese('This week: 3 of 14 units of alcohol'), /3.*14 đơn vị cồn$/);
  // Names have no translation, and the sentence around them still does.
  assert.equal(inVietnamese('Hi, Ben'), 'Chào Ben');
});
