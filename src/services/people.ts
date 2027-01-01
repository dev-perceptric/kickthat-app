import { useSyncExternalStore } from 'react';
import { Share } from 'react-native';

import { tr } from '@/i18n';
import type { PingKind, PostKind } from '@/data/people';
import { showCode } from '@/lib/codes';
import { isUnder18 } from '@/lib/onboarding';
import type { Shared } from '@/lib/share';
import { actions, getState } from '@/store/app';
import { call, errorText, forgetAccount, randomHex, sha256 } from './online';

export type Ping = { id: string; kind: PingKind; mine: boolean; at: string };
export type Buddy = {
  id: string;
  name: string;
  days: number | null;
  dayWord: string | null;
  habit: string | null;
  checkedIn: string | null;
  statusAt: string;
  pings: Ping[];
};
export type Member = { id: string; name: string; owner: boolean };
export type Group = { id: string; name: string; code: string; owner: boolean; members: Member[] };
export type People = {
  me: string;
  buddies: Buddy[];
  invite: { id: string; code: string; expiresAt: string } | null;
  groups: Group[];
  blocked: { id: string; name: string }[];
};
export type Post = {
  id: string;
  author: string;
  name: string;
  mine: boolean;
  kind: PostKind;
  body: string;
  days: number | null;
  at: string;
  cheers: number;
  cheered: boolean;
};

/* ---------- what the People screens show ---------- */

type Loaded = { people: People | null; error: string | null };
let loaded: Loaded = { people: null, error: null };
const listeners = new Set<() => void>();
const set = (next: Loaded): void => {
  loaded = next;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const usePeople = (): Loaded => useSyncExternalStore(subscribe, () => loaded, () => loaded);

/** Loads buddies and groups. Keeps what's on screen when the phone is offline. */
export const refreshPeople = async (): Promise<void> => {
  if (!getState().online.on) return;
  try {
    const people = await call<People>('my_people');
    // They may have turned this off while it was loading.
    if (!getState().online.on) return;
    set({ people, error: null });
    const buddies = people.buddies.map(({ id, name }) => ({ id, name }));
    if (JSON.stringify(buddies) !== JSON.stringify(getState().online.buddies)) actions.setOnline({ buddies });
  } catch (error) {
    set({ people: getState().online.on ? loaded.people : null, error: errorText(error) });
  }
};

const changing = async <T = void>(name: string, args: object = {}): Promise<T> => {
  const result = await call<T>(name, args);
  await refreshPeople();
  return result;
};

/* ---------- turning it on and off ---------- */

/** Sends what they chose to share right away, so the first buddy never sees an empty card. */
export const turnOn = async (shared: Shared, share: { shareDays: boolean; shareHabit: boolean }): Promise<void> => {
  const moveSecret = await randomHex();
  await call('save_me', { ...shared, move_hash: await sha256(moveSecret) });
  actions.setOnline({ ...share, on: true, name: shared.name, moveSecrets: [moveSecret], moveNext: '', moving: false });
  await refreshPeople();
};

export const sendStatus = (shared: Shared): Promise<void> => call('save_me', shared);

/** Deletes the account on the server with everything in it, then forgets it here. */
export const turnOff = async (): Promise<void> => {
  await call('delete_me');
  await forgetAccount();
  actions.setOnline({ on: false, name: '', moveSecrets: [], moveNext: '', moving: false, buddies: [] });
  set({ people: null, error: null });
};

/* ---------- buddies ---------- */

export const inviteBuddy = (): Promise<string> => changing<string>('invite_buddy');
export const removeBuddy = (id: string): Promise<void> => changing('remove_buddy', { buddy_id: id });
export const sendPing = (id: string, kind: PingKind): Promise<void> => changing('send_ping', { buddy_id: id, kind });

/** Asks every buddy at once. Works if at least one message got through. */
export const askForHelp = async (): Promise<void> => {
  const results = await Promise.allSettled(getState().online.buddies.map(({ id }) => call('send_ping', { buddy_id: id, kind: 'help' })));
  const failed = results.find((result) => result.status === 'rejected');
  if (failed && !results.some((result) => result.status === 'fulfilled')) throw failed.reason;
};

/** Works for buddy and group codes. Returns null when nothing matches. */
export const enterCode = (code: string): Promise<{ kind: 'buddy' | 'group'; id: string } | null> =>
  changing('use_code', { code, groups: !isUnder18(getState().age) });

/** Opens the share sheet. The words say nothing about quitting, because they may sit in a chat others can see. */
export const shareCode = (code: string, kind: 'buddy' | 'group'): Promise<unknown> =>
  Share.share({
    message: `${tr(kind === 'buddy' ? 'Will you be my buddy on KickThat?' : 'Join my group on KickThat.')} ${tr(`Get the app, tap Join with a code, and enter ${showCode(code)}.`)}`,
  });

/* ---------- groups ---------- */

export const startGroup = (name: string): Promise<string> => changing<string>('start_group', { name });
export const leaveGroup = (id: string): Promise<void> => changing('leave_group', { group_id: id });
export const newGroupCode = (id: string): Promise<string> => changing<string>('new_group_code', { group_id: id });
export const removeMember = (id: string, member: string): Promise<void> => changing('remove_member', { group_id: id, member });
export const blockPerson = (person: string, blocked: boolean): Promise<void> => changing('block_person', { person, blocked });

export const loadFeed = (id: string): Promise<Post[]> => call<Post[]>('group_feed', { group_id: id });
export const addPost = (id: string, kind: PostKind, body: string, days: number | null): Promise<void> => call('post_to_group', { group_id: id, kind, body, days });
export const deletePost = (id: string): Promise<void> => call('delete_post', { post_id: id });
export const cheer = (id: string, sent: boolean): Promise<void> => call('cheer', { post_id: id, sent });
export const reportPost = (id: string): Promise<void> => call('report_post', { post_id: id });
