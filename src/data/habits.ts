/* eslint-disable ts-patterns/no-magic-numbers -- content: quiz points, urge lengths and money values are data */
import type { IconName } from '@/components/Icon';

export type HabitId = 'porn' | 'weed' | 'alcohol' | 'nicotine' | 'scrolling' | 'custom';

/** A red flag that turns on a safety card in onboarding and in Me. */
export type SafetyFlag = 'alcoholWithdrawal' | 'chs' | 'lowMood';

export type QuizOption = {
  label: string;
  /** Points toward the habit score. */
  points: number;
  /** Dollars a week, for the cost screen. */
  dollarsPerWeek?: number;
  /** Minutes a day, for the hours-back screen. */
  minutesPerDay?: number;
  flag?: SafetyFlag;
};

export type QuizQuestion = { id: string; text: string; options: QuizOption[]; note?: string };

/** How a cut-back habit is counted. */
export type Unit = {
  one: string;
  many: string;
  /** Limits move by this much. */
  step: number;
  /** The limit we start the picker at. */
  start: number;
  most: number;
  /** One-tap amounts for the log. */
  quick: { label: string; amount: number }[];
};

/** Ways to count nicotine. Without one, we count times. */
export type NicotineUnit = 'cigarette' | 'puff' | 'pouch';
/** `tenGrams` is the Vietnamese "đơn vị cồn": 10 g of alcohol, where a US drink is 14 g. */
export type UnitId = NicotineUnit | 'tenGrams';

export type HabitDef = {
  id: HabitId;
  label: string;
  /** Short verb phrase for the pledge: "Today I won't ___." */
  pledge: string;
  icon: IconName;
  /** How long the Urge timer runs, in seconds. Nicotine follows the NHS craving length. */
  urgeSeconds: number;
  /** Word for a clean day on the counter. */
  dayWord: string;
  quiz: QuizQuestion[];
  /** Missing when the only goal is to quit. */
  unit?: Unit;
};

const spend = (id: string, text: string): QuizQuestion => ({
  id,
  text,
  options: [
    { label: 'Nothing', points: 0, dollarsPerWeek: 0 },
    { label: 'Under $20', points: 0, dollarsPerWeek: 12 },
    { label: '$20 to $50', points: 1, dollarsPerWeek: 35 },
    { label: '$50 to $100', points: 2, dollarsPerWeek: 75 },
    { label: 'More than $100', points: 3, dollarsPerWeek: 130 },
  ],
});

const timeSpent = (id: string, text: string): QuizQuestion => ({
  id,
  text,
  options: [
    { label: 'Under 30 minutes', points: 0, minutesPerDay: 20 },
    { label: '30 to 60 minutes', points: 1, minutesPerDay: 45 },
    { label: '1 to 2 hours', points: 2, minutesPerDay: 90 },
    { label: 'More than 2 hours', points: 3, minutesPerDay: 150 },
  ],
});

/** A yes means stopping suddenly could be dangerous, so a doctor comes first. Questions follow docs/research/alcohol.md, 3.2. */
const withdrawal = (id: string, text: string, note?: string): QuizQuestion => ({
  id,
  text,
  note,
  options: [
    { label: 'Yes', points: 3, flag: 'alcoholWithdrawal' },
    { label: 'No', points: 0 },
  ],
});

const tries: QuizQuestion = {
  id: 'tries',
  text: 'Have you tried to stop before?',
  options: [
    { label: 'This is my first try', points: 0 },
    { label: 'Once or twice', points: 1 },
    { label: 'Many times', points: 2 },
  ],
};

