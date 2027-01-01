/* eslint-disable ts-patterns/no-magic-numbers -- test data */
/**
 * Runs against a real stack: several signed-in "phones", and the rules that keep them apart.
 *   KICKTHAT_TEST_URL=http://127.0.0.1:8000 KICKTHAT_TEST_KEY=sb_publishable_... npm run test:server
 * It makes throwaway accounts and deletes them again. Use a test stack, never the live one.
 */
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { after, test } from 'node:test';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const URL_ = process.env.KICKTHAT_TEST_URL ?? '';
const KEY = process.env.KICKTHAT_TEST_KEY ?? '';
const options = { skip: URL_ && KEY ? false : 'set KICKTHAT_TEST_URL and KICKTHAT_TEST_KEY' };

type Phone = { db: SupabaseClient; id: string };
const phones: Phone[] = [];

const phone = async (name?: string): Promise<Phone> => {
  const db = createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await db.auth.signInAnonymously();
  assert.ifError(error);
  const made = { db, id: data.user?.id ?? '' };
  phones.push(made);
  if (name) await ok(made, 'save_me', { name });
  return made;
};

const ok = async (who: Phone, fn: string, args: object = {}): Promise<any> => {
  const { data, error } = await who.db.rpc(fn, args);
  assert.equal(error, null, `${fn}: ${error?.message}`);
  return data;
};

const refused = async (who: Phone, fn: string, args: object, reason: string): Promise<void> => {
  const { error } = await who.db.rpc(fn, args);
  assert.ok(error, `${fn} should have been refused`);
  assert.match(error.message, new RegExp(reason), `${fn}: ${error.message}`);
};

const people = (who: Phone) => ok(who, 'my_people');

const pair = async (): Promise<[Phone, Phone, string]> => {
  const [a, b] = await Promise.all([phone('Ana'), phone('Ben')]);
  const code = await ok(a, 'invite_buddy');
  const { id } = await ok(b, 'use_code', { code });
  return [a, b, id];
};

const group = async (size: number): Promise<{ id: string; members: Phone[] }> => {
  const members = await Promise.all(Array.from({ length: size }, (_, index) => phone(`P${index}`)));
  const id = await ok(members[0]!, 'start_group', { name: 'Sunday crew' });
  const code = (await people(members[0]!)).groups[0].code;
  for (const member of members.slice(1)) assert.deepEqual(await ok(member, 'use_code', { code }), { kind: 'group', id });
  return { id, members };
};

after(async () => {
  await Promise.all(phones.map((item) => item.db.rpc('delete_me')));
});

test('nobody can read or write a table, signed in or not', options, async () => {
  const me = await phone('Ana');
  const stranger = createClient(URL_, KEY, { auth: { persistSession: false } });
  for (const table of ['people', 'push_tokens', 'buddies', 'pings', 'groups', 'group_members', 'group_posts', 'cheers', 'blocks', 'backups']) {
    for (const db of [me.db, stranger]) {
      assert.ok((await db.from(table).select('*')).error, `${table} can be read`);
      assert.ok((await db.from(table).insert({})).error, `${table} can be written`);
    }
  }
  for (const fn of ['my_people', 'invite_buddy', 'delete_me']) assert.ok((await stranger.rpc(fn)).error, `${fn} is open to strangers`);
  assert.ok((await stranger.rpc('load_backup', { id: 'a'.repeat(64) })).error);
  assert.ok((await me.db.schema('app_private' as 'public').from('reports').select('*')).error);
  for (const fn of ['push_to', 'ban', 'new_code']) assert.ok((await me.db.rpc(fn, {})).error, `${fn} is reachable`);
});

test('two people become buddies, see what is shared, and send a ping', options, async () => {
  const [a, b, id] = await pair();
  await ok(a, 'save_me', { name: 'Ana', days: 12, day_word: 'days free', checked_in: '2027-01-01' });
  const seen = (await people(b)).buddies[0];
  assert.equal(seen.name, 'Ana');
  assert.equal(seen.days, 12);
  assert.equal(seen.habit, null, 'the habit is only there when it was sent');
  await ok(a, 'send_ping', { buddy_id: id, kind: 'help' });
  await ok(b, 'send_ping', { buddy_id: id, kind: 'here' });
  const pings = (await people(a)).buddies[0].pings;
  assert.deepEqual(pings.map((ping: any) => [ping.kind, ping.mine]), [['here', false], ['help', true]]);
  await refused(a, 'send_ping', { buddy_id: id, kind: 'anything else' }, 'check constraint');
});

