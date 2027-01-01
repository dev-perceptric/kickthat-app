# KickThat: full feature plan (v2, deep research)

Date: Dec 18, 2026. Updated Jan 1, 2027: the v1 code is written. What works and what's left is in the [README](../README.md).

KickThat is an iPhone app that helps people quit or cut back on porn, weed, alcohol, vaping/smoking/pouches and doomscrolling. Same warm, calm feel as SayHallelujah. Built on Expo SDK 58 with our own Swift blocker.

The five research files behind this plan (every claim has a source link there):
- `docs/research/porn.md`
- `docs/research/weed-nicotine.md`
- `docs/research/alcohol.md`
- `docs/research/blockers.md`
- `docs/research/growth.md`

Items marked **(my call)** are choices I made that you can change. Items marked **check** are numbers I could not confirm.

---

## Part 1. What we learned

### 1.1 The big news
- **QUITTR is dead.** A badly set up database leaked intimate answers from about 600,000 users, about 100,000 of them minors (404 Media, March 10, 2026). Researchers had warned them since July 2025. The app left the store on Oct 31, 2026, and the founders announced the shutdown on Nov 20. Sensor Tower estimated about 1M monthly users before that. Those people are looking for a new home right now.
- **Reframe also had a data breach** around May 1, 2026.
- **Lesson:** privacy is the headline of KickThat. "The quit app that can't leak you."

### 1.2 Market leaders by habit

| Habit | Leaders (US App Store, Dec 2026) | Price | What people love | What people hate |
|---|---|---|---|---|
| Porn | Unchaind 4.8★ (56K, faith-first), Brainbuddy 4.7★ (26K), Seed 4.7★ (6.5K), Relay 4.9★ (3.6K, small groups), Covenant Eyes Victory 4.3★ (60K) | Weekly $3.99–6.99, yearly $39.99–49.99, Relay $149/yr, Covenant Eyes $18–25/mo | Real people (small teams), a one-tap urge tool, a growing visual | Paywall in front of help, streak resets, VPN blockers that break phones, fake scarcity and rigged quizzes, tracking |
| Weed | Grounded 4.8★ (5.8K), Quit Weed 4.9★ (2.1K), Clear30 4.7★ (3.2K), Unfogged | $9.99/mo or $39.99/yr; Unfogged $4.99 once | Day-by-day withdrawal ("this is normal, it passes"), money saved | A slip locks or resets you, notifications that say "weed" on the lock screen |
| Nicotine | Smoke Free 4.8★ (57K), QuitNow 4.7★ (14K), Kwit ($127.99/yr), Flamy, EX Program (free, has RCTs) | $29.99–59.99/yr typical | Craving help, health timeline, daily missions | Basics behind paywall, assumes you already quit |
| Alcohol | I Am Sober 4.88★ (194K, free core), Reframe 4.73★ (46K, no free tier, $59.99–119.99/yr), Sunnyside (600K users claimed, cut-back + text messages) | I Am Sober Plus $29.99–39.99/yr | Streak and money saved, morning pledge + evening review, short daily lessons ("Duolingo for sober"), no judgment | Billing traps, long quiz before hard paywall, urge help paywalled, phone number required, scam bots in community, crash on Jan 1 |
| Scrolling | Opal ($10M ARR claimed, 4.72★ 93K), Brick 4.94★ (63K, physical key), ScreenZen (free, 4.86★ 57K), one sec | Opal Pro about $99/yr | Pause screens, focus sessions you can't cancel | Easy to get around, flaky timers |

Gaps nobody fills well:
1. **One app for several habits.** People often have two or three (porn + scrolling, weed + alcohol). Most leaders by habit focus on one. I Am Sober tracks many, without a blocker or a cut-back track.
2. **Vietnamese.** I Am Sober has only 153 ratings in Vietnam. No local quit app has Vietnamese units, beer culture (nhậu, bia hơi) or Tết plans.
3. **Honest billing and privacy.** The top complaints in every category.

