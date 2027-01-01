import type { HabitId, UnitId } from '@/data/habits';
import { currentLanguage } from './index';

/** Drinks are counted the local way. Chosen once, when the habit is added, so old entries keep their meaning. */
export const localUnit = (habit: HabitId): UnitId | undefined => (habit === 'alcohol' && currentLanguage() === 'vi' ? 'tenGrams' : undefined);