test('a stranger cannot ping, remove or see a pair', options, async () => {
  const [a, , id] = await pair();
  const other = await phone('Cal');
  await refused(other, 'send_ping', { buddy_id: id, kind: 'help' }, 'not_buddies');
  await ok(other, 'remove_buddy', { buddy_id: id });
  assert.equal((await people(a)).buddies.length, 1);
  assert.deepEqual((await people(other)).buddies, []);
});

test('buddy codes work once, and not for yourself', options, async () => {
  const [a, b, c] = await Promise.all([phone('Ana'), phone('Ben'), phone('Cal')]);
  const code = await ok(a, 'invite_buddy');
  assert.equal(await ok(a, 'invite_buddy'), code, 'the open invite is reused');
  await refused(a, 'use_code', { code }, 'own_code');
  assert.equal((await ok(b, 'use_code', { code: `${code.slice(0, 4)}-${code.slice(4).toLowerCase()}` })).kind, 'buddy');
  assert.equal(await ok(c, 'use_code', { code }), null);
  assert.equal((await people(a)).invite, null);
  await ok(b, 'remove_buddy', { buddy_id: (await people(b)).buddies[0].id });
  assert.deepEqual((await people(a)).buddies, []);
});

test('three buddies is the most, for both sides', options, async () => {
  const a = await phone('Ana');
  const others = await Promise.all([phone('B'), phone('C'), phone('D'), phone('E')]);
  for (const other of others.slice(0, 3)) await ok(other, 'use_code', { code: await ok(a, 'invite_buddy') });
  await refused(a, 'invite_buddy', {}, 'buddy_limit');
  await refused(a, 'use_code', { code: await ok(others[3]!, 'invite_buddy') }, 'buddy_limit');
});

test('guessing codes stops after ten tries', options, async () => {
  const [guesser, a] = await Promise.all([phone('Gus'), phone('Ana')]);
  for (let index = 0; index < 10; index += 1) assert.equal(await ok(guesser, 'use_code', { code: 'ZZZZZZZ2' }), null);
  await refused(guesser, 'use_code', { code: await ok(a, 'invite_buddy') }, 'too_many_tries');
});

test('group messages stay in the group', options, async () => {
  const { id, members } = await group(3);
  const [owner, two] = members as [Phone, Phone, Phone];
  const outsider = await phone('Out');
  await ok(two, 'post_to_group', { group_id: id, kind: 'hard', body: ' Rough night. ', days: 4 });
  const [post] = await ok(owner, 'group_feed', { group_id: id });
  assert.equal(post.body, 'Rough night.');
  assert.equal(post.mine, false);
  await ok(owner, 'cheer', { post_id: post.id, sent: true });
  await ok(owner, 'cheer', { post_id: post.id, sent: true });
  assert.equal((await ok(two, 'group_feed', { group_id: id }))[0].cheers, 1);
  await refused(outsider, 'group_feed', { group_id: id }, 'not_member');
  await refused(outsider, 'post_to_group', { group_id: id, kind: 'note', body: 'hi' }, 'not_member');
  await refused(outsider, 'cheer', { post_id: post.id, sent: true }, 'not_member');
  await refused(outsider, 'report_post', { post_id: post.id }, 'not_member');
  await refused(outsider, 'block_person', { person: two.id, blocked: true }, 'not_member');
  await ok(outsider, 'delete_post', { post_id: post.id });
  assert.equal((await ok(owner, 'group_feed', { group_id: id })).length, 1);
});