### 1.3 What the research says works
| Finding | Source | What we do with it |
|---|---|---|
| CBT and ACT cut problem porn use with large effects (meta-analysis of 20 studies, 2025). One ACT trial cut viewing 93%. | López-Pinar 2025; Crosby & Twohig 2016 | Program built on CBT + ACT |
| Self-help programs lose most people: 89% dropped out of one porn program | Bőthe 2021 | Retention is the real product problem |
| Shame makes things worse, and "dopamine reset" claims are unsupported | Grubbs; Fernandez 2023 | No shame copy, no brain-reboot claims |
| one sec's pause before opening an app cut actual opens 57%. The option to back out was what worked. The effect fades over months. | PNAS 2023; CHI 2024 | Pause screen with two equal buttons, and a wait that grows |
| Text-message quit programs work (Cochrane). This is Quitting raised vaping quit rates (24% vs 19% young adults; 38% vs 28% teens) | Cochrane 2019; JAMA 2024 | Daily coaching messages, modeled on This is Quitting |
| Smoke Free's trial found no effect overall, only in people who actually used the app | 2024 trial | Daily use is what matters, again |
| Drink Less trial: small cut in drinking (backup analysis −2 units a week) | UCL RCT, 5,602 people | Offer a cut-back track, with a drink log |
| Sunnyside members drank 33% less a week (no control group) | 46,411 members | Cut-back works for many |
| About 47% of regular weed users get withdrawal; peaks on days 2–6, mostly gone by 2–3 weeks; sleep lasts longest | Bahji 2020; Budney 2003; Connor 2022 | Day-by-day weed companion |
| A nicotine craving lasts up to 15 minutes. The first week is the riskiest | NHS; Smokefree.gov | 15-minute urge timer, extra support week 1 |
| Self-set screen limits cut use 17% | Allcott 2022 | Daily limits in the blocker |

### 1.4 What makes money
- **Hard paywall at the end of onboarding:** median 10.7% of downloads pay, against 2.1% for freemium (RevenueCat 2026). Health & Fitness has the highest revenue per install. QUITTR claimed 25%.
- **86% of trials start on day 0**, so the end of onboarding is the key screen.
- **Typical Health & Fitness prices:** about $39.94/yr, $9.99/mo, $4.99/week. Annual plans bring 59–68% of revenue.
- **Trial length:** 3-day trials are most common, but 5–9 day trials convert better (37.4% vs 25.5%).
- **Growth came from paid creators on TikTok:**
  - QUITTR paid $1–3 per 1,000 views plus about $1k/month retainers.
  - Cal AI paid about 250 creators.
  - Opal grew with a persona account.

### 1.5 App Store rules that hit us
- **No "porn" in the App Store name, subtitle or screenshots.** Searches for "quit porn" return nothing, and one app was rejected in Feb 2026 for "Quit Porn" in its marketing. Use "nofap", "dopamine detox", "self control", "urges".
- **Age rating 18+ (my call).** Others use 16+ or 18+. State age laws apply (Texas, Utah, Louisiana).
- **Scores in the quiz are "self-assessment, not a diagnosis".**
- **No fake countdowns, fake "spots left", or fake prices.**
- **Full subscription terms on the paywall.**
- **Guideline 4.3(b):** the category is full of clone apps, and Apple can remove them since June 2026. Multi-habit plus the blocker plus Vietnamese makes us clearly different.
- **Never show or link to explicit content (1.1.4).**

---

## Part 2. Principles (every feature follows these)

1. **Help is never behind the paywall.** Urge button, counter, slip logging and safety screens are free forever.
2. **No shame.** A slip is information. Total days free and best streak always stay.
3. **Private by default.**
   - Data lives on the phone.
   - No account needed.
   - No tracking SDKs and no ad tracking.
   - The journal is encrypted.
   - Notifications never name the habit.
4. **Honest.**
   - Quiz scores come from the real answers.
   - Health claims cite a source and use "may" and "many people".
   - No fake scarcity.
   - The trial reminder goes out 1 day before the charge.
5. **Safe.**
   - Alcohol withdrawal check before any quit plan.
   - Warning signs for CHS (a severe vomiting illness from heavy weed use).
   - Crisis lines one tap away.
   - Never "detox at home" or "no doctor needed".
6. **Daily use is the product.** Every feature serves the morning pledge, the evening check-in, or the urge moment.

---

## Part 3. Features

