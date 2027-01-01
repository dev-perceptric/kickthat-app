/* eslint-disable ts-patterns/no-magic-numbers -- test data */
/** The coach's limits, on a real test stack. See people.test.ts for how to run it. Nothing here reaches Claude. */
import assert from 'node:assert/strict';
import { after, test } from 'node:test';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const URL_ = process.env.KICKTHAT_TEST_URL ?? '';
const KEY = process.env.KICKTHAT_TEST_KEY ?? '';
const options = { skip: URL_ && KEY ? false : 'set KICKTHAT_TEST_URL and KICKTHAT_TEST_KEY' };
const made: SupabaseClient[] = [];

const phone = async (): Promise<SupabaseClient> => {
  const db = createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  assert.ifError((await db.auth.signInAnonymously()).error);
  made.push(db);
  return db;
};

after(async () => {
  await Promise.all(made.map((db) => db.rpc('delete_me')));
});

test('one person gets 30 messages a day, even when they come all at once', options, async () => {
  const db = await phone();
  const results = await Promise.all(Array.from({ length: 33 }, () => db.rpc('start_coach')));
  const refused = results.filter((result) => result.error);
  assert.equal(refused.length, 3);
  for (const { error } of refused) assert.match(error?.message ?? '', /coach_limit/);
  assert.equal((await (await phone()).rpc('start_coach')).error, null, 'another person is not affected');
});

test('a phone cannot change what was spent, and a stranger cannot start', options, async () => {
  const db = await phone();
  assert.ok((await db.rpc('settle_coach', { cost: -1_000_000 })).error);
  const stranger = createClient(URL_, KEY, { auth: { persistSession: false } });
  for (const name of ['start_coach', 'settle_coach', 'report_coach']) assert.ok((await stranger.rpc(name, name === 'settle_coach' ? { cost: 0 } : name === 'report_coach' ? { reply: 'x' } : {})).error, name);
});

test('reports are taken, up to 20 a day', options, async () => {
  const db = await phone();
  for (let sent = 0; sent < 20; sent += 1) assert.equal((await db.rpc('report_coach', { reply: 'A bad reply' })).error, null);
  assert.match((await db.rpc('report_coach', { reply: 'One more' })).error?.message ?? '', /slow_down/);
});