test('links, phone numbers, slurs and empty messages are refused', options, async () => {
  const { id, members } = await group(1);
  const post = (body: string) => refused(members[0]!, 'post_to_group', { group_id: id, kind: 'note', body }, body.trim() ? 'words_blocked' : 'empty');
  await post('see https://example.org/x');
  await post('go to dealer.com');
  await post('text me 555 123 4567');
  await post('kys');
  await post('   ');
  await refused(members[0]!, 'post_to_group', { group_id: id, kind: 'note', body: 'a'.repeat(501) }, 'too_long');
  for (const body of ['Day 30. I saved $1,250 and slept 8 hours.', 'Made it home.Me and my dog walked.', 'From 10:30 to 12:45 was hard.']) {
    await ok(members[0]!, 'post_to_group', { group_id: id, kind: 'win', body });
  }
});

test('a report hides the message for the reporter, and two hide it for everyone', options, async () => {
  const { id, members } = await group(4);
  const [author, one, two, three] = members as [Phone, Phone, Phone, Phone];
  await ok(author, 'post_to_group', { group_id: id, kind: 'note', body: 'Something unkind' });
  const [post] = await ok(one, 'group_feed', { group_id: id });
  const seen = async (who: Phone) => (await ok(who, 'group_feed', { group_id: id })).length;
  await ok(one, 'report_post', { post_id: post.id });
  await ok(one, 'report_post', { post_id: post.id });
  assert.deepEqual([await seen(one), await seen(three)], [0, 1]);
  await refused(author, 'report_post', { post_id: post.id }, 'not_member');
  await ok(two, 'report_post', { post_id: post.id });
  assert.deepEqual([await seen(three), await seen(author)], [0, 0]);
});

test('blocking hides both people from each other and can be undone', options, async () => {
  const { id, members } = await group(3);
  const [one, two, three] = members as [Phone, Phone, Phone];
  await ok(two, 'use_code', { code: await ok(one, 'invite_buddy') });
  await ok(one, 'post_to_group', { group_id: id, kind: 'note', body: 'from one' });
  await ok(two, 'post_to_group', { group_id: id, kind: 'note', body: 'from two' });
  await ok(one, 'block_person', { person: two.id, blocked: true });
  const bodies = async (who: Phone) => (await ok(who, 'group_feed', { group_id: id })).map((post: any) => post.body);
  assert.deepEqual(await bodies(one), ['from one']);
  assert.deepEqual(await bodies(two), ['from two']);
  assert.equal((await bodies(three)).length, 2);
  const mine = await people(one);
  assert.deepEqual([mine.buddies.length, mine.blocked[0].name], [0, 'P1']);
  assert.equal(await ok(two, 'use_code', { code: await ok(one, 'invite_buddy') }), null, 'a blocked person cannot use a new code');
  await ok(one, 'block_person', { person: two.id, blocked: false });
  assert.equal((await bodies(one)).length, 2);
});

test('only the person who runs a group can remove people, and the old code stops working', options, async () => {
  const { id, members } = await group(3);
  const [owner, two, three] = members as [Phone, Phone, Phone];
  const { code } = (await people(owner)).groups[0];
  await refused(two, 'remove_member', { group_id: id, member: three.id }, 'not_owner');
  await refused(two, 'new_group_code', { group_id: id }, 'not_owner');
  await ok(three, 'post_to_group', { group_id: id, kind: 'note', body: 'bye' });
  await ok(owner, 'remove_member', { group_id: id, member: three.id });
  assert.deepEqual(await ok(owner, 'group_feed', { group_id: id }), []);
  assert.equal(await ok(three, 'use_code', { code }), null);
  await ok(owner, 'post_to_group', { group_id: id, kind: 'note', body: 'see you' });
  await ok(owner, 'leave_group', { group_id: id });
  assert.deepEqual(await ok(two, 'group_feed', { group_id: id }), [], 'messages go with the person who leaves');
  assert.equal((await people(two)).groups[0].owner, true, 'the next person takes over');
  await ok(two, 'leave_group', { group_id: id });
  assert.deepEqual((await people(two)).groups, []);
});

test('a group holds twelve people', options, async () => {
  const { members } = await group(12);
  const late = await phone('Late');
  await refused(late, 'use_code', { code: (await people(members[0]!)).groups[0].code }, 'group_full');
});

