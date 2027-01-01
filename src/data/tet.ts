import { addDays, type DayKey } from '../lib/dates';

/**
 * The first day of Tết in Vietnam. A table, because it's worked out for Hanoi and can be a day before the Chinese new year, as in 2030.
 * Add the next years before the last one passes.
 */
const TET_DAYS: DayKey[] = ['2027-02-06', '2028-01-26', '2029-02-13', '2030-02-02'];
const DAYS_BEFORE = 21;
const DAYS_AFTER = 9;

/** From the year-end parties until the visits are over. */
export const tetNear = (today: DayKey): boolean => TET_DAYS.some((day) => today >= addDays(day, -DAYS_BEFORE) && today <= addDays(day, DAYS_AFTER));

type Section = { title: string; points: string[]; drinkingOnly?: boolean };

/** Shown in Vietnamese only. The English is here so it's translated like everything else. */
export const TET_PLAN: Section[] = [
  {
    title: 'Before the first visit',
    points: [
      'Decide your number for each day while it is quiet. It can be zero.',
      'Tell one person at the table, like your partner, a cousin or a friend, so they can back you up.',
      'If you drink every day and feel shaky without it, please see a doctor before you stop.',
    ],
    drinkingOnly: true,
  },
  {
    title: 'When someone raises a glass',
    points: [
      'Raise yours too, with tea, water or a soft drink. Joining the toast is what most people care about.',
      '"I have to drive today." The law bans driving with any alcohol in your body, so people respect this one.',
      '"My doctor told me to rest my liver. Let me toast you with tea."',
      'With elders, hold your glass with both hands and wish them health first. Good manners leave very little to argue about.',
    ],
    drinkingOnly: true,
  },
  {
    title: 'Between visits',
    points: [
      'Eat something before you go, and keep the first visit of the day short.',
      'Offer to help in the kitchen, take the kids outside or pour the tea. Busy hands get fewer offers.',
      'Plan how you get home, and a time to leave.',
    ],
  },
  {
    title: 'When the house goes still',
    points: [
      'Long days off can bring boredom, old feelings and late nights. Choose one thing to do each evening now.',
      'If you slip, it is one day of the holiday. Your total days stay, and tomorrow is open.',
    ],
  },
];