### 3.1 Habits supported at launch
| Habit | Goals offered | Units tracked |
|---|---|---|
| Porn | Quit | Days free, urges beaten |
| Weed | Quit, 21–30 day tolerance break, cut back | Days free, money, sessions or grams |
| Alcohol | Quit, cut back | Days dry, drinks (standard units by country), money, calories |
| Vaping / smoking / pouches | Quit on a date, taper | Days free, puffs or cigarettes or pouches, mg, money |
| Doomscrolling | Cut back | Minutes, opens, pauses taken |
| Custom | Quit or cut back | Days free, money |

Several habits at once. One engine counts all of them. Free: 1 habit. Paid: unlimited.

### 3.2 Onboarding (about 25 screens, about 2.5 minutes)
Order and content:

1. **Welcome.** Photo, "Kick it. One day at a time.", Get started, I have an account.
2. **Pick habits.** Multi-select chips with icons. Drives everything after.
3. **Where did you hear about us?** TikTok, Instagram, YouTube, friend, App Store, Reddit, other. Needed to track creators.
4. **Name** (first name or nickname) **and age range.** Under 18 gets a softer flow and no community.
5. **Habit quiz, 6–10 questions per habit**, adapted from standard screening tests:
   - **Alcohol:** AUDIT-C, 3 questions, word for word, plus 5 withdrawal red-flag questions (morning shakes, drinking in the morning, past seizures or DTs, 8+ drinks every day, other risk factors).
   - **Weed:** how often, how much, form (smoke, vape, edibles), first use after waking, years, money per week, past tries, CHS question ("Do you get bouts of vomiting that hot showers ease?").
   - **Nicotine:** product, amount per day, time to first use after waking (Fagerström style), years, money, past tries, interest in patches or gum.
   - **Porn:** how often, trend (more or less than a year ago), time of day, triggers, past tries, how it affects you (focus, mood, relationships).
   - **Scrolling:** daily hours (they guess; we can show the real number after the blocker is set up), worst apps, worst times.
6. **Triggers** (shared): stress, boredom, loneliness, late night, after work, friends, alcohol, phone in bed.
7. **Loader:** "Building your plan…"
8. **Your results.** A score out of 100 per habit, worked out from the answers. Comparison to others who took it, once we have real data (my call: hide the comparison until we have 1,000+ answers). Small text: "Self-assessment, not a diagnosis."
9. **Safety screen**, only if needed:
   - **Alcohol red flag:** "Stopping alcohol suddenly can be dangerous if your body is used to it. Please talk to a doctor before you stop." Buttons: Find help near me / I've talked to a doctor / Cut down slowly for now. No cold-turkey plan is shown.
   - **CHS flag:** warning-sign card.
   - **Low mood answer:** crisis line card (988 US, local lines).
