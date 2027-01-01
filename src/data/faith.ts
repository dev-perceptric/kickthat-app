import verses from './verses.json';

type Ref = keyof typeof verses;
export type Devotion = { ref: Ref; title: string; thought: string; prayer: string };

/** Optional, and off until someone turns it on. Bible text comes from `verses.json`; see scripts/make-verses.py. */
export const DEVOTIONS: Devotion[] = [
  { ref: 'LAM 3:22-23', title: 'New every morning', thought: "You don't have to earn a fresh start. It was here before you woke up, and it'll be here again tomorrow.", prayer: 'Lord, thank you for this morning. Help me live in it, one hour at a time.' },
  { ref: 'ISA 43:18-19', title: 'Something new', thought: 'Old patterns can feel like the only road there is. God is good at making a path where you see desert.', prayer: 'God, show me the new thing you are doing, even when it looks small.' },
  { ref: 'PSA 34:18', title: 'Close to you', thought: "If today hurts, that isn't a sign that God has moved away. This verse says he is nearest right then.", prayer: 'Lord, stay close to me today. I need to know you are here.' },
  { ref: 'MAT 26:41', title: 'Honest about weakness', thought: 'Jesus said this to friends who loved him and still fell asleep. He knows that wanting to change and being tired can live in the same person.', prayer: 'Jesus, I want this, and I get weak. Help me notice the hard moment early.' },
  { ref: 'MAT 11:28', title: 'Come and rest', thought: 'A lot of habits are really a search for rest. You can bring the tiredness itself to Jesus, without tidying it up first.', prayer: 'Jesus, I am worn out. Teach me how to rest in you.' },
  { ref: 'PSA 46:1', title: 'Help in trouble', thought: 'This help is for the middle of trouble, which includes 11 PM on a bad day. One short prayer in that minute counts.', prayer: 'God, be my safe place today, and remind me to run to you first.' },
  { ref: 'ISA 40:31', title: 'Strength comes back', thought: 'Some days you soar and some days you only walk. Walking is in the promise too.', prayer: 'Lord, give me enough strength for today, and let that be enough.' },
  { ref: '2CO 12:9', title: 'Enough grace', thought: 'Paul asked for his struggle to be taken away, and grace is what he was given. Needing help is where God often does his best work.', prayer: 'Lord, here is the part of me that feels weak. Meet me there.' },
  { ref: 'PSA 139:23-24', title: 'Nothing to hide', thought: 'God already knows the whole story and loves you. That makes it safe to look at it honestly.', prayer: 'Search me, God. Show me what is underneath this habit, and be gentle with me.' },
  { ref: 'PRO 4:23', title: 'Guard your heart', thought: 'Guarding can be very practical: a phone outside the bedroom, a different way home, an early night.', prayer: 'Father, help me protect what matters, and show me one wise step today.' },
  { ref: 'ROM 8:1', title: 'No condemnation', thought: 'Shame says you are the problem. God says you are his. You can tell the truth about a slip without calling yourself names.', prayer: 'Jesus, when shame gets loud, let me hear your voice over it.' },
  { ref: 'PHI 4:6-7', title: 'Trade the worry', thought: "Worry and urges often arrive together. Try turning the worry into one sentence of prayer, then one thing you're thankful for.", prayer: 'God, here is what worries me today. Please guard my heart and my mind with your peace.' },
  { ref: 'GAL 5:1', title: 'Made for freedom', thought: 'Freedom is the goal here, and it is a gift you get to protect. Standing firm can be as plain as leaving the room.', prayer: 'Lord, thank you that I was made to be free. Help me stand today.' },
  { ref: 'PSA 23:1-3', title: 'Quiet water', thought: 'A shepherd leads, and he also makes the sheep lie down. Going to bed on time can be a way of following.', prayer: 'Lord, lead me somewhere restful tonight, and restore my soul.' },
  { ref: 'JAM 5:16', title: 'Tell someone', thought: 'Healing in this verse happens between people. One trusted person who prays for you can change how heavy this feels.', prayer: 'God, show me who is safe to tell, and give me the courage to say it.' },
  { ref: 'ECC 4:9-10', title: 'Someone to lift you', thought: "Everyone falls at some point. What helps is having someone close enough to reach out a hand. If you're alone in this right now, it's a good day to change that.", prayer: 'Father, bring good people near me, and help me let them in.' },
  { ref: '2CO 5:17', title: 'A new person', thought: "You aren't your habit. In Christ, the truest thing about you is already new, and your days are catching up.", prayer: 'Jesus, help me live today as the new person you say I am.' },
  { ref: 'PSA 103:8', title: 'Slow to anger', thought: "You may expect God to be out of patience by now. He describes himself as patient, and he knows you better than you do.", prayer: 'Lord, thank you for being patient with me. Help me be patient with myself.' },
  { ref: 'ISA 41:10', title: 'Held up', thought: 'The promise here is a hand that holds on. Even when your grip slips, his is still there.', prayer: 'God, hold on to me today, most of all when I let go.' },
  { ref: 'MAT 6:34', title: 'Only today', thought: 'Quitting forever is too big to carry. Today is a size you can manage, and it is all you were asked for.', prayer: 'Father, give me what I need for today. I leave tomorrow with you.' },
  { ref: 'GAL 6:2', title: 'Carry it together', thought: 'Letting someone help you gives them a chance to love you well. You will get your turn to carry for them.', prayer: 'Lord, help me ask for help, and show me someone I can help too.' },
  { ref: 'PRO 24:16', title: 'Up again', thought: 'The good person in this verse falls seven times. What makes the difference is getting up again.', prayer: 'God, whatever happened yesterday, help me get up today.' },
  { ref: 'PSA 121:1-2', title: 'Look up', thought: 'An urge narrows your whole world to one thing. Lifting your eyes, even to the window, is a small way to remember how much bigger God is.', prayer: 'Maker of heaven and earth, be my help in the next hard minute.' },
  { ref: 'ROM 12:2', title: 'A renewed mind', thought: 'Renewal is ongoing. Each time you choose differently, the new path gets a little easier to find.', prayer: 'Lord, renew the way I think, a little more each day.' },
  { ref: 'PHI 4:8', title: 'Fill the space', thought: 'A mind that is told only what to avoid stays empty. Give it something lovely: music, a friend, the sky on the way home.', prayer: 'God, fill my mind with what is good today, and help me notice it.' },
  { ref: '1PE 5:7', title: 'Because he cares', thought: 'He asks for your worries because he cares about you, including the ones you think are too small or too ugly to say.', prayer: 'Lord, I hand you this worry. Thank you for caring about me.' },
  { ref: 'HEB 12:1', title: 'Travel light', thought: 'A runner drops what slows them down. What could you put down today that would make the next mile easier?', prayer: 'Jesus, show me one weight to lay down, and run beside me.' },
  { ref: 'PSA 37:23-24', title: 'A stumble is a stumble', thought: "Stumbling is expected here, and so is the hand that keeps you from lying there. Your other days still count.", prayer: 'Lord, when I trip, keep hold of my hand.' },
  { ref: 'GAL 6:9', title: "Don't give up", thought: 'Good seeds look like nothing for a long time. Much of what you did this month is growing where you cannot see it yet.', prayer: 'God, help me keep going when I cannot see results.' },
  { ref: 'PHI 1:6', title: 'He finishes things', thought: 'God started this good work in you and plans to complete it. You can look back at a whole month of it.', prayer: 'Father, thank you for how far we have come. Keep going with me.' },
];