export const HABITS: Record<HabitId, HabitDef> = {
  porn: {
    id: 'porn',
    label: 'Porn',
    pledge: "Today I won't watch porn.",
    icon: 'eyeSlash',
    urgeSeconds: 90,
    dayWord: 'days free',
    quiz: [
      {
        id: 'often',
        text: 'How often do you watch porn right now?',
        options: [
          { label: 'Every day', points: 4 },
          { label: 'A few times a week', points: 3 },
          { label: 'About once a week', points: 2 },
          { label: 'Less than that', points: 1 },
        ],
      },
      {
        id: 'trend',
        text: 'Compared to a year ago, do you watch more or less?',
        options: [
          { label: 'More', points: 2 },
          { label: 'About the same', points: 1 },
          { label: 'Less', points: 0 },
        ],
      },
      {
        id: 'impact',
        text: 'How much does it get in the way of your focus, mood or relationships?',
        options: [
          { label: 'A lot', points: 3 },
          { label: 'Some', points: 2 },
          { label: 'A little', points: 1 },
          { label: 'Not at all', points: 0 },
        ],
      },
      timeSpent('time', 'On a typical day, how much time does it take?'),
      tries,
    ],
  },
  weed: {
    id: 'weed',
    unit: { one: 'session', many: 'sessions', step: 1, start: 1, most: 10, quick: [{ label: '1 session', amount: 1 }] },
    label: 'Weed',
    pledge: "Today I won't smoke weed.",
    icon: 'leaf',
    urgeSeconds: 300,
    dayWord: 'days clear',
    quiz: [
      {
        id: 'often',
        text: 'How often do you use weed?',
        options: [
          { label: 'Several times a day', points: 4 },
          { label: 'Every day', points: 3 },
          { label: 'A few times a week', points: 2 },
          { label: 'Once a week or less', points: 1 },
        ],
      },
      {
        id: 'wake',
        text: 'How soon after waking up do you first use?',
        options: [
          { label: 'Within an hour', points: 3 },
          { label: 'Before noon', points: 2 },
          { label: 'Afternoon or evening', points: 1 },
          { label: 'Only some days', points: 0 },
        ],
      },
      {
        id: 'years',
        text: 'How long have you used this often?',
        options: [
          { label: 'Under a year', points: 0 },
          { label: '1 to 3 years', points: 1 },
          { label: '3 to 10 years', points: 2 },
          { label: 'More than 10 years', points: 3 },
        ],
      },
      {
        id: 'chs',
        text: 'Do you get bouts of vomiting that hot showers ease?',
        options: [
          { label: 'Yes', points: 2, flag: 'chs' },
          { label: 'No', points: 0 },
        ],
      },
      spend('spend', 'How much do you spend on weed in a week?'),
      tries,
    ],
  },
  alcohol: {
    id: 'alcohol',
    unit: {
      one: 'drink',
      many: 'drinks',
      step: 1,
      start: 2,
      most: 15,
      // US standard drinks: 14 g of alcohol.
      quick: [
        { label: 'Beer, 12 oz', amount: 1 },
        { label: 'Pint, 16 oz', amount: 1.3 },
        { label: 'Wine, 5 oz', amount: 1 },
        { label: 'Shot, 1.5 oz', amount: 1 },
        { label: 'Strong cocktail', amount: 2 },
      ],
    },
    label: 'Alcohol',
    pledge: "Today I won't drink.",
    icon: 'wineglass',
    urgeSeconds: 600,
    dayWord: 'days dry',
    quiz: [
      {
        id: 'auditc1',
        text: 'How often do you have a drink containing alcohol?',
        options: [
          { label: 'Never', points: 0 },
          { label: 'Monthly or less', points: 1 },
          { label: '2 to 4 times a month', points: 2 },
          { label: '2 to 3 times a week', points: 3 },
          { label: '4 or more times a week', points: 4 },
        ],
      },
      {
        id: 'auditc2',
        text: 'How many standard drinks containing alcohol do you have on a typical day when you drink?',
        options: [
          { label: '1 or 2', points: 0 },
          { label: '3 or 4', points: 1 },
          { label: '5 or 6', points: 2 },
          { label: '7 to 9', points: 3 },
          { label: '10 or more', points: 4 },
        ],
      },
      {
        id: 'auditc3',
        text: 'How often do you have six or more drinks on one occasion?',
        options: [
          { label: 'Never', points: 0 },
          { label: 'Less than monthly', points: 1 },
          { label: 'Monthly', points: 2 },
          { label: 'Weekly', points: 3 },
          { label: 'Daily or almost daily', points: 4 },
        ],
      },
      withdrawal('shakes', 'When you go several hours without a drink, do you get shaky, sweaty, sick, anxious or a racing heart?'),
      withdrawal('morning', 'Do you ever drink in the morning to steady yourself?'),
      withdrawal('seizure', 'Have you ever had a seizure, seen things that were not there, or had the DTs after stopping or cutting down?'),
      withdrawal('heavy', 'Do you have 8 or more drinks on most days?'),
      withdrawal(
        'health',
        'Do any of these fit you?',
        'You take sleeping pills, benzodiazepines or opioids, you are pregnant, or you have a liver, heart or seizure condition.',
      ),
      spend('spend', 'How much do you spend on drinks in a week?'),
    ],
  },
  nicotine: {
    id: 'nicotine',
    unit: { one: 'time', many: 'times', step: 1, start: 10, most: 40, quick: [{ label: '1 time', amount: 1 }, { label: '5 times', amount: 5 }] },
    label: 'Vaping or smoking',
    pledge: "Today I won't vape or smoke.",
    icon: 'smoke',
    urgeSeconds: 900,
    dayWord: 'days free',
    quiz: [
      {
        id: 'product',
        text: 'What do you use most?',
        options: [
          { label: 'Vape', points: 0 },
          { label: 'Cigarettes', points: 0 },
          { label: 'Pouches', points: 0 },
          { label: 'A mix', points: 0 },
        ],
      },
      {
        id: 'amount',
        text: 'How much do you use in a day?',
        options: [
          { label: 'A little', points: 0 },
          { label: 'A medium amount', points: 1 },
          { label: 'A lot', points: 2 },
          { label: 'All day long', points: 3 },
        ],
      },
      {
        id: 'wake',
        text: 'How soon after you wake up do you first use?',
        options: [
          { label: 'Within 5 minutes', points: 3 },
          { label: '6 to 30 minutes', points: 2 },
          { label: '31 to 60 minutes', points: 1 },
          { label: 'After 60 minutes', points: 0 },
        ],
      },
      spend('spend', 'How much do you spend on it in a week?'),
      tries,
    ],
  },
  scrolling: {
    id: 'scrolling',
    unit: {
      one: 'minute',
      many: 'minutes',
      step: 15,
      start: 60,
      most: 300,
      quick: [
        { label: '15 minutes', amount: 15 },
        { label: '30 minutes', amount: 30 },
        { label: '1 hour', amount: 60 },
      ],
    },
    label: 'Doomscrolling',
    pledge: "Today I won't scroll my day away.",
    icon: 'phone',
    urgeSeconds: 90,
    dayWord: 'days in control',
    quiz: [
      {
        id: 'hours',
        text: 'How many hours a day are you on your phone?',
        note: 'A guess is fine.',
        options: [
          { label: 'Under 2 hours', points: 0, minutesPerDay: 30 },
          { label: '2 to 4 hours', points: 1, minutesPerDay: 90 },
          { label: '4 to 6 hours', points: 2, minutesPerDay: 180 },
          { label: 'More than 6 hours', points: 3, minutesPerDay: 270 },
        ],
      },
      {
        id: 'morning',
        text: 'Do you open social apps before you get out of bed?',
        options: [
          { label: 'Every day', points: 2 },
          { label: 'Some days', points: 1 },
          { label: 'Rarely', points: 0 },
        ],
      },
      {
        id: 'sleep',
        text: 'Does scrolling keep you up past when you meant to sleep?',
        options: [
          { label: 'Most nights', points: 3 },
          { label: 'Some nights', points: 2 },
          { label: 'Rarely', points: 0 },
        ],
      },
      tries,
    ],
  },
  custom: {
    id: 'custom',
    unit: { one: 'time', many: 'times', step: 1, start: 1, most: 20, quick: [{ label: '1 time', amount: 1 }] },
    label: 'Something else',
    pledge: "Today I'll keep my promise to myself.",
    icon: 'sparkle',
    urgeSeconds: 120,
    dayWord: 'days free',
    quiz: [
      {
        id: 'often',
        text: 'How often does this habit win right now?',
        options: [
          { label: 'Every day', points: 3 },
          { label: 'A few times a week', points: 2 },
          { label: 'About once a week', points: 1 },
          { label: 'Less than that', points: 0 },
        ],
      },
      {
        id: 'impact',
        text: 'How much does it get in the way of your life?',
        options: [
          { label: 'A lot', points: 3 },
          { label: 'Some', points: 2 },
          { label: 'A little', points: 1 },
        ],
      },
      spend('spend', 'How much does it cost you in a week?'),
    ],
  },
};