test('deleting an account removes everything and hands the group on', options, async () => {
  const { id, members } = await group(2);
  const [owner, two] = members as [Phone, Phone];
  await ok(two, 'use_code', { code: await ok(owner, 'invite_buddy') });
  await ok(owner, 'post_to_group', { group_id: id, kind: 'note', body: 'hello' });
  await ok(owner, 'delete_me');
  const left = await people(two);
  assert.deepEqual([left.buddies, left.groups[0].owner, left.groups[0].members.length], [[], true, 1]);
  assert.deepEqual(await ok(two, 'group_feed', { group_id: id }), []);
});

test('a new phone with the secret takes over buddies and groups, and nobody else can', options, async () => {
  const { id, members } = await group(2);
  const [old, friend] = members as [Phone, Phone];
  const secret = randomBytes(32).toString('hex');
  const next = randomBytes(32).toString('hex');
  const hash = (text: string) => createHash('sha256').update(text).digest('hex');
  await ok(old, 'save_me', { name: 'Old', move_hash: hash(secret) });
  await ok(friend, 'use_code', { code: await ok(old, 'invite_buddy') });
  await ok(old, 'post_to_group', { group_id: id, kind: 'win', body: 'day one' });

  const thief = await phone('Thief');
  assert.equal(await ok(thief, 'move_here', { secret: randomBytes(32).toString('hex'), next_hash: hash(next) }), false);
  // The new phone is already in the group, and liked the same message. That must not get in the way.
  const fresh = await phone('Fresh');
  await ok(fresh, 'use_code', { code: (await people(friend)).groups[0].code });
  const [post] = await ok(friend, 'group_feed', { group_id: id });
  await ok(old, 'cheer', { post_id: post.id, sent: true });
  await ok(fresh, 'cheer', { post_id: post.id, sent: true });
  assert.equal(await ok(fresh, 'move_here', { secret, next_hash: hash(next) }), true);
  assert.equal(await ok(thief, 'move_here', { secret, next_hash: hash('x') }), false, 'the old secret works once');
  assert.equal(await ok(fresh, 'move_here', { secret: next, next_hash: hash(next) }), true, 'asking again after a lost reply is fine');
  const moved = await people(fresh);
  assert.deepEqual([moved.buddies[0].name, moved.groups[0].owner], ['P1', true]);
  assert.equal((await ok(fresh, 'group_feed', { group_id: id }))[0].mine, true);
  const seen = await people(friend);
  assert.deepEqual([seen.buddies.length, seen.buddies[0].name, seen.groups[0].members.length], [1, 'Old', 2]);
  await refused(old, 'my_people', {}, 'account_gone');
  await refused(old, 'save_me', { name: 'Old' }, 'account_gone');
});

test('backups open only with the id, and one phone writes at a time', options, async () => {
  const [me, other] = await Promise.all([phone(), phone()]);
  const id = randomBytes(32).toString('hex');
  await ok(me, 'save_backup', { id, device: 'phone-one', data: 'c2VjcmV0' });
  await ok(me, 'save_backup', { id, device: 'phone-one', data: 'c2VjcmV0Mg==' });
  assert.equal(await ok(other, 'load_backup', { id: randomBytes(32).toString('hex') }), null);
  assert.equal((await ok(other, 'load_backup', { id })).data, 'c2VjcmV0Mg==');
  await refused(other, 'save_backup', { id, device: 'phone-two', data: 'eA==' }, 'other_phone');
  assert.equal((await ok(other, 'take_backup', { id, device: 'phone-two' })).data, 'c2VjcmV0Mg==', 'it hands over the newest copy');
  await ok(other, 'save_backup', { id, device: 'phone-two', data: 'eA==' });
  await refused(me, 'save_backup', { id, device: 'phone-one', data: 'b2xk' }, 'other_phone');
  await ok(me, 'save_backup', { id: randomBytes(32).toString('hex'), device: 'phone-one', data: 'a'.repeat(3_000_000) });
  await ok(me, 'delete_backup', { id, device: 'phone-one' });
  assert.ok(await ok(other, 'load_backup', { id }), 'wiping the old phone leaves the new one alone');
  await ok(other, 'delete_backup', { id, device: 'phone-two' });
  assert.equal(await ok(other, 'load_backup', { id }), null);
});
