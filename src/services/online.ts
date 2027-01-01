import { createClient, isAuthRetryableFetchError, type SupabaseClient } from '@supabase/supabase-js';
import { digestStringAsync, CryptoDigestAlgorithm, getRandomBytesAsync } from 'expo-crypto';
import Storage from 'expo-sqlite/kv-store';
import { AppState, Platform } from 'react-native';

import { actions, getState, saveState } from '@/store/app';

/**
 * The connection to our own server. It's only opened after someone turns on buddies, groups or backup.
 * Both values are public and ship inside the app. Without them, the app hides everything that needs the server.
 */
const SERVER_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SERVER_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '';
export const onlineReady = Boolean(SERVER_URL && SERVER_KEY);

const SECRET_BYTES = 32;
const HEX = 16;
const HEX_DIGITS = 2;

/** Words for the errors the server raises on purpose. */
const MESSAGES = {
  words_blocked: 'Please leave out links, phone numbers and hurtful words.',
  too_long: 'That is a little long. Please shorten it.',
  empty: 'Please write something first.',
  slow_down: "That's a lot in a short time. Please try again later.",
  buddy_limit: 'Each person can have up to 3 buddies, and one of you is there already.',
  not_buddies: "You two aren't buddies any more.",
  own_code: 'That is your own code. Send it to your buddy.',
  too_many_tries: 'Too many wrong codes. Please try again in an hour.',
  group_full: 'This group is full. Groups hold 12 people.',
  group_limit: 'You can be in up to 5 groups.',
  not_member: "You're not in this group any more.",
  not_owner: 'Only the person who runs this group can do that.',
  not_allowed: "You can't do that.",
  adults_only: 'Groups are for people 18 and over. You can still add a buddy.',
  account_gone: 'Please try again.',
  moved: 'Your buddies and groups moved to another phone.',
  other_phone: 'Another phone is using this backup now.',
  journal: "Your journal can't be opened, so we can't back it up. Open the Journal to fix it first.",
  too_big: 'Your backup is too big to save.',
  coach_limit: "That's all the messages for today. The coach is back tomorrow, and the Urge button is always here.",
  coach_full: 'The coach is resting for now. Everything else in KickThat still works.',
  coach_off: 'The coach is resting for now. Everything else in KickThat still works.',
  coach_quiet: "The coach couldn't answer that one. Please try saying it another way.",
} as const;
type Reason = keyof typeof MESSAGES | 'offline';

export class OnlineError extends Error {
  constructor(readonly reason: Reason) {
    super(reason === 'offline' ? "We couldn't reach the server. Check your connection and try again." : MESSAGES[reason]);
  }
}

/** The kind words for any error a screen catches. */
export const errorText = (error: unknown): string => (error instanceof OnlineError ? error.message : new OnlineError('offline').message);

const toError = (message: string): OnlineError => {
  const known = (Object.keys(MESSAGES) as (keyof typeof MESSAGES)[]).find((reason) => message.includes(reason));
  return new OnlineError(known ?? 'offline');
};

let client: SupabaseClient | undefined;
const db = (): SupabaseClient => {
  if (client) return client;
  client = createClient(SERVER_URL, SERVER_KEY, {
    auth: { storage: Platform.OS === 'web' ? globalThis.localStorage : Storage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
  });
  if (Platform.OS !== 'web') {
    const { auth } = client;
    AppState.addEventListener('change', (next) => (next === 'active' ? auth.startAutoRefresh() : auth.stopAutoRefresh()));
  }
  return client;
};

export const randomHex = async (bytes = SECRET_BYTES): Promise<string> =>
  [...(await getRandomBytesAsync(bytes))].map((byte) => byte.toString(HEX).padStart(HEX_DIGITS, '0')).join('');

export const sha256 = (text: string): Promise<string> => digestStringAsync(CryptoDigestAlgorithm.SHA256, text);

const run = async <T>(name: string, args: object): Promise<T> => {
  const { data, error } = await db().rpc(name, args);
  if (error) throw toError(error.message);
  return data as T;
};

/** True when this phone is signed in to an account. Works offline. */
export const accountId = async (): Promise<string | null> => (onlineReady ? ((await db().auth.getSession()).data.session?.user.id ?? null) : null);

/** A new account with no form: no email, phone number or password. */
const signIn = async (): Promise<void> => {
  const { data, error } = await db().auth.getSession();
  // Being offline isn't the same as being signed out. Making a new account here would lose someone's buddies.
  if (error && isAuthRetryableFetchError(error)) throw new OnlineError('offline');
  if (data.session) return;
  // Noted before signing in, so a dropped connection right after can't make the move get forgotten.
  if (getState().online.on) {
    actions.setOnline({ moving: true });
    saveState();
  }
  const made = await db().auth.signInAnonymously();
  if (made.error) throw new OnlineError('offline');
};

/** Takes over the account from before. The server swaps the secret too, so the old phone can't take it back. */
const moveHere = async (): Promise<void> => {
  const { moveSecrets, moveNext } = getState().online;
  const next = moveNext || (await randomHex());
  actions.setOnline({ moveNext: next });
  // On disk before the server hears about it. If the reply gets lost, the next try can use either one.
  saveState();
  const next_hash = await sha256(next);
  for (const secret of [...moveSecrets, next]) {
    if (await run<boolean>('move_here', { secret, next_hash })) {
      actions.setOnline({ moving: false, moveSecrets: [next], moveNext: '' });
      saveState();
      return;
    }
  }
  actions.buddiesMoved();
  throw new OnlineError('moved');
};

let connecting: Promise<void> | undefined;
const connect = (): Promise<void> => {
  connecting ??= (async () => {
    await signIn();
    const { on, moving } = getState().online;
    if (on && moving) await moveHere();
  })().finally(() => {
    connecting = undefined;
  });
  return connecting;
};

/** Calls a function on the server. Throws an `OnlineError` with words that are ready to show. */
export const call = async <T = void>(name: string, args: object = {}): Promise<T> => {
  if (!onlineReady) throw new OnlineError('offline');
  try {
    await connect();
    return await run<T>(name, args).catch(async (error: unknown) => {
      if (!(error instanceof OnlineError) || error.reason !== 'account_gone') throw error;
      // The account was deleted or moved. Signing in again finds out which, and lets a backup carry on.
      await forgetAccount();
      await connect();
      return run<T>(name, args);
    });
  } catch (error) {
    throw error instanceof OnlineError ? error : new OnlineError('offline');
  }
};

/** Asks a small program on our server, signed in as this phone. */
export const callFunction = async <T>(name: string, body: object): Promise<T> => {
  if (!onlineReady) throw new OnlineError('offline');
  try {
    await connect();
    const ask = async (): Promise<T> => {
      const { data, error } = await db().functions.invoke<T | { error: string }>(name, { body });
      if (error || !data) throw new OnlineError('offline');
      if (typeof data === 'object' && 'error' in data) throw toError(data.error);
      return data as T;
    };
    return await ask().catch(async (error: unknown) => {
      if (!(error instanceof OnlineError) || error.reason !== 'account_gone') throw error;
      await forgetAccount();
      await connect();
      return ask();
    });
  } catch (error) {
    throw error instanceof OnlineError ? error : new OnlineError('offline');
  }
};

/** Signs this phone out. The account itself has to be deleted first, or it stays on the server. */
export const forgetAccount = async (): Promise<void> => {
  if (onlineReady) await db().auth.signOut({ scope: 'local' });
};
