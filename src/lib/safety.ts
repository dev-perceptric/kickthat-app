/* Who should see a doctor before they stop drinking. No runtime imports with the @ alias, so node tests can load this file. */
import type { AppState } from '@/store/app';
import { HABITS, type HabitId } from '../data/habits';
import { safetyFlags } from './progress';

const ALCOHOL_QUESTIONS = HABITS.alcohol.quiz.map((question) => ({ habitId: 'alcohol', question }));

/** True when an alcohol answer raised the withdrawal warning, even if a doctor is helping now. */
export const alcoholFlag = (answers: AppState['answers']): boolean => safetyFlags(ALCOHOL_QUESTIONS, answers).includes('alcoholWithdrawal');

/** True when stopping alcohol suddenly could be dangerous and no doctor is involved yet. No quit plan, limit or reward is offered then. */
export const needsDoctor = (id: HabitId, s: Pick<AppState, 'answers' | 'doctorOk'>): boolean => id === 'alcohol' && !s.doctorOk && alcoholFlag(s.answers);
