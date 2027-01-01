/* eslint-disable ts-patterns/no-magic-numbers -- content: lesson days and minutes are data */
import type { HabitId } from './habits';
import { LESSONS, type Lesson } from './program';

/**
 * The days that differ per habit. Every other day is the shared lesson from `program.ts`.
 * Each claim about the body comes from docs/research, and the wording works for quitting and for cutting back.
 */
type Special = Omit<Lesson, 'id' | 'day'>;
const TRACKS: Partial<Record<HabitId, Record<number, Special>>> = {
  weed: {
    2: {
      title: 'What your body may do',
      minutes: 4,
      body: [
        "About half of people who smoke regularly feel it when they stop. You might be irritable, sweaty or not very hungry, and that usually starts within a day or two.",
        "Days 2 to 6 tend to be the strongest, and most of it fades within two weeks. It's uncomfortable, and it's also your body getting used to life without THC.",
        "If you can't stop vomiting, or hot showers are the only thing that helps, please see a doctor. That can be a real condition linked to weed.",
      ],
      task: 'Put easy food and water where you can see them, so eating takes no effort this week.',
    },
    4: {
      title: 'When do you reach for it?',
      minutes: 3,
      body: [
        'For many people, weed marks a moment: work is over, dinner is done, a game is starting. The moment itself becomes the trigger.',
        "That's good news, because moments are predictable. Once you know yours, you can have something else ready.",
        'Evenings are often the hardest. A shower, a walk or cooking something slow can fill the exact half hour where you used to light up.',
      ],
      task: "Pick the moment that gets you most often, and choose what you'll do in it tonight.",
    },
    7: {
      title: 'One week, and your mood',
      minutes: 3,
      body: [
        'For most people the physical part is easing by now. Your mood can lag behind it, and some people feel low or angry in the second week.',
        "It helps to know that ahead of time. A bad mood on day 9 says something about timing, and very little about whether this is working.",
        "If the low feeling is heavy or you think about hurting yourself, please reach out today. You'll find crisis lines under Me.",
      ],
      task: "Tell one person that next week might be bumpy, so they'll understand if you're short with them.",
    },
    10: {
      title: 'Clear the stash',
      minutes: 3,
      body: [
        "Having weed in the house means deciding against it all day long. That's tiring, and tired people give in.",
        "Most people think of the jar and forget the rest. Grinders, papers, a vape in a coat pocket and the lighter on the desk all bring it back to mind.",
        "If you're cutting back, try keeping only what fits your plan and asking someone else to hold the rest.",
      ],
      task: 'Spend ten minutes going through drawers, bags and the car. Give away or throw out what you find.',
    },
    11: {
      title: 'Sleep and wild dreams',
      minutes: 4,
      body: [
        "Weed holds back the stage of sleep where you dream. When it's gone, that stage comes rushing back, so dreams can get long, strange and very real.",
        'Sleep is usually the last thing to settle, and it can take several weeks. Dreaming that you smoked is common too, and it counts for nothing against you.',
        "A dim last hour and the same bedtime each night help more than trying hard to fall asleep. If you're awake for a long time, get up and do something dull until you feel sleepy.",
      ],
      task: 'Write down one dream in your Journal tomorrow morning. You can watch them calm down over the weeks.',
    },
    14: {
      title: 'Two weeks clear',
      minutes: 3,
      body: [
        "For most people, withdrawal is over about two weeks after stopping. If you still feel off, that's common too, and it usually settles by week three.",
        'Early studies of daily smokers found that the places in the brain where THC lands start to recover within days, and look normal again after about four weeks.',
        "If you've stayed clear so far, you're about halfway there. Food may taste better, and your evenings are probably longer than they used to be.",
      ],
      task: 'Do one thing tonight that you always said you were too high or too tired for.',
    },
    16: {
      title: 'When things feel flat',
      minutes: 3,
      body: [
        'Weed makes dull things interesting. Without it, music, food and games can feel a bit grey for a while.',
        "That usually passes as your brain gets used to ordinary rewards again. It's easy to decide too early that life is just boring now.",
        "Try things that ask something of you, like cooking, drawing or a sport. They're harder to start, and they give more back than watching does.",
      ],
      task: 'Spend 20 minutes on something you do with your hands.',
    },
    19: {
      title: 'Friends who smoke',
      minutes: 4,
      body: [
        "Your friends are still your friends. What changes is the part where something gets passed around.",
        'Telling one of them beforehand makes it far easier, because then somebody is on your side in the room. "I\'m taking a break, so skip me" is enough.',
        "For the first few weeks it can help to meet earlier in the day, somewhere people don't smoke. You can also leave when it starts, and nobody needs a speech.",
      ],
      task: 'Send one friend a message: "I\'m off weed for now. Help me out if it comes up?"',
    },
    22: {
      title: 'The "just this weekend" idea',
      minutes: 4,
      body: [
        "Around now, a friendly thought often turns up: you've proved you can stop, so once won't hurt.",
        "Maybe it wouldn't. The trouble is that once tends to come back the next weekend, and the old pattern is easy to slip into.",
        "If you do want weed in your life later, decide the rules on a calm morning. Which days, how much and with whom? Rules made in the moment usually lose.",
      ],
      task: "Write your answer to \"just this once\" and keep it where you'll see it on Friday.",
    },
    28: {
      title: 'Four weeks clear',
      minutes: 3,
      body: [
        "In small studies, the brain's THC receptors looked normal again about four weeks after daily smokers stopped.",
        'From here, cravings mostly come from places, people and stress. They show up less often, and they can still surprise you at a concert or after a fight.',
        "You've now had about a month of evenings. That's a lot of practice at being you without it.",
      ],
      task: "Look at your money saved on Progress, and put some of it toward something you'll enjoy.",
    },
  },

  alcohol: {
    2: {
      title: 'Safety first',
      minutes: 4,
      body: [
        "If you've been drinking a lot every day, stopping suddenly can be dangerous. Shaking, sweating, feeling sick or feeling very anxious are signs that your body depends on it.",
        'These signs usually start 6 to 12 hours after the last drink and are strongest in the first three days. Please talk to a doctor today if you have them. They can help you stop safely, sometimes with medicine.',
        "Call emergency services if someone has a seizure, sees things that aren't there, or is very confused. If none of this fits you, you can carry on, and it's still good to know.",
      ],
      task: "Be honest with yourself about those signs. If you have any, call a doctor before you change how much you drink.",
    },
    4: {
      title: 'Know your drinking hours',
      minutes: 3,
      body: [
        "Drinking often has a clock. It might be the minute you get home, the cooking, or the gap after the kids are asleep.",
        'Hunger and a bad day make that hour much louder. A proper snack around 5 PM sounds too small to matter, and it helps a surprising amount.',
        'Having another drink ready helps too. Sparkling water in a nice glass keeps your hands and the ritual, and leaves out the alcohol.',
      ],
      task: 'Buy or make one drink you like, and have it cold before your usual hour.',
    },
    7: {
      title: 'One week in',
      minutes: 3,
      body: [
        'People who had withdrawal usually feel better within about a week. Your sleep may still be poor, and that can take longer.',
        "You may also notice more feelings than usual. Alcohol turns the volume down on everything, so some of what you'd put off can come back.",
        "That's a normal part of it. Talking it through with someone helps more than pushing it away.",
      ],
      task: 'Write down one thing that was easier this week than you expected.',
    },
    10: {
      title: 'Make home easier',
      minutes: 3,
      body: [
        "The drink you don't have at home is the easiest one to skip. By the time you've put your shoes on, the urge has often passed its peak.",
        "If you live with someone who drinks, you could ask them to keep it out of sight for a few weeks. Most people say yes when you tell them why.",
        'Change the route home if it goes past your usual shop or bar. Grocery delivery can help here, as long as you skip that aisle too.',
      ],
      task: "Move or give away the alcohol at home, or ask the person you live with to put it somewhere you won't see it.",
    },
    11: {
      title: 'Sleep without a nightcap',
      minutes: 4,
      body: [
        "Alcohol makes you drowsy, and then it breaks up the second half of the night. That's why you can sleep eight hours after drinking and still wake up tired.",
        'People who drank heavily often sleep badly for weeks after they stop, sometimes longer. Poor sleep is a common reason people go back, so it deserves a plan.',
        'Keep your wake-up time the same even after a bad night, and go easy on coffee after lunch. If it stays rough, a doctor can help.',
      ],
      task: 'Choose what replaces the last drink of the night. Herbal tea and a few pages of a book work well.',
    },
    14: {
      title: 'Two weeks',
      minutes: 3,
      body: [
        "If your drinking had put fat into your liver, it can start to repair itself within two or three weeks without alcohol. You won't feel that happening, and it's a good thing to know.",
        'In surveys after a dry month, most people said they slept better and had more energy. Some notice it at two weeks and some need longer.',
        "Whatever you've noticed so far, write it down. On a hard Friday, your own list is more convincing than any study.",
      ],
      task: 'List what has changed so far: mornings, money, skin, arguments, anything.',
    },
    16: {
      title: 'Fun without a drink',
      minutes: 3,
      body: [
        "It's easy to believe the drinks made the night. Often it was the people, the music and not having to get up early.",
        "The first sober party can feel awkward, usually for about half an hour. After that, most people stop noticing what's in your glass.",
        'You can also pick nights that are built around something: bowling, a film, a late meal. They leave less time for standing around with an empty hand.',
      ],
      task: "Plan one night out in the next two weeks that isn't based on drinking.",
    },
    19: {
      title: 'When someone offers',
      minutes: 4,
      body: [
        'Most offers are just good manners. A quick, cheerful "I\'m good, thanks" ends nearly all of them.',
        'Get a drink in your hand early, because people rarely offer one to somebody who already has one. If someone pushes, try "I\'m driving" or "I\'ve got an early start", and then change the subject.',
        'With close friends, the truth usually works best. Ask them to help you instead of testing you.',
      ],
      task: 'Say your line out loud three times, so it comes out easily when you need it.',
    },
    22: {
      title: 'Parties, holidays and work dinners',
      minutes: 4,
      body: [
        'Big occasions are where good plans get tested. Decide before you go: none, or exactly how many.',
        'Eat first, arrange your own way home, and choose a time to leave. Knowing you can go at ten makes it much easier to enjoy nine.',
        'If cravings stay strong, ask a doctor about medicine. Some prescription medicines help people drink less or stay stopped, and a doctor can tell you if one is right for you.',
      ],
      task: 'Look at your calendar, find the next occasion, and write your plan for it in two lines.',
    },
    28: {
      title: 'Nearly a month',
      minutes: 3,
      body: [
        'In one study, regular drinkers who stopped for a month had lower blood pressure by the end, and blood tests showed their livers were doing better. People who kept drinking saw no change.',
        'Low mood that came from drinking often lifts within about a month. If yours hasn\'t, please tell a doctor, because it may be something else that deserves care.',
        "Now you have a choice to make with a clear head: keep going, or set a limit you'll stick to. If you drank very heavily, stopping fully is often the safer choice, and a doctor can help you decide.",
      ],
      task: 'Decide what the next 30 days look like, and write it in your Journal.',
    },
  },

  nicotine: {
    2: {
      title: 'The first three days',
      minutes: 4,
      body: [
        "Cravings can start within an hour or two of your last nicotine. They're usually at their worst in the first three days, and they ease over the first month.",
        'Each craving is short. Most are gone within 15 minutes, whether you give in or not.',
        'You may also be irritable, foggy or hungry. None of it means something is wrong. It means the nicotine is leaving.',
      ],
      task: 'Get through the next craving by doing something for 15 minutes: a walk, a shower, a phone call.',
    },
    4: {
      title: 'Coffee, cars and breaks',
      minutes: 3,
      body: [
        'Nicotine ties itself to small routines. Coffee, driving, finishing a meal and stepping outside at work can all set off a craving by themselves.',
        "You don't have to give up the routine. Changing one piece is often enough: tea for a week, gum in the car, a different door at work.",
        'After a few weeks of coffee without nicotine, coffee goes back to being coffee.',
      ],
      task: 'Pick your strongest pair, like coffee and a vape, and change one thing about it tomorrow.',
    },
    7: {
      title: 'The riskiest week is over',
      minutes: 3,
      body: [
        'The first week is when most people slip, and you are at the end of it. Cravings should start to come less often from here.',
        "Irritability can hang around for two to four weeks. If people say you're grumpy, they may be right, and it will pass.",
        'If you smoked, food may already taste and smell stronger. That often starts in the first few days.',
      ],
      task: 'Thank the person who has put up with you most this week.',
    },
    10: {
      title: 'Empty your pockets',
      minutes: 3,
      body: [
        "The spare one is the one that gets you. It's in a jacket, a glove box or the bottom of a bag, and it turns up on the worst day.",
        'Look for chargers, pods, lighters and empty tins too. They\'re small reminders, and a reminder is sometimes all a craving needs.',
        "If you're stepping down, keep only today's amount with you and leave the rest at home.",
      ],
      task: 'Check every coat, bag and car door today, and throw out what you find.',
    },
    11: {
      title: 'Would some help make sense?',
      minutes: 4,
      body: [
        'Patches, gum and lozenges give you a little nicotine without the smoke. Using a patch together with something fast, like gum, works better than either one alone for people who smoke.',
        "There are prescription options too. In the US, none of them is approved for vaping yet, though early research looks hopeful. A doctor or pharmacist can tell you what fits.",
        'Using help is a smart move. Medicine and support together give people the best chance.',
      ],
      task: 'Ask a pharmacist one question about quitting. It\'s usually free, and you don\'t need an appointment.',
    },
    14: {
      title: 'Two weeks',
      minutes: 3,
      body: [
        'The low mood some people get is usually fading by now, and so are the sleep problems. Trouble focusing can take a few weeks more.',
        'If you smoked, your circulation starts to improve somewhere between two and twelve weeks. Stairs are a good place to notice it.',
        "You've probably said no more times than you could count. That's how the habit gets weaker.",
      ],
      task: 'Walk up some stairs and notice your breathing. Try the same stairs again in a month.',
    },
    16: {
      title: 'Busy hands, busy mouth',
      minutes: 3,
      body: [
        "Part of this habit has nothing to do with nicotine. Your hand knows the way to your mouth, and it's done that trip thousands of times.",
        'Give it something else: a straw, sunflower seeds, carrots, a pen to turn over. It may feel silly, and it works for a lot of people.',
        "You may be hungrier for a while. Most people gain less than 10 pounds, and snacks you've planned are easier on you than snacks you grab.",
      ],
      task: 'Keep two things within reach today: one for your hands and one for your mouth.',
    },
    19: {
      title: '"Want one?"',
      minutes: 3,
      body: [
        'Somebody will offer, usually when your guard is down. A short answer works best: "No thanks, I quit."',
        "Saying \"I quit\" can feel odd when it's new. It's also true, and hearing yourself say it helps it stick.",
        "Smoke breaks are often about the break. You can still go outside with everyone and bring a coffee. If that's too hard right now, take your break five minutes later.",
      ],
      task: 'Say "No thanks, I quit" out loud once, even if nobody is there.',
    },
    22: {
      title: 'The "just one" trap',
      minutes: 4,
      body: [
        "One can't hurt, says the thought, and it usually arrives with a drink, a bad day or an old friend.",
        "For many people, one wakes the whole habit up again. That's why it helps to decide on your answer now, while it's quiet.",
        'And if it happens anyway, one is still only one. Throw the rest away and carry on today. Waiting until Monday is what turns a slip into a month.',
      ],
      task: 'Write an if-then plan: "If someone hands me one when I\'m drinking, then I..."',
    },
    28: {
      title: 'Day 28 is a big one',
      minutes: 3,
      body: [
        "Health services in the UK use 28 days as a turning point. People who get here without smoking are five times more likely to quit for good.",
        "Most withdrawal is far behind you. A craving may still pop up months from now, and it'll be short.",
        'People who stop smoking often feel less anxious and low within about six weeks. So there may be more good days just ahead.',
      ],
      task: "Celebrate today with something you'd never have bought before, using the money you saved.",
    },
  },

  porn: {
    2: {
      title: 'What to expect',
      minutes: 4,
      body: [
        "You may have read that quitting brings harsh withdrawal or resets your brain. The research doesn't back that up. In one study, people who stopped for a week had no clear withdrawal at all.",
        "What you'll mostly meet is urges, plus some empty time. Both are easier to plan for than a mystery illness.",
        "You're changing a habit. That takes practice, and practice includes some bad days.",
      ],
      task: "Write down when you usually watch: the time, the place and what you're feeling just before.",
    },
    4: {
      title: 'The moments before',
      minutes: 3,
      body: [
        'Most people can name the setup: alone, in bed, phone in hand, tired or stressed. The urge often starts there, well before any site is open.',
        "So the best time to act is early. Getting up to brush your teeth is easy at the start and very hard ten minutes later.",
        'Notice the small steps as well, like scrolling "just to relax" or opening a private tab. They\'re your early warning.',
      ],
      task: "Name your first small step, and decide what you'll do the next time you catch it.",
    },
    7: {
      title: 'One week, and shame',
      minutes: 3,
      body: [
        "Shame is common with this habit. It says that something is wrong with you, and it makes people hide, which is exactly where the habit does best.",
        'Research points the same way: people who feel most ashamed often feel worse, even when they watch less than others.',
        "You can want to change and still be kind to yourself. In fact, that's the combination that tends to last.",
      ],
      task: "Write one sentence you'd say to a friend with the same struggle. Then read it as if it were for you.",
    },
    10: {
      title: 'Make it harder to reach',
      minutes: 3,
      body: [
        "You don't need a perfect block. You need enough of a delay for the urge to start dropping.",
        'Turn on the adult filter in the Block tab if you haven\'t yet. Some people also delete certain apps, log out of accounts or keep the laptop in the living room.',
        'Filters miss things, so treat them as a speed bump that gives you a moment to choose.',
      ],
      task: 'Turn on the filter, or add one more speed bump if it\'s on already.',
    },
    11: {
      title: 'The phone and the bed',
      minutes: 3,
      body: [
        'If your urges come at night, this may be the most useful change in the whole program: charge your phone outside the bedroom.',
        "It's easy to say you need it as an alarm. A cheap alarm clock solves that for a few dollars.",
        "The first nights feel strange and a bit boring. Boring is what you're after, because boring puts you to sleep.",
      ],
      task: 'Tonight, plug your phone in somewhere you\'d have to get up to reach.',
    },
    14: {
      title: 'Two weeks',
      minutes: 3,
      body: [
        'Some people feel clearer and proud by now. Others feel flat or just the same. Both are normal, and neither one predicts how the next two weeks go.',
        "Look at your urges on the Progress tab. If they still come but you ride out more of them, it's working.",
        "You don't have to feel great to be doing well.",
      ],
      task: 'Open Insights and find the hour when your urges come most.',
    },
    16: {
      title: 'What were you looking for?',
      minutes: 4,
      body: [
        "Porn is a fast answer to a lot of feelings: bored, lonely, stressed, wide awake at 1 AM. Sometimes it has little to do with sex.",
        "Next time an urge comes, ask what you were feeling a minute earlier. The answer usually points to something that would help more.",
        "Lonely wants a message to a friend. Stressed wants movement or a shower. Tired wants sleep.",
      ],
      task: 'Ask that question once today, and log the answer when you beat an urge.',
    },
    19: {
      title: 'Talking about it',
      minutes: 4,
      body: [
        'Keeping this secret takes energy, and telling one safe person can lift a surprising amount of weight.',
        "You choose how much to say. \"I'm trying to quit something and I might text you when it's hard\" is plenty.",
        'If you have a partner, pick a calm moment and say what you want to change before the details. If it feels too big, a therapist can help you prepare.',
      ],
      task: "Think of one person you'd trust with this. You don't have to tell them today.",
    },
    22: {
      title: 'Hotel rooms and empty weekends',
      minutes: 4,
      body: [
        "A trip, a free evening, a partner away for the weekend: time alone without structure is where many people slip.",
        "Plan the evening before it starts. Somewhere to be, someone to call and a time for lights out cover most of it.",
        'If a picture in your feed sets you off, close the app right then. You didn\'t go looking for it, and closing it is a win worth logging.',
      ],
      task: 'Find your next evening alone, and put two things in it now.',
    },
    28: {
      title: 'What a month taught you',
      minutes: 3,
      body: [
        "You know much more about yourself than you did on day 1: your hours, your feelings and what gets you through.",
        "Therapies that work for this habit teach one main skill. You learn to notice an urge, let it be there, and still do what matters to you.",
        "You've been practicing that for four weeks. If it still feels out of control, a therapist can take it further, and asking is a strong thing to do.",
      ],
      task: "Write down what matters to you more than this habit, and one thing you'll do for it this week.",
    },
  },

  scrolling: {
    2: {
      title: 'Why it pulls so hard',
      minutes: 3,
      body: [
        "A feed never ends, so there's never a good moment to stop. You keep going because the next one might be great, and now and then it is.",
        "Those apps were built by smart people whose job is to keep you there. Losing an hour to them says nothing bad about you.",
        "So let's give you the stopping point they left out.",
      ],
      task: 'Look at your real number in Settings under Screen Time. Just look, and write it down.',
    },
    4: {
      title: 'The reach',
      minutes: 3,
      body: [
        "Your hand often gets to the phone before you've decided anything. It happens in lines, in elevators and in any pause longer than a few seconds.",
        "You can't stop a reach you don't notice, so noticing comes first. Try asking \"What did I come here for?\" when the screen lights up.",
        'Half the time the answer is nothing at all, and you can put it back down.',
      ],
      task: 'Count your empty reaches until lunch. A rough number is fine.',
    },
    7: {
      title: 'One week of more time',
      minutes: 3,
      body: [
        "Saving even 30 minutes a day gives you three and a half hours a week. That's a film and a long walk.",
        'Empty time can feel restless at first, and restless is what sends people back to the feed. It helps to have something waiting.',
        "Keep a book, a puzzle or your shoes where the phone used to be.",
      ],
      task: "Choose where this week's extra time goes, and put it in your calendar.",
    },
    10: {
      title: 'Make your phone dull',
      minutes: 3,
      body: [
        'Small changes add a second or two, and that second is often enough to change your mind.',
        'Take the worst apps off your home screen, turn off every alert that isn\'t from a real person, and log out so you have to type a password.',
        "You could also try the grayscale setting. Feeds are much less tempting without the color.",
      ],
      task: 'Turn off alerts for three apps right now.',
    },
    11: {
      title: 'The last hour of the day',
      minutes: 3,
      body: [
        '"Five more minutes" in bed is where a lot of sleep goes. The next day you\'re tired, and tired people scroll more.',
        'Set block hours in the Block tab so the apps close before you do. Then it\'s decided, and you don\'t have to argue with yourself at midnight.',
        "Charging the phone in another room works even better if you can manage it.",
      ],
      task: 'Set block hours for tonight, starting 30 minutes before bed.',
    },
    14: {
      title: 'Two weeks',
      minutes: 3,
      body: [
        'Check Screen Time again and compare it with the number you wrote down on day 2.',
        "If it went down, that's real time you got back. If it barely moved, look at which app is holding on. It's usually just one.",
        "You don't have to fix everything. Fixing the worst app gets you most of the way.",
      ],
      task: 'Give your worst app a daily limit, or make the one it has 10 minutes shorter.',
    },
    16: {
      title: 'Let yourself be bored',
      minutes: 3,
      body: [
        "We've filled nearly every gap with a screen, so a plain minute can feel uncomfortable. That feeling fades quickly with practice.",
        'Boredom is when your mind wanders, sorts things out and has ideas. Many people get their best ones in the shower for that reason.',
        "Start tiny. One line at the store without your phone is enough.",
      ],
      task: 'Wait for something today, a bus, a coffee or an elevator, and keep your phone in your pocket.',
    },
    19: {
      title: 'Phones around people',
      minutes: 3,
      body: [
        'A phone on the table takes a little attention from everyone there, even when nobody touches it.',
        "Try putting yours away first. Others often follow, and you don't have to say a word about it.",
        "If you worry about missing something, tell the people who matter that they can call. A call gets through, and a feed can wait.",
      ],
      task: 'Eat one meal today with your phone in another room.',
    },
    22: {
      title: 'News, drama and bad days',
      minutes: 4,
      body: [
        "On stressful days it's easy to scroll for answers. Usually you come away with more worry and no answer.",
        'Try giving news a place: one source, once a day, at a time well before bed. Anything truly big will reach you anyway.',
        "When you catch yourself scrolling because you feel bad, a short walk or a message to a friend does more in the same ten minutes.",
      ],
      task: 'Pick your one news time and source for the coming week.',
    },
    28: {
      title: 'Keep what you like',
      minutes: 3,
      body: [
        "You don't have to hate these apps. Some of it is fun, useful or how you keep up with people you love.",
        'After four weeks you can probably tell which part is which. Keep the part you choose, and leave the part that happens to you.',
        'Write your own rules while it\'s clear: which apps, which hours, and where the phone sleeps.',
      ],
      task: 'Write your three phone rules and set them up in the Block tab.',
    },
  },
};

/** The 30 days for a habit. Shared lessons keep the same id everywhere, so reading one counts for every habit. */
export const programFor = (habit: HabitId | undefined): Lesson[] =>
  LESSONS.map((lesson) => {
    const special = habit && TRACKS[habit]?.[lesson.day];
    return special ? { ...special, day: lesson.day, id: `${habit}-${lesson.day}` } : lesson;
  });

/** Finds a lesson by its id, in any habit's program. */
export const findLesson = (id: string): Lesson | undefined => {
  const [habit] = id.split('-') as [HabitId];
  return programFor(TRACKS[habit] ? habit : undefined).find((lesson) => lesson.id === id);
};

/** The first one they haven't read, or the last one when they've read them all. */
export const nextLesson = (program: Lesson[], done: string[]): Lesson | undefined => program.find((lesson) => !done.includes(lesson.id)) ?? program.at(-1);
