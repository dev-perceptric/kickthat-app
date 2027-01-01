import { useSyncExternalStore } from 'react';

import { HABITS } from '@/data/habits';
import { STOP_WORDS } from '@/data/coach';
import { currentLanguage, tr } from '@/i18n';
import { concernIn } from '@/lib/crisis';
import { readAnswer, type About, type Answer, type Concern, type Step, type Turn } from '../../server/supabase/functions/coach/rules';
import { actions } from '@/store/app';
import type { HabitView } from '@/lib/useProgress';
import { call, callFunction, OnlineError, onlineReady } from './online';

/** Hidden until the server has the coach's key. */
export const coachReady = onlineReady && process.env.EXPO_PUBLIC_COACH === '1';

export type Line = Turn & { id: number; concern: Concern; step: Step; fromApp?: boolean; reported?: boolean };

/** The chat lives in memory only. It's gone when the app closes, and it's never in a backup. */
let lines: Line[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const show = (next: Line[]): void => {
  lines = next;
  listeners.forEach((listener) => listener());
};
const add = (line: Omit<Line, 'id'>): void => show([...lines, { ...line, id: nextId++ }]);

export const useChat = (): Line[] =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => lines,
  );

export const clearChat = (): void => show([]);

const aboutMe = (habit: HabitView | undefined, doctorFirst: boolean): About => ({
  habit: habit ? (habit.id === 'custom' ? habit.label : HABITS[habit.id].label) : '',
  goal: habit?.goal ?? 'quit',
  days: habit?.current ?? 0,
  doctorFirst,
  language: currentLanguage(),
});

/**
 * Sends a message and adds the reply. Words that sound like an emergency never go to the AI:
 * the app answers by itself, at once. That works offline too, and after the day's messages are used up.
 */
export const askCoach = async (text: string, habit: HabitView | undefined, doctorFirst: boolean, hasMessages: boolean): Promise<void> => {
  const concern = concernIn(text);
  if (concern !== 'none') {
    add({ from: 'me', text, concern: 'none', step: 'none', fromApp: true });
    add({ from: 'coach', text: tr(STOP_WORDS[concern]), concern, step: 'none', fromApp: true });
    return;
  }
  if (!hasMessages) throw new OnlineError('coach_limit');
  // Answers the app gave by itself, and what led to them, stay on the phone.
  const turns: Turn[] = [...lines.filter((line) => !line.fromApp), { from: 'me' as const, text }].map(({ from, text: said }) => ({ from, text: said }));
  const before = lines;
  add({ from: 'me', text, concern: 'none', step: 'none' });
  try {
    const answer: Answer | null = readAnswer(JSON.stringify(await callFunction<Answer>('coach', { turns, about: aboutMe(habit, doctorFirst) })));
    if (!answer) throw new OnlineError('coach_quiet');
    add({ from: 'coach', text: answer.reply, concern: answer.concern, step: answer.step });
    actions.countCoach();
  } catch (error) {
    // Puts the chat back, so the message can be sent again.
    show(before);
    throw error;
  }
};

/** Sends us the reply only, never what they wrote. */
export const reportReply = async (line: Line): Promise<void> => {
  await call('report_coach', { reply: line.text });
  show(lines.map((item) => (item.id === line.id ? { ...item, reported: true } : item)));
};
