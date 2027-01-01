/* eslint-disable ts-patterns/no-magic-numbers -- content: lesson days and minutes are data */

export type Lesson = { id: string; day: number; title: string; minutes: number; body: string[]; task: string };

/**
 * The 30-day plan. Days 1 to 7 use motivational interviewing (your reasons, the cost, the urge wave).
 * Days 8 to 30 use CBT (thought traps, if-then plans, changing your space). Written for any habit.
 * `tracks.ts` swaps in ten lessons for each habit.
 */
const SHARED: Omit<Lesson, 'id'>[] = [
  {
    day: 1,
    title: 'Why you showed up',
    minutes: 3,
    body: [
      'You opened this app for a reason. Maybe you are tired of feeling stuck. Maybe someone you love is part of it.',
      'People who name their reason in their own words stick with change longer than people who are pushed by others.',
      'Your reason is your anchor. On hard days, you will come back to it.',
    ],
    task: 'Read your why out loud once today.',
  },
  {
    day: 2,
    title: 'What it really costs',
    minutes: 3,
    body: [
      'Every habit takes something: money, time, sleep, focus or how you feel about yourself.',
      'Most of that cost is hidden because it comes in small pieces. Adding it up makes it real.',
      'You saw your yearly number when you signed up. Think about one thing you would rather spend it on.',
    ],
    task: 'Write down one thing you will do with the time or money you get back.',
  },
  {
    day: 3,
    title: 'The urge wave',
    minutes: 4,
    body: [
      'An urge feels like it will grow forever. It does not. It rises, peaks and falls, like a wave.',
      'Most urges peak within a few minutes and fade within 15 to 30 minutes if you do not feed them.',
      'Your job is to ride the wave, not to fight the ocean. Breathe, wait and watch it shrink.',
    ],
    task: 'Next time an urge comes, tap Urge and ride it out with the timer.',
  },
  {
    day: 4,
    title: 'Your triggers',
    minutes: 3,
    body: [
      'Urges rarely come out of nowhere. They follow a feeling, a place, a time or a person.',
      'Common ones are boredom, stress, being alone at night and lying in bed with your phone.',
      'You picked some triggers when you joined. Knowing them means you can see the wave coming.',
    ],
    task: 'Notice one trigger today. Just notice it. No need to fix it yet.',
  },
  {
    day: 5,
    title: 'Two sides of you',
    minutes: 3,
    body: [
      'Part of you wants to stop. Part of you wants to keep going. Both are normal.',
      'The habit gave you something real, like relief, comfort or a break. That is why it stuck.',
      'Ask: what did it give me? Then ask: how else can I get that?',
    ],
    task: 'Write down one thing the habit gave you, and one other way to get it.',
  },
  {
    day: 6,
    title: 'Small wins count',
    minutes: 3,
    body: [
      'Big change is made of small wins. One urge beaten is a real win.',
      'Each time you choose differently, the next choice gets a little easier.',
      'That is why we count urges beaten, not only days.',
    ],
    task: 'Close today with Kick it, even if the day was messy.',
  },
  {
    day: 7,
    title: 'One week in',
    minutes: 3,
    body: [
      'A week is a real milestone. The first days are often the hardest part.',
      'Look back. What helped most? What made it harder?',
      'Keep what worked. Change one thing that did not.',
    ],
    task: 'Pick one thing that helped this week and plan to do it again.',
  },
  {
    day: 8,
    title: 'Thoughts are not orders',
    minutes: 4,
    body: [
      'During an urge your brain makes a good case: "just once", "I deserve it", "nobody will know".',
      'These are thought traps. They sound true in the moment and fall apart an hour later.',
      'You do not have to argue with them. Name them, and let them pass.',
    ],
    task: 'When a thought trap shows up, say its name: "That is the just-once thought."',
  },
  {
    day: 9,
    title: 'If-then plans',
    minutes: 4,
    body: [
      'An if-then plan decides ahead of time what you will do: "If I feel bored after work, then I go for a walk."',
      'Studies show plans like this make people much more likely to follow through.',
      'Your brain stops having to choose in the hard moment. The choice is already made.',
    ],
    task: 'Write one if-then plan for your top trigger.',
  },
  {
    day: 10,
    title: 'Change your space',
    minutes: 3,
    body: [
      'Willpower runs out. Your space does not.',
      'Make the habit harder to reach: move the charger out of the bedroom, clear the stash, delete the app, take a new route home.',
      'Every bit of friction buys you time to choose.',
    ],
    task: 'Add one bit of friction today.',
  },
  {
    day: 11,
    title: 'Sleep is your shield',
    minutes: 3,
    body: [
      'Tired brains give in more. Late nights are when many urges win.',
      'A steady bedtime and a phone outside the bedroom protect you more than you think.',
      'Sleep may be rough at first. That is normal and it improves.',
    ],
    task: 'Set a phone-down time tonight, 30 minutes before bed.',
  },
  {
    day: 12,
    title: 'Stress without the habit',
    minutes: 4,
    body: [
      'If the habit was how you handled stress, you need a new tool, not just a hole.',
      'Fast options: 10 slow breaths, cold water on your face, a short walk, or tensing and relaxing your muscles.',
      'Try a few and keep the ones that work for you.',
    ],
    task: 'Try one stress tool today when you feel tense.',
  },
  {
    day: 13,
    title: 'Riding a big wave',
    minutes: 4,
    body: [
      'Some urges are strong. That does not mean you are failing. It means the habit is losing and pushing back.',
      'Strong urges still pass. Change where you are: stand up, leave the room, go outside.',
      'Moving your body changes the moment.',
    ],
    task: 'Next strong urge, leave the room first, then decide.',
  },
  {
    day: 14,
    title: 'Two weeks',
    minutes: 3,
    body: [
      'Two weeks. Many people notice better sleep, more energy or a clearer head around now.',
      'Others still feel up and down. Both are normal.',
      'Check your Progress tab and see how far you have come.',
    ],
    task: 'Tell one person you trust about your two weeks, or write it down for yourself.',
  },
  {
    day: 15,
    title: 'Slips are data',
    minutes: 4,
    body: [
      'A slip is not the end. Most people who change for good slip along the way.',
      'The danger is the thought "I blew it, so why bother". That thought turns one slip into a week.',
      'Instead ask: what set it off, and what will I do next time?',
    ],
    task: 'Read your slip plan, or write one now for the future.',
  },
  {
    day: 16,
    title: 'Boredom',
    minutes: 3,
    body: [
      'Boredom is one of the biggest triggers. The habit was a quick fix for an empty moment.',
      'Make a short list of things you can do in 5 minutes that are not on a screen.',
      'Boredom is also where new ideas come from. Let it be for a minute.',
    ],
    task: 'Write a list of 5 five-minute things you can do when bored.',
  },
  {
    day: 17,
    title: 'Lonely nights',
    minutes: 3,
    body: [
      'Loneliness makes urges louder, especially late at night.',
      'Reaching out does not have to be big. A text to a friend counts.',
      'Being connected is one of the strongest protections there is.',
    ],
    task: 'Text one person today, about anything.',
  },
  {
    day: 18,
    title: 'Guilt and shame',
    minutes: 4,
    body: [
      'Guilt says "I did a bad thing." Shame says "I am bad."',
      'Guilt can help you change. Shame usually pushes people back to the habit to feel better.',
      'Talk to yourself the way you would talk to a friend who is trying.',
    ],
    task: 'Write one kind sentence to yourself.',
  },
  {
    day: 19,
    title: 'Saying no',
    minutes: 3,
    body: [
      'Friends may offer, or a night out may pull you back in.',
      'A short, ready line helps: "I am taking a break," or "Not tonight, I have an early start."',
      'You do not owe anyone a long reason.',
    ],
    task: 'Pick your no line and say it out loud once.',
  },
  {
    day: 20,
    title: 'Fill the gap',
    minutes: 3,
    body: [
      'The habit took up time. Now there is space.',
      'Fill some of it with things that give back: moving your body, making something, learning something, being with people.',
      'A full life leaves less room for the old habit.',
    ],
    task: 'Plan one thing for this week that you look forward to.',
  },
  {
    day: 21,
    title: 'Three weeks',
    minutes: 3,
    body: [
      'Three weeks of practice. New paths are forming.',
      'Urges may come less often now, but they can still show up out of nowhere. That is normal.',
      'Keep your tools close: Urge button, your why, your if-then plans.',
    ],
    task: 'Update your why if it has changed.',
  },
  {
    day: 22,
    title: 'Risky situations',
    minutes: 4,
    body: [
      'Some moments are riskier: a hard day, a party, a trip, a fight, a payday.',
      'Spot them ahead of time and make a plan for each.',
      'Planning is not weakness. It is how pros do it.',
    ],
    task: 'Name one risky moment coming up and plan for it.',
  },
  {
    day: 23,
    title: 'Your body helps',
    minutes: 3,
    body: [
      'Exercise lowers stress and cuts urges in the short term.',
      'It does not have to be a workout. A 10-minute walk works.',
      'Water and real food help too. Hunger and thirst can feel like cravings.',
    ],
    task: 'Take a 10-minute walk today.',
  },
  {
    day: 24,
    title: 'All or nothing',
    minutes: 3,
    body: [
      '"I already messed up today, so the day is ruined." That is all-or-nothing thinking.',
      'Every hour is a fresh choice. The next decision is the only one that matters.',
      'Progress is not a straight line.',
    ],
    task: 'Catch one all-or-nothing thought today.',
  },
  {
    day: 25,
    title: 'Your values',
    minutes: 4,
    body: [
      'Values are what matters to you: family, health, honesty, freedom, faith, growth.',
      'When the habit and your values clash, the habit usually feels worse afterward.',
      'Small acts that match your values build a life you do not want to escape.',
    ],
    task: 'Do one small thing today that matches a value you hold.',
  },
  {
    day: 26,
    title: 'When urges surprise you',
    minutes: 3,
    body: [
      'Weeks in, an urge can still hit hard. It does not mean you are back at the start.',
      'Old paths fade slowly. A surprise urge is the habit remembering, not winning.',
      'Use the same tools. They still work.',
    ],
    task: 'Practice the breathing in the Urge screen once, even without an urge.',
  },
  {
    day: 27,
    title: 'Helping someone else',
    minutes: 3,
    body: [
      'Helping others who are trying to change helps you stay changed too.',
      'You know things now that you did not know a month ago.',
      'Even a kind word to someone struggling counts.',
    ],
    task: 'Do one kind thing for someone today.',
  },
  {
    day: 28,
    title: 'Your new normal',
    minutes: 3,
    body: [
      'Four weeks. What used to feel impossible is starting to feel normal.',
      'Notice what is different: sleep, money, mood, time, how you see yourself.',
      'This is what you are protecting.',
    ],
    task: 'List three things that are better than four weeks ago.',
  },
  {
    day: 29,
    title: 'Your plan from here',
    minutes: 4,
    body: [
      'Write down your plan for the next month: your top triggers, your if-then plans, and who you can reach out to.',
      'Keep it short so you will read it.',
      'A plan you wrote yourself is the one you will follow.',
    ],
    task: 'Write your plan for next month in three lines.',
  },
  {
    day: 30,
    title: '30 days',
    minutes: 3,
    body: [
      'You made it through the whole plan. That took real effort.',
      'Keep showing up: pledge in the morning, Kick it at night, Urge when you need it.',
      'You are not the same person who opened this app 30 days ago.',
    ],
    task: 'Celebrate in a way that does not involve the habit.',
  },
];

export const LESSONS: Lesson[] = SHARED.map((lesson) => ({ ...lesson, id: String(lesson.day) }));

/** Lessons open without Plus. */
export const FREE_LESSONS = 3;
