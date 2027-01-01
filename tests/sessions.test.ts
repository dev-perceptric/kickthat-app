/* eslint ts-patterns/no-magic-numbers: off */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (name: string) => JSON.parse(readFileSync(`src/data/${name}.json`, 'utf8'));
const scripts = read('audioScripts') as Record<string, [string, number][]>;
const cues = read('audioCues') as Record<string, number[]>;

test('every recording has a start time for each line, in order', () => {
  assert.deepEqual(Object.keys(cues), Object.keys(scripts));
  for (const [id, lines] of Object.entries(scripts)) {
    const times = cues[id] ?? [];
    // One more than the lines: the last number is the full length. A mismatch means the recording is older than the words.
    assert.equal(times.length, lines.length + 1, id);
    assert.ok(times.every((time, index) => index === 0 || time > (times[index - 1] ?? 0) + (lines[index - 1]?.[1] ?? 0)), id);
  }
});

test('spoken words never name a habit, because anyone nearby can hear them', () => {
  for (const [text] of Object.values(scripts).flat()) assert.doesNotMatch(text, /porn|weed|alcohol|drink(ing)?\b(?! some water)|vap|nicotine|smok/i);
});