export const HABIT_ORDER: HabitId[] = ['porn', 'scrolling', 'weed', 'alcohol', 'nicotine', 'custom'];

/** Asked once, after the habit questions. Item from the PHQ-2. */
export const MOOD_QUESTION: QuizQuestion = {
  id: 'mood',
  text: 'Over the last 2 weeks, how often have you felt down or hopeless?',
  options: [
    { label: 'Not at all', points: 0 },
    { label: 'Several days', points: 0 },
    { label: 'More than half the days', points: 0 },
    { label: 'Nearly every day', points: 0, flag: 'lowMood' },
  ],
};

export const UNITS: Record<UnitId, Unit> = {
  cigarette: { one: 'cigarette', many: 'cigarettes', step: 1, start: 10, most: 60, quick: [{ label: '1 cigarette', amount: 1 }, { label: '5 cigarettes', amount: 5 }] },
  puff: { one: 'puff', many: 'puffs', step: 10, start: 100, most: 600, quick: [{ label: '5 puffs', amount: 5 }, { label: '10 puffs', amount: 10 }, { label: '50 puffs', amount: 50 }] },
  pouch: { one: 'pouch', many: 'pouches', step: 1, start: 6, most: 30, quick: [{ label: '1 pouch', amount: 1 }] },
  // Grams are ml x strength x 0.789, and each label says what it was worked out from.
  tenGrams: {
    one: 'unit of alcohol',
    many: 'units of alcohol',
    step: 1,
    start: 2,
    most: 20,
    quick: [
      { label: 'Can of beer, 330 ml at 5%', amount: 1.3 },
      { label: 'Bottle of beer, 450 ml at 5%', amount: 1.8 },
      { label: 'Draft beer, 500 ml at 4%', amount: 1.6 },
      { label: 'Small cup of spirits, 30 ml at 40%', amount: 1 },
      { label: 'Glass of wine, 150 ml at 12%', amount: 1.4 },
    ],
  },
};

export const NICOTINE_UNITS: NicotineUnit[] = ['cigarette', 'puff', 'pouch'];

/** The unit a habit is counted in. */
export const unitOf = (habit: { id: HabitId; unit?: UnitId }): Unit | undefined => (habit.unit ? UNITS[habit.unit] : HABITS[habit.id].unit);

export const TRIGGERS = ['Bored', 'Stressed', 'Lonely', 'Late night', 'In bed', 'Tired', 'After work', 'With friends', 'Sad', 'Angry'] as const;

export const SOURCES = ['TikTok', 'Instagram', 'YouTube', 'A friend', 'App Store', 'Reddit', 'Other'] as const;

export const AGE_RANGES = ['Under 18', '18 to 24', '25 to 34', '35 to 44', '45 or older'] as const;

export const WHY_IDEAS = ['Be present for my family', 'A clear head at work', 'Sleep better', 'Save money', 'Feel proud of myself', 'Be in control again'] as const;