10. **What it costs you.** Money per year and hours per year, from their own answers.
11. **What you'll notice.** A checklist of symptoms they have now (sleep, focus, anxiety, energy, motivation), then "Here's what usually changes".
12. **2–3 education slides** per habit, with sources: the urge wave, what the first two weeks look like, why slips are normal.
13. **Projection chart:** "With a plan vs on your own", labeled "illustrative".
14. **Goal and date:** quit today, pick a date, taper, or tolerance break.
15. **Your why:** write one line or pick one ("Be there for my kids", "Clear head at work", "Save for a trip"). Optional photo.
16. **If-then plans:** for their top 2 triggers ("If I'm bored after work, then I'll go to the gym").
17. **Notifications warm-up:** "We'll check in at your hardest times." Then the iOS prompt.
18. **Blocker warm-up** (if porn or scrolling): explain the pause screen, then the Screen Time prompt.
19. **Pledge:** press and hold to sign "I, Name, commit to…", haptic as it fills.
20. **Your plan card:** name, habits, date, first 3 actions, day 0. This card shows again on the paywall.
21. **Paywall** (see Part 4).
22. **After paying:** a test block on Instagram so they see it work (Opal's move).
23. **Optional account:** "Save your progress" with Sign in with Apple (private relay email).

### 3.3 Today tab
From top to bottom:
1. **Photo header** that changes with time of day. Date, streak chip, week row (done days, today, slips shown softly).
2. **Main counter** for the habit you picked first: "12 days free", with smaller chips for other habits. Tap a chip to switch.
3. **Morning pledge card:** "Today I won't ___." Hold to pledge. Can also be done from a notification button or the widget.
4. **Today's step** in the program: a 3-minute lesson plus one small task.
5. **Habit card:**
   - **Weed:** "Day 4: this is the hardest stretch for most people. Strange dreams are normal." From the cited weed timeline.
   - **Nicotine:** "Day 3: withdrawal usually peaks today. A craving lasts up to 15 minutes."
   - **Alcohol:** quick drink log (if cutting back) or "Day 9 dry". Weekly plan progress.
   - **Porn:** filter status and urges beaten this week.
   - **Scrolling:** minutes today vs limit, pauses taken, times you backed out.
6. **Evening check-in card**, opens after 5 PM:
   - Mood (5 faces)
   - Cravings 0–10
   - Did you stay on track? (yes / slipped)
   - Trigger tag
   - One line note
7. **Kick it button:** closes the day, haptic, celebration.
8. **Coming up:** next milestone ("2 days to 2 weeks").

### 3.4 Urge button (SOS), free forever
A round button above the tab bar on every screen. Also on the Lock Screen widget and as a Control Center control. Flow:

1. **Pick your urge:** porn, weed, drink, nicotine, scroll (skipped if only one habit).
2. **Ride the wave:** a breathing circle (in 4, hold 4, out 6) with a timer. Default 90 seconds for porn and scroll, up to 15 minutes for nicotine (the NHS craving length) and 10 minutes for alcohol. Haptic on each breath. Can end early.
3. **Your why:** in big type, with your photo.
4. **Play the tape forward:** "If you do it, how will you feel in an hour? Tomorrow morning?" Two taps.
5. **Thought check:** pick the thought ("Just once", "I deserve it", "I'm bored", "Nobody will know"). Each has a short, kind reply.
6. **Do this now:** a list fitted to the habit and the time of day. Walk 5 minutes, cold water, 10 push-ups, leave the bedroom, drink water and eat, text a friend, put the phone in another room.
7. **Reach out:** text or call your support person, or your team (v2).
8. **Did it pass?**
   - **Yes:** logs a win and a small reward for the pet.
   - **Not yet:** another round.
   - **I slipped:** goes to the slip flow.
9. **After:** 3-tap log of trigger, place and strength. Feeds Insights.

### 3.5 Slips
- From the Urge flow, the counter, or the evening check-in.
- Three questions: when, what set it off, how you feel. No shame words anywhere.
- Then a short "what happened, what I'll change" plan, with one if-then plan saved.
- **What stays:** total days free, best streak, "days won this month" score, pet growth.
- **What resets:** current streak only.
- **Streak shields:** you earn one each week you check in 5+ days. A shield covers a missed check-in day, never a real slip. (my call)
- **Alcohol cut-back track:** going over the plan is logged as "over plan", without the word "slip".

### 3.6 Blocker (Block tab)
Built as our own Swift Expo module on Apple's Screen Time API. We are skipping `react-native-device-activity`: it has had no release since Feb 2026, it's untested on Expo 58, and its open-app button is broken.

**Scrolling**
- **Pick apps and sites:** Apple's picker (Instagram, TikTok, YouTube, Snapchat, X, Reddit, any app or category).
- **Modes per group:**
  - **Pause** (default): a shield shows first, with "Breathe to open" and "I'm done". On iOS 26.5+ the button opens KickThat straight away. On older versions it sends a notification to tap. KickThat shows the breathing screen, then an intention line ("What do you want from Instagram?"), then two equal buttons: "Not now" and "Open for 5 min".
    - **Growing wait:** each pass that day makes the breathing longer (15 → 30 → 60 → 90 seconds), and it resets at midnight. This fights the fade seen in the CHI 2024 study.
    - **Re-lock:** after 5 minutes the shield comes back. Apple's timers are flaky on iOS 26, so we use three triggers plus a check every time any part of the app runs.
  - **Hard block:** no pass button.
- **Daily limit:** after X minutes, hard block until midnight.
- **Block hours:** for example, 10 PM to 7 AM.
- **Focus session:** block now for 30, 60 or 120 minutes, with no early cancel. The app also can't be deleted during it (`denyAppRemoval`).
- **Block screen text:** fitted to the habit ("Reels again? 3 breaths first."), with days free and wins today.
- **Reels only:** iPhone can't block just the Reels tab. v1 blocks the whole app with honest wording. A later "Clean Instagram" viewer with Reels hidden is possible, but App Store and Meta terms make it risky. (my call: skip unless users demand it)

**Porn**
- **One switch:** Apple's built-in adult-site filter for Safari and other browsers, plus up to 50 extra sites. Turning it on also turns off Safari private browsing.
- **Add risky apps** (Reddit, X, Telegram) to a "porn recovery" block group.
- **Lock the filter:**
  - **30-day lock:** turning it off takes a 24-hour wait.
  - **Ally code:** your support person holds the unlock code.
- **Honest copy:** "You can always remove Screen Time access in Settings. If you do, we'll let your ally know (if you set one)."
- **Later "Fortress" tier:** encrypted DNS with a large blocklist, covering every app. Costs about $20–200/month to run (check).

**Stats:** minutes and opens for blocked apps, pauses taken, times you backed out. The data stays on the phone, using Apple's report extension.

**Build pieces (Swift, no React Native inside the extensions):**
1. **ShieldConfiguration extension:** the look and text of the block screen.
2. **ShieldAction extension:** the buttons.
3. **DeviceActivityMonitor extension:** re-locks and runs schedules. Its memory limit is 6 MB, so it must be plain Swift.
4. **DeviceActivityReport extension:** the stats.
5. **Shared App Group storage:** the "wanted state", which every piece re-checks.

### 3.7 Progress tab
- **Counters per habit:** days free, best streak, total days, days won this month, money saved, hours back, urges beaten.
- **Companion (the pet):** a small creature (our own design) that grows with pledges, check-ins and wins.
  - It goes on short "quests" that finish in a few hours, which brings people back. Finch reached 54% next-day and 37% week-later return this way.
  - A slip makes it sleepy, never sick or dead.
  - It lives in the Home and Lock Screen widgets.
- **Milestones:** 1, 3, 7, 14, 30, 60, 90, 180, 365 days, then every year.
  - Each milestone has a celebration and a share card with no habit name unless you choose. The cards are built for TikTok.
- **Recovery timeline per habit**, with a source on each step:
  - **Weed:** day 1–3 restless and poor sleep, days 2–6 peak, strange dreams as REM comes back, appetite back by about day 5, mood may dip in week 2, most people near normal by 2–3 weeks, brain receptors back to normal by about 4 weeks in small studies.
  - **Nicotine:** pulse at 20 min, nicotine gone at 24 h, withdrawal peak at 72 h, 5× more likely to stay quit at 28 days, heart attack risk halved at 1 year, and so on. Cigarette carbon monoxide steps are hidden for people who vape.
  - **Alcohol:** withdrawal warning window (6–72 h), fatty liver repair from 2–3 weeks, blood pressure −6.6% and insulin resistance −26% at 1 month (BMJ Open study of 94 people), sleep may be worse at first, mouth cancer risk falls over years.
  - **Porn:** no made-up brain claims. Shows your own focus and mood check-ins over time.
  - **Scrolling:** weekly minutes and opens trend.
- **Insights:**
  - Urge times on a 24-hour chart ("your risky hours"), which can set block hours in one tap.
  - Top triggers, mood vs cravings, and what helped most in the Urge flow.
  - Weed: a sleep and dream chart.
  - Alcohol: drinks per week vs plan.
- **Calendar:** green days, slips, shield days.

### 3.8 The program (Learn)
- **Core:** 30 days at launch, 90 days by v1.1. 3–5 minutes a day, each ending with one small task.
- **Method by stage:**
  - **Days 1–7, motivational interviewing:** your reasons, the cost, the urge wave, your triggers.
  - **Days 8–30, CBT:** thought traps, if-then plans, stimulus control (move the charger, clear the stash, delete the app), sleep, stress, refusal lines.
  - **Days 31–60, ACT:** urge surfing, noticing thoughts without obeying them, acting on your values.
  - **Days 61–90, relapse prevention:** risky situations, slips as data, building a life you don't want to escape.
- **Habit tracks add lessons:**
  - **Weed:** sleep and dreams, friends who smoke, T-break rules if you go back.
  - **Alcohol:** parties, work dinners, drink refusal, naltrexone facts ("ask your doctor").
  - **Nicotine:** combining patches with gum or lozenges (about 25% better quit rates), no FDA-approved medicine for vaping yet, the taper plan.
  - **Porn:** late-night phone, loneliness, shame vs guilt.
  - **Scrolling:** attention, boredom, phone-free mornings.
- **Daily coaching messages** (modeled on This is Quitting):
  - 1–2 short notes a day at your risky hours, in the first 8 weeks.
  - Words you can tap anytime: STRESS, BORED, CRAVE, SLIP.
  - Lock screen wording never names the habit.

### 3.9 Journal
- Free writing plus a daily prompt.
- Weed dream journal: tags (vivid, weird, scary), sleep quality, and a chart of dreams calming down.
- Encrypted on the phone and locked with Face ID.

### 3.10 Alcohol extras
- **Drink log:**
  - One-tap presets by country: US 14 g, UK 8 g, WHO and Vietnam 10 g. Grams = ml × ABV × 0.789.
  - Vietnamese presets: lon bia 330 ml, chai 450 ml, cốc bia hơi, chén rượu (check sizes).
  - Favorites, back-dating, edit and delete.
- **Weekly plan:** pick dry days and a max per drinking day. The app never suggests more than last week.
- **Seasonal challenges:** Dry January, Sober October, Tết dry or low challenge.

### 3.11 Nicotine extras
- **Taper plan:** puff budget per day, cigarettes per day, or pouch mg step-down.
- **Patch, gum and lozenge tracker** with combination guidance (education only).

### 3.12 People (v2)
- **Support person:** invite one person by link. They see only what you share (days free, "need support" pings). They can hold the filter unlock code. Weekly summary only with your consent. No screenshots, ever.
- **Teams:** 5–8 anonymous people matched by habit and stage. Daily check-in board, red-flag alert to the team, optional weekly voice room. Hard moderation. Under 18 kept separate or excluded. Relay's 4.9★ comes from this.
- **No public forum.** Moderating one is costly, and scam bots plus minors' safety sank Sober Grid and Loosid.

### 3.13 AI coach (v1.1)
- Knows your plan, triggers and why.
- Uses: urge-time chat, evening reflection, if-then planning.
- **Guardrails:**
  - A crisis classifier sends self-harm, withdrawal danger or CHS signs to the safety cards.
  - No medical advice.
  - No message cap during an SOS.
- Free tier gets a few messages a day; paid is unlimited.

### 3.14 Faith mode (v2, optional) (my call)
- A switch in Settings. When on, it adds verses, prayers and a faith track to the program.
- Unchaind (faith-first, 56K ratings) shows the demand, and it fits with SayHallelujah.
- Off by default.

### 3.15 Me tab
- Habits: add, pause, remove, edit why, costs and units.
- Reminders: pledge, check-in, lesson, coaching notes, milestones. Quiet hours.
- **Privacy:**
  - Face ID lock.
  - Hide habit names in notifications (on by default).
  - Alternate app icons with no "quit" look.
  - Export data, and delete everything.
- Account: optional Sign in with Apple, encrypted backup on/off, restore purchases, manage subscription, cancel link.
- Help: crisis lines by country (988 US, 115 Vietnam medical, check), alcohol safety card, CHS card, "not medical advice", contact, security.txt for bug reports.
- Language: English, Vietnamese (v1.1).

### 3.16 Widgets and system
- **Home Screen widget:** pet, days free, pledge button.
- **Lock Screen widget:** days free, Urge button.
- **Control Center button:** Urge.
- **Live Activity:** during an urge session or focus session (treat as a test).
- **Apple Health (v2):** read sleep and resting heart rate to show before and after. Write alcoholic drinks if the user agrees.

---

## Part 4. Money

**Model: hard paywall after onboarding, with a free safety layer.**

**Free forever:**
- Counter for 1 habit
- Urge button
- Slip logging
- Safety cards
- Basic recovery timeline
- One pause rule in the blocker

**KickThat Plus:**
- All habits
- The program and coaching notes
- The full blocker: schedules, limits, focus sessions, filter lock
- Insights, journal, pet quests, AI coach (widgets are free)

**Prices (test with RevenueCat or Superwall from day 1):**
| Plan | Price | Notes |
|---|---|---|
| Yearly | $49.99 with a 7-day trial (shown as about $0.96 a week) | Pre-selected. 7 days, because 5–9 day trials convert better |
| Monthly | $12.99, no trial | |
| Lifetime | $99.99 | Upsell after purchase, only after restore is proven solid |
| Exit offer | 40–50% off yearly, once | No fake timer |
| Vietnam | Use Apple's local price tiers (check) | |

**Paywall screen:**
1. "Name, your plan to quit weed by Mar 18."
2. 3 outcome bullets.
3. A trial timeline (today → reminder before charge → charge).
4. Plans, full terms, Restore, Terms, Privacy.

**Billing promises (a selling point):**
- A reminder before the trial ends.
- A cancel link inside the app.
- Billing stops when service stops.

**Pricing math** (check against real data by week 4):
- At 10% of downloads paying about $40 net each year, each 1,000 installs earn about $4,000.
- That is about $4 per install. Apple Search Ads cost about $3.77 per install.

---

## Part 5. Privacy and security
- **On the phone:** all answers, logs and journal, in expo-sqlite. The journal is encrypted.
- **Backup:** off by default. When on, it is encrypted on the phone before upload (Supabase), so we can't read it.
- **Supabase rules:**
  - Row-level security on every table.
  - No table the app can write to without a policy.
  - An outside security review before launch ($2–5K, check).
  - A public security.txt and a small bug bounty.
- **Tracking:** no tracking SDKs and no ad tracking prompt. Aim for "Data Not Collected" labels where possible.
- **Analytics:** screen counts only. Never the habit type, answers or text.
- **Usage data from Screen Time never leaves the phone.**

---

## Part 6. Build pieces
| Piece | Tool |
|---|---|
| App | Expo SDK 58, Expo Router, React Compiler, Reanimated (same as SayHallelujah) |
| Local data | expo-sqlite (same store pattern as SayHallelujah's `src/store/app.ts`) |
| Blocker | Our own Swift Expo module plus 4 Swift extensions, added with an `@bacons/apple-targets` config plugin; App Group `group.app.kickthat` |
| Purchases and paywall tests | RevenueCat (or Superwall) |
| Account and backup | Supabase with Sign in with Apple |
| Notifications | expo-notifications (local) |
| Widgets, Control, Live Activity | Swift widget target via config plugin |
| AI coach (v1.1) | Claude Haiku 5.5 or similar small model through our own Supabase edge function |

**Do this week:**
1. **Apple Family Controls distribution request** for the app and each extension (4–5 bundle IDs), at developer.apple.com/contact/request/family-controls-distribution. Waits run from 24 hours to over a month in 2026. Until then, the blocker only runs in Xcode builds.
2. **Reserve the name** "KickThat" in App Store Connect.

---

## Part 7. Release order

**v1 (launch, about 8–10 weeks of build) (my call on scope)**
- Onboarding with per-habit quiz, safety gate, pledge and paywall
- Habits: porn, weed, alcohol, nicotine, scrolling, custom
- Today: counter, pledge, today's step, habit card, check-in, Kick it
- Urge button and slips (free)
- Blocker: pause with growing wait, hard block, block hours, porn filter
- Progress: counters, milestones, recovery timelines, calendar, pet (basic)
- 30-day program, coaching notes
- Me: privacy controls, reminders, crisis lines, restore and cancel
- Widgets: Home (pet + days), Lock (days + Urge)
- Cut-back goals: daily limit, days off, a log, and a weekly summary (moved up from v1.1)
- Filter lock with a 24-hour wait (moved up from v1.1)

**v1.1 (4–6 weeks after)**
- 90-day program
- AI coach
- Insights charts and "set block hours from my risky times"
- Journal and dream journal
- Nicotine taper
- Daily limits and focus sessions with no early cancel
- Ally code for the filter lock
- Share cards
- Vietnamese language
- Tết challenge

**v2**
- Support person and teams
- Faith mode
- Apple Health
- Encrypted backup
- Fortress DNS filter
- Android:
  - Blocking whole apps with UsageStats.
  - Reels-only blocking with Accessibility, which needs Google Play disclosure and a demo video.
  - A VPN-based porn filter.
- Web quiz funnel (check Apple link-out rules first)

---

## Part 8. Launch plan (12 weeks)
- **Weeks 0–2:**
  - Founder story posts.
  - Waitlist web quiz.
  - 3 faceless slideshow TikTok accounts (nofap/self-improvement, quit weed, sober-curious), posting 2–3 times a day.
  - Lock App Store text:
    - **Title:** "KickThat: Quit Bad Habits"
    - **Subtitle:** "Urges, weed, drinking, scrolling"
    - **Keywords:** nofap, dopamine detox, self control, quit weed, sober, stop drinking, quit vaping, screen time, urge, streak
- **Weeks 2–4 (launch):**
  - "The private alternative to QUITTR" message.
  - Post openly as the founder in quit communities.
  - Ask for a review right after the first urge beaten.
- **Weeks 3–8 (creators):**
  - 20–40 micro-creators with 50K–500K followers, in fitness, self-improvement, faith, sober-curious and stoner-to-sober niches.
  - Pay $2–3 per 1,000 views plus a bonus, with rights to reuse videos as ads.
  - Track each creator with promo codes and the "where did you hear" answer.
  - Porn-recovery videos stay non-sexual.
- **Weeks 6–12 (paid):**
  - Rerun the best creator videos as TikTok Spark Ads and Meta ads.
  - Apple Search Ads on brand and safe terms (about $1.60 per tap).
- **Always:**
  - Paywall A/B tests, 4–5 a month.
  - Watch day-1, day-7 and day-30 return.
  - Targets:
    - At least 45% back on day 1, 25% on day 7, 12% on day 30. The category is about 20–27%, 7–10% and 3–5%.
    - Trial-to-paid at least 37.7%, the Health & Fitness median.
    - Refunds under 3%.
- **Vietnam:** Vietnamese App Store listing, Tết campaign, Vietnamese creators (v1.1).

---

## Part 9. Running cost (monthly)
| Item | Beta (about 1,000 users) | Growth (about 20,000 users) |
|---|---|---|
| Apple Developer | $99/year | $99/year |
| Supabase | Free | $25 (check) |
| RevenueCat | Free under $2.5K monthly revenue | 1% of revenue above that (check) |
| Expo EAS | Free tier | $19–99 (check) |
| AI coach (small model) | $50–300 (check) | $500–3,000 (check) |
| Blocker and Apple adult filter | $0 (on the phone) | $0 |
| Fortress DNS filter (v2) | $20–200 (check) | $100–2,000 (check) |
| Creators | $5–15K (check) | Scale only if return on ad spend > 1.5× by day 30 |
| Apple Search Ads | $1–3K | Scale with results |
| Security review | $2–5K once (check) | Yearly re-check |
| Photos (fal) | About $1 once | Same |

---

## Part 10. Risks
1. **Apple approval for Screen Time:** 4–5 approvals with unknown waits. File now.
2. **Flaky Screen Time timers on iOS 26:** passes may over-run or re-lock late. Use triple triggers, a check on every touchpoint, and in-app diagnostics.
3. **People can turn off the blocker in Settings.** Be honest. Pair it with an ally alert and the streak. Never promise "unbreakable".
4. **Pause screens lose power over time:** growing waits, changing text, and the program behind it.
5. **App Review:** no "porn" in the App Store listing, no medical claims, honest paywall, 18+. Clear differences from clone apps (rule 4.3(b)).
6. **Minors:** age question at the start, no community for under 18, and a teen-safe price or sponsor code later.
7. **A data leak would end the app.** Local-first storage, encryption, row-level security, an outside review, and fast response to bug reports.
8. **Medical safety:** alcohol withdrawal and CHS screens, crisis lines, and clinician review of safety text before launch (check cost).
9. **Retention is the real fight:** 89% dropout in self-help programs. Daily pledge, pet, coaching notes, teams.
10. **Paid creator costs** may not pay back. Cap spend and judge each creator on attributed revenue by day 30.
