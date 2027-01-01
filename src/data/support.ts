/* eslint-disable ts-patterns/no-magic-numbers -- content: timeline days are data */
import { MOVED } from './challenges';
import type { HabitId, SafetyFlag } from './habits';

/** Thought traps for the Urge screen, each with a short, kind reply. */
export const THOUGHTS = [
  { thought: 'Just once', reply: 'Once is how every streak ends. This urge will pass in minutes if you let it.' },
  { thought: 'I deserve it', reply: 'You do deserve something good. Pick a reward that you will still like tomorrow.' },
  { thought: "I'm bored", reply: 'Boredom is uncomfortable, not dangerous. Move your body or change rooms.' },
  { thought: 'Nobody will know', reply: 'You will know. Your streak is a promise to yourself.' },
  { thought: "I've already blown it", reply: 'Every hour is a fresh start. The next choice is the only one that counts.' },
] as const;

/** Quick things to do now. Shown in the Urge screen. */
export const ACTIONS: Record<HabitId | 'any', string[]> = {
  any: ['Walk for 5 minutes', 'Splash cold water on your face', 'Do 10 push-ups', 'Text a friend', 'Drink a glass of water'],
  porn: ['Leave the bedroom', 'Put your phone in another room', 'Turn on the lights'],
  weed: ['Eat a snack', 'Take a hot shower', 'Go outside for fresh air'],
  alcohol: ['Make a fizzy drink without alcohol', 'Eat something', 'Leave the place you are in'],
  nicotine: ['Chew gum', 'Take 10 deep breaths', 'Keep your hands busy'],
  scrolling: ['Put the phone face down', 'Read one page of a book', 'Stand up and stretch'],
  custom: ['Change rooms', 'Write down how you feel'],
};

/** Answers to "What helped?" after an urge passes. */
export const HELPERS = ['Breathing', 'My why', MOVED, 'Waiting it out', 'Talking to someone', 'Something else'] as const;

export const FEELINGS = ['Frustrated', 'Sad', 'Numb', 'Okay', 'Determined'] as const;

export const MOODS = ['Awful', 'Low', 'Okay', 'Good', 'Great'] as const;

export type TimelineStep = { day: number; title: string; text: string; source: string; smokeOnly?: boolean };

/**
 * What usually happens after stopping, with the source for each step.
 * Porn, scrolling and custom have no timeline: we show the person's own check-ins instead of brain claims.
 */
export const TIMELINES: Partial<Record<HabitId, TimelineStep[]>> = {
  nicotine: [
    { day: 0, title: '20 minutes', text: 'Your pulse starts to drop back toward normal.', source: 'NHS Better Health' },
    { day: 0.5, title: '8 hours', text: 'Oxygen levels recover and carbon monoxide in your blood halves.', source: 'NHS Better Health', smokeOnly: true },
    { day: 2, title: '48 hours', text: 'Taste and smell start to come back.', source: 'NHS Better Health' },
    { day: 3, title: '3 days', text: 'Withdrawal usually peaks around now. A craving lasts up to 15 minutes.', source: 'NHS Better Health' },
    { day: 28, title: '4 weeks', text: 'People who make it to 28 days are 5 times more likely to stay quit.', source: 'NHS Stop Smoking' },
    { day: 84, title: '12 weeks', text: 'Blood flow is better, so walking and running get easier.', source: 'NHS Better Health' },
    { day: 365, title: '1 year', text: 'Risk of heart disease drops sharply within 1 to 2 years.', source: 'CDC', smokeOnly: true },
  ],
  weed: [
    { day: 1, title: 'Days 1 to 3', text: 'Restless, irritable and poor sleep are common as THC leaves.', source: 'Budney et al., 2004' },
    { day: 2, title: 'Days 2 to 6', text: 'Withdrawal usually peaks. Strange, vivid dreams are normal as deep sleep comes back.', source: 'Budney et al., 2004' },
    { day: 5, title: 'About day 5', text: 'Appetite usually comes back.', source: 'Budney et al., 2004' },
    { day: 14, title: 'Weeks 2 to 3', text: 'Most symptoms fade. Mood can dip for a bit in week 2.', source: 'Budney et al., 2004' },
    { day: 28, title: 'About 4 weeks', text: 'In small studies, brain cannabinoid receptors return to normal levels.', source: 'Hirvonen et al., 2012' },
  ],
  alcohol: [
    { day: 0.25, title: '6 to 72 hours', text: 'This is when withdrawal can happen. If you drank heavily, talk to a doctor.', source: 'NIAAA' },
    { day: 7, title: '1 week', text: 'Sleep may feel worse at first. That is common and it improves.', source: 'NIAAA' },
    { day: 14, title: '2 to 3 weeks', text: 'Fat in the liver starts to go down.', source: 'British Liver Trust' },
    { day: 30, title: '1 month', text: 'In one study, blood pressure and insulin resistance improved after a dry month.', source: 'Mehta et al., BMJ Open 2018' },
  ],
};

export type CrisisLine = { country: string; name: string; number: string; text?: string };

export const CRISIS_LINES: CrisisLine[] = [
  { country: 'United States', name: '988 Suicide and Crisis Lifeline', number: '988', text: '988' },
  { country: 'United States', name: 'SAMHSA Helpline (drugs and alcohol)', number: '18006624357' },
  { country: 'United Kingdom', name: 'Samaritans', number: '116123' },
  { country: 'Canada', name: '9-8-8 Suicide Crisis Helpline', number: '988', text: '988' },
  { country: 'Australia', name: 'Lifeline', number: '131114' },
  { country: 'Vietnam', name: 'Emergency medical', number: '115' },
  { country: 'Vietnam', name: 'Ngày Mai, for depression and crisis. Open some afternoons and evenings.', number: '0963061414' },
  { country: 'Vietnam', name: 'Free help to quit smoking, 8 AM to 10 PM', number: '18006606' },
];

/** Lines for the reader's own country come first. */
export const crisisLinesFor = (country: string): CrisisLine[] => [...CRISIS_LINES].sort((a, b) => Number(b.country === country) - Number(a.country === country));

export const FIND_A_HELPLINE = 'https://findahelpline.com';

export const EMERGENCY_SIGNS =
  'Call emergency services now (911 in the US, 999 in the UK, 115 in Vietnam) if someone who stopped or cut down has a seizure, sees or hears things that are not there, is very confused, has a fever or an uneven heartbeat, or keeps vomiting.';

export const SAFETY_CARDS: Record<SafetyFlag, { title: string; body: string }> = {
  alcoholWithdrawal: {
    title: 'Talk to a doctor before you stop',
    body: 'Stopping alcohol suddenly can be dangerous if your body is used to it. Shaking, sweating, or feeling sick or anxious until you drink are signs of this. A doctor can help you stop safely, sometimes with medicine. Until then, please don\'t stop all at once. You can use KickThat to log what you drink.',
  },
  chs: {
    title: 'Vomiting that hot showers ease',
    body: 'This can be a sign of cannabis hyperemesis syndrome. It usually gets better after stopping weed. If you cannot keep fluids down, get medical help today.',
  },
  lowMood: {
    title: "You don't have to carry this alone",
    body: 'Feeling down most days is hard. Talking to someone helps. If you ever think about hurting yourself, call or text a crisis line now.',
  },
};