/** For one hard moment rather than one day. */
export const MOMENTS = {
  urge: { ref: '1CO 10:13', title: 'There is a way out', thought: "You aren't the only one who has felt this. Look for the way out that is right in front of you: stand up, step outside, call someone.", prayer: 'God, I want to give in right now. Show me the way out, and walk through it with me.' },
  slip: { ref: 'PSA 103:13-14', title: 'He knows you', thought: 'God is not shocked by today. He looks at you like a kind parent looks at a child who fell, and he wants you back on your feet.', prayer: 'Father, I am sorry, and I am coming to you instead of hiding. Help me start again.' },
  night: { ref: 'PSA 4:8', title: 'Safe to sleep', thought: 'The day is finished, with everything that went well and everything that did not. You can leave it with God and close your eyes.', prayer: 'Lord, keep watch while I sleep. Be with me in the morning.' },
} satisfies Record<string, Devotion>;

export type Moment = keyof typeof MOMENTS;

/** The same one all day. It starts again after 30 days. */
export const devotionFor = (day: number): Devotion => DEVOTIONS[day % DEVOTIONS.length] as Devotion;

export const findMoment = (id: string | undefined): Devotion | undefined => (id && Object.hasOwn(MOMENTS, id) ? MOMENTS[id as Moment] : undefined);

/** Reference and text. Public domain in both languages. */
export const verseOf = (ref: Ref, language: 'en' | 'vi' = 'en'): { place: string; text: string } => {
  const [place = '', text = ''] = verses[ref][language];
  return { place, text };
};
