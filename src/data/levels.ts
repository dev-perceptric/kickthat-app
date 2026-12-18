/* eslint-disable ts-patterns/no-magic-numbers -- content: milestone days and pet levels are data */

/** Days that get a celebration. After a year, every year. */
export const MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365] as const;

/** The pet grows at these point totals. */
export const PET_LEVELS = [
  { at: 0, name: 'Sprout' },
  { at: 5, name: 'Seedling' },
  { at: 15, name: 'Buddy' },
  { at: 35, name: 'Champ' },
  { at: 70, name: 'Legend' },
] as const;
