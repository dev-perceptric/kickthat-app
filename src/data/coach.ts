import type { Href } from 'expo-router';

import type { Concern, Step } from '../../server/supabase/functions/coach/rules';

export const FREE_PER_DAY = 5;

/** The button under a reply, and where it goes. */
export const STEP_BUTTONS: Record<Exclude<Step, 'none'>, { label: string; href: Href }> = {
  urge: { label: 'Ride out the urge', href: '/urge' },
  breathe: { label: 'Breathe with a voice', href: { pathname: '/listen/[id]', params: { id: 'breathe' } } },
  journal: { label: 'Write it down', href: { pathname: '/journal/[id]', params: { id: 'new' } } },
  log: { label: 'Open my log', href: '/log' },
  block: { label: 'Block some apps', href: '/block' },
  focus: { label: 'Start a focus session', href: '/focus' },
  buddy: { label: 'Ask a buddy', href: '/people' },
  slip: { label: 'Log a slip', href: '/slip' },
  goal: { label: 'Look at my goal', href: '/habits' },
  why: { label: 'Read my why', href: '/why' },
};

/** Said by the app itself, so these words never depend on the AI. */
export const STOP_WORDS: Record<Exclude<Concern, 'none'>, string> = {
  crisis: "I'm really glad you said that. This is bigger than an app, and you deserve a real person right now. Please call or text one of these lines, and get near someone you trust.",
  medical: 'That can be an emergency, and it can get worse fast. Please call emergency services now, or ask someone near you to call. Stay with someone if you can.',
};

export const STARTERS = ['I have an urge right now', 'I slipped today', 'Help me plan tonight', "I can't sleep"];
