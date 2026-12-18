# Alcohol quit / cut-back apps: deep research for KickThat

Research date: 2026-12-18. Prepared for KickThat (Expo / React Native, iPhone first).

How to read this:
- **[store]** = read live from Apple's iTunes Search/Lookup API or the App Store web page on 2026-12-18 (US store unless noted). These are facts as of today.
- **[claimed]** = the company's own number. **[estimate]** = third-party tracker (AppGoblin, Adapty, AppBrain). **[unverified]** = one source only, or a source I could not open.
- App Store reviews quoted below come from Apple's public review RSS feed (most recent 50 to 150 reviews per app), pulled 2026-12-18. Raw dumps are in `/tmp/claude-0/s/958481133812/scratchpad/research/raw/rv/`.
- Reddit (r/stopdrinking, r/dryalcoholics) blocked automated access (HTTP 403) and web search returned no thread pages, so **Reddit sentiment is not directly sourced here**. The App Store review pull covers the same "love / hate" ground with verbatim quotes.

---

## 1. Market snapshot (App Store numbers, 2026-12-18)

| App | Maker | US rating (count) [store] | UK rating (count) [store] | Other size signals | Model |
|---|---|---|---|---|---|
| I Am Sober | I Am Sober LLC | 4.88 (193,723) | 4.82 (31,666) | Google Play 10M+ installs [store]; AppBrain ~12M installs [estimate] | Free core + Sober Plus sub |
| Reframe: Drink Less & Thrive | Glucobit Inc. | 4.73 (46,210) | 4.62 (4,883) | Play 500K+ [store]; "4,500,000+ downloads" (Aug 2025) [claimed]; ~$100K/mo revenue [estimate, Adapty] | Hard paywall, 7-day trial |
| Sober Time | Sociosoftware | 4.85 (44,386) | 4.78 (2,174) | | Free + Premium sub |
| NHS Drink Free Days | UK DHSC | n/a (UK only) | 4.63 (23,249) | | Free (gov) |
| Days Since | A Couple of Friends | 4.82 (20,122) | 4.82 (4,077) | general quit tracker | Free + IAP |
| Nomo | Parker Stech (solo dev) | 4.80 (17,341) | 4.71 (1,678) | Play 100K+ [store] | Free (passion project) |
| Sober Sidekick | Sidekick Mobile | 4.83 (8,233) | 4.88 (437) | ">half a million" downloads (2024) [claimed via Fortune] | Free + sub |
| Drinker's Helper | Drinker's Helper LLC | 4.63 (7,824) | 4.52 (1,168) | last update 2024-01 | Free + DH Plus |
| Loosid (recovery) | Loosid App LLC | 4.67 (7,270) | n/a | + separate Loosid Dating app 4.41 (4,015) | Free + SAM / Dating Pro subs |
| Sunflower | Koby Empire | 4.83 (6,957) | 4.83 (663) | Play 500K+ | Free + IAP |
| Quit Drinking | Jonathan Kopp | 4.89 (4,333) | 4.88 (645) | | Quit Plan sub |
| Drink Less (UCL) | Claire Garnett / UCL | **UK only** | 4.56 (3,299) | not in US or VN store [store] | Free (research) |
| Try Dry (Alcohol Change UK) | Alcohol Research UK | 4.82 (3,034) | 4.71 (6,212) | 54,000 users logged in Jan 2019 [claimed] | 100% free, no ads |
| Sobriety Counter / EasyQuit | Mario Herzberg | 4.69 (2,907) | 4.66 (919) | Play 1M+ [store] | Free + Pro |
| Sobo: Sober Best Friend | Grata Health | 4.77 (2,549) | 4.70 (67) | launched Oct 2025; AI pet/companion | Sub (Sobo Plus/Pro) |
| Sunnyside | Cutback Coach Inc. | 4.76 (2,343) | **not in UK store** | Play only 10K+ (web/SMS-first funnel) [store]; "600,000+ users" [claimed] | Hard paywall, $99.99/yr |
| Quitzilla | Andrii Hula | 4.78 (1,591) | n/a | Play 1M+ [store] | Free + sub/lifetime |
| Less – Alcohol Tracker | Zero Longevity | 4.33 (973) | 4.13 (154) | last update 2021-09: abandoned | Free |
| Tipple: Alcohol Moderation Pet | Mer-Tel (TR) | 4.59 (977) | 4.58 (107) | launched May 2026, already ~1K ratings | 7-day trial sub |
| Monument | Monument | no consumer iOS app found in search | | web telehealth | $14.99/mo + clinician visits |
| Oar Health | Oar | no matching iOS app found in search | | "100,000 paid members all-time" (Nov 2026) [claimed] | from $99/mo |
| Sober Grid | Sober Grid Inc. | **gone**: unpublished from App Store Nov 2023, company ceased operating [Wikipedia, CB Insights] | | | |
| Dryy | DRYY LONDON LTD | App id 6443490353 appears in old store links but iTunes lookup returned nothing today: **likely removed** [unverified] | | | Was free + £9.99/mo premium |

Sources: iTunes Search/Lookup API (itunes.apple.com/search, /lookup), App Store pages (apps.apple.com/us/app/id…), Google Play pages (play.google.com/store/apps/details?id=…) all fetched 2026-12-18; Reframe site https://www.reframeapp.com/; Adapty https://adapty.io/paywall-library/reframe/; AppBrain via search; Sunnyside https://www.sunnyside.co/brand-facts/; Oar https://insider.fitt.co/press-release/oar-health-reaches-100000-members/; Sober Grid https://en.wikipedia.org/wiki/Sober_Grid and https://www.cbinsights.com/company/sober-grid; Sober Sidekick https://fortune.com/2024/06/21/sober-sidekick-chris-thompson-seed-funding-health; Dryy https://apps.apple.com/gb/app/dryy/id6443490353.

**Vietnam store check [store]:** I Am Sober has 153 VN ratings (4.92), Reframe 2, Try Dry 1, Sunnyside and Drink Less are not sold in VN. No alcohol app is localized for Vietnamese drinking culture (bia hơi, nhậu, toasting "một, hai, ba, dzô"). That is open ground.

**Trends worth noting**
- Big two: I Am Sober (free counter + community, abstinence) and Reframe (paid neuroscience program, cut back or quit). Everyone else is far smaller on iOS.
- New wave (2025-2026): AI companions / pets (Sobo, Tipple) collect ratings fast. Sobo reviews praise "chatting with the creature" and the gamification.
- Telehealth naltrexone is now the money layer: Reframe Med+, Sunnyside Med, Oar, Monument, Ria Health. The apps add medication on top of habit tools.
- Abandoned or dead: Less (no update since 2021), Sober Grid (shut), Dryy (likely removed), Drinker's Helper (no update since Jan 2024).

---

## 2. App-by-app

### 2.1 I Am Sober (the abstinence + community leader)
**Features** (App Store description [store] https://apps.apple.com/us/app/i-am-sober-sobriety-counter/id672904239):
- Sober day tracker; "Remember why you quit" (reasons + photos)
- **Daily pledge**: pledge each morning, then "review how your day went and log notes at the end of the day" (this is the pledge + evening review loop)
- Sobriety calculator (money and time saved)
- Analyze triggers (daily recap, find patterns)
- Share your story / photo journal
- Milestone tracker (1 day, 1 week, 1 month…) with what others felt at the same milestone
- **Withdrawal timeline**, crowd-sourced: see how many others reported more restfulness vs more anxiety at each day
- Customize: pledge time, sober birthday, motivation category, multiple addictions, end-of-day summaries
- Community (public feed, milestone posts), 18+ only, moderation (users complain of AI-style auto-bans)
- Sober Plus: create private groups (for AA/NA/SA groups), alternative icons, subscriber badge, more trackers, urge tools (reviews say "you have to subscribe to Sober+ to distract your urges")
- Partner perk: 20% off BetterHelp, no in-house coaching [https://www.choosingtherapy.com/i-am-sober-vs-reframe/, unverified]

**Onboarding:** ~19 steps per Lazyweb's flow library, including "what are you quitting" and "rate how important sobriety is to you" screens; full flow behind login [https://www.lazyweb.com/canvas/companies/i-am-sober, partial view only].

**Paywall and price** [store, US App Store IAP list]: 1 Month $9.99; 6 Months $27.49; 12 Months $29.99 or $39.99 (two price points, likely A/B or intro); tip items "I Am Worthy / I Am Letting Go / I Am Killing It" $0.99. Free tier: counter, pledge, reasons, money saved, community reading/posting, 2 trackers. A review reports a "$4.99 for 30 days then $99 yearly" offer (review 2026-06-02), so price tests exist [unverified].

**Size:** 193,723 US ratings 4.88 [store]; Google Play 10M+ [store].

**What users love** (5-star reviews, 2026): "The pledges, reasons why you're doing this, and money saved parts of the app are my favorite"; "perfect amount of visible accountability… while also staying private and non judgemental"; "it dosent judge you for relapsing"; long-time users value the community. Many users use it for self-harm, ED and porn too, not only alcohol.

**Top complaints** (1-3 star, Jun-Oct 2026):
1. Paywall creep on a "free" app: "Not Free! $10 a month… After you enter all your data then you're hit a yearly or monthly fee"; "having to pay for urges is so stupid and greedy"; limit on number of trackers.
2. Community moderation: unexplained bans, "Are you using ai now???", "too many AI generated posts in the communities", age-ban errors.
3. Redesign broke habits: "The update took away everything I liked tracking each day… Please put the four pages back"; users want **current streak**, not "total days", shown first.
4. Data loss on re-login, unexpected charges.

### 2.2 Reframe (the paid program leader)
**Features** [store description + https://www.reframeapp.com/]:
- Core **160-day "neuroscience" education program**: "Daily Tasks", one lesson a day (users call it "like Duolingo for staying sober")
- Progress tracking, drink tracker, daily check-ins, "Daily insights"
- Private 24/7 community with special forums (LGBTQIA+, Parents), milestone sharing
- Craving toolkit: meditations, games
- Recorded and live video courses; coach-led daily Zoom meetings
- **Thrive Coaching** (premium): 1:1 certified recovery coach, live coaching calls, exclusive video
- Free web quizzes: "Am I Drinking Too Much?", "What Type of Drinker Are You?", spend and calorie calculators
- **Reframe Med+** (separate telehealth from Glucobit): compounded naltrexone (+B6). Compounded drugs are not FDA-reviewed. **Reframe Ultra** (separate app, 3.08 stars, 13 ratings [store]) sells a lab panel; a Dec 2026 1-star review: "I traveled 20 miles for a blood test. The lab order was wrong and there was no one to contact." [https://www.choosingtherapy.com/is-reframe-legit/ via search summary; store]
- Site disclaimer: Reframe is "NOT designed to treat alcohol use disorder (AUD)".

**Onboarding** [https://screensdesign.com/showcase/reframe-drink-less-thrive]: 27 steps. University-logo credibility screen, social proof (both before price), sex/hormone question ("Female / Male / Prefer not to answer"), drinking-habits questions with a 9-week projection chart, choose approach ("gradual reduction" vs quit), "Analyzing your answers…" with 3 progress bars, future-benefit projection, then **hard paywall** at ~3:17. Users complain the quiz is long ("answer 50 questions, and THEN wants $100"; "Deleted before even getting through the quiz… questions regarding sleep or exercise").

**Paywall and price** [store IAP list; Adapty]: Reframe Access $13.99/mo or $79.99/yr; Reframe Silver $24.99/mo or $119.99/yr; "Reframe" $19.99/mo, annual $59.99 / $79.99 / $99.99 / $119.99; Premium $99.99. Paywall offers **7-day free trial or 30-day paid trial**, then discounted yearly vs monthly; a money-back-guarantee badge [screensdesign]. **No free tier.**

**Funding / users:** Seed $1.4M (Mar 2021) [https://hypepotamus.com/feature/reframe-seed-round-atlanta/]; Series A $12.5M (reported Mar 2022, ~100,000 paying subscribers at the time) [https://fortune.com/2022/03/05/reframe-app-moderate-drinking-raises-venture-capital]; a $17.4M "Series B" Jan 2022 appears only on aggregators [unverified]; total "over $27M" per Atlanta Magazine [https://www.atlantamagazine.com/health/two-georgia-tech-grads-are-using-neuroscience-to-help-people-change-their-relationship-with-alcohol/], $14.05M per CB Insights. Users: 4.5M+ downloads, 100M+ drinks eliminated, "91% … substantial decrease within 3 months" [all claimed, reframeapp.com]. Revenue ~$100K/month [estimate, Adapty]; AppGoblin shows 2.3M installs, 132K MAU [estimate, numbers inconsistent].

**Trust issues:** Data breach around **2026-05-01**; notices sent 2026-06-30 (California AG sample notice https://oag.ca.gov/system/files/Reframe%20-%20Sample%20Consumer%20Notice.pdf); 6,340 Texas residents affected per an aggregator [https://www.claimdepot.com/data-breach/reframe-2026, unverified total]. BBB "F" and open lawsuits per one review site [unverified].

**What users love:** daily lessons and the "why" science; "like having a sponsor and a community in your pocket"; moderation allowed ("I personally did not want to completely quit"); "willpower is highly overrated. Slow and steady retraining".

**Top complaints** (16 of the latest 50 US reviews are 1-star, all Nov 30 to Dec 16 2026):
1. Billing: trial converts to **annual** $99-$120 without warning; can't cancel in app; web subs not visible in Apple settings; refunds ignored. ("Do not attempt to do the free trial if you do not intend on being charged $119.99")
2. Long quiz then paywall ("Have fun answering a whole questionnaire just for them to ask for money").
3. Recent "Daily insights" update got worse; can't reset health timeline.
4. "Prices you into a year only, no structured outcome"; "content… just anxiety inducing".

### 2.3 Sunnyside (moderation, SMS-first)
**Features** [store description; https://www.sunnyside.co/brand-facts/ updated 2026-11-20]:
- Personalized quiz sets **weekly drink-reduction goals**
- **Weekly plan** (intentions per day for the week ahead), adjust over time
- **Drink logging in app or by text message (SMS)**, simple reminders
- Daily motivation and education, monthly challenges
- Human coaches by text or call (optional)
- Community (shared prompts, reflections)
- Progress: trends, alcohol-free days, money and calories saved, sleep
- **Sunnyside Med**: clinical evaluation, compounded naltrexone alone, or compounded daily semaglutide + naltrexone (not FDA-approved for AUD); "does not provide… medically supervised alcohol-withdrawal care"
- AI coach "Sunny" (announced with Series A, drafts replies for human coaches) [https://techcrunch.com/2023/11/15/mindful-drinking-app-sunnyside-lands-11-5m-to-launch-its-ai-powered-coach]

**Onboarding:** 46 steps [https://screensdesign.com/showcase/sunnyside-mindful-drinking]: long quiz, plan reflection, projected money/calories saved, starting point (example: 13 drinks/week, first milestone 10), **email + phone required before price**, hard paywall with free trial, one annual plan shown as $8.33/month. Braze case study (2020): 30+ screens, ~5 minutes, deliberate friction to find high-intent users; day 1 teaches only one behavior (log your first drink) via a simulated tutorial; "85%+ first-week retention" headline (not shown in body) [https://www.braze.com/resources/articles/how-cutback-coach-achieved-85-first-week-retention-through-personalized-onboarding].

**Price** [store]: Sunnyside Membership $99.99/yr; Premium Membership $299.00 (coaching tier, inferred from name [unverified]).

**Funding / users:** Series A $11.5M (Nov 2023, Motley Fool Ventures, Will Ventures), total $14.6M [TechCrunch link above; https://builtin.com/articles/sunnyside-raises-11m-series-a]; 600,000+ users, 24M+ drinks reduced [claimed, brand facts]. Founded 2020 by Nick Allen and Ian Andersen.

**Love:** "weekly plans for accountability", non-judgmental moderation, coaches respond, "from dreading one dry day a week to only drinking on weekends".
**Complaints:** phone number required ("not comfortable providing my phone number for an app linked to alcohol"); weekly auto-plan **suggested more drinks** than the user actually drank; drink data disappears; sub not visible in Apple settings, no refund; censoring of "medically accurate information about the dangers of alcohol" in community (one review).

### 2.4 Try Dry (Alcohol Change UK, official Dry January app)
**Features** [store]: track units, calories and money saved; custom goals; **"planned drinking"** (plan which days you drink); special **missions**; badges with celebrations; free coaching email programme; charts; daily reminder at chosen time; **drinking risk quiz** (AUDIT-based); works for cut-back or sober; Dry January, Sober Spring, Sober October challenges. "Totally free. No upfront costs. No hidden costs. No ads."
**Onboarding:** account creation with email + personal data (a review objects to giving postcode) and an opt-in screen for the current challenge (the opt-in screen froze for many on 1 Jan 2026).
**Size:** 6,212 UK ratings 4.71; 3,034 US 4.82 [store]. Jan 2019: 54,000 users entered data, 21,715 daily [claimed, https://alcoholchange.org.uk/blog/dry-january-the-evidence].
**Love:** streaks, seeing money saved, dry-day count.
**Complaints** (25 of last 100 UK reviews are 1-star): crashes/spinning loader **every 1 January** (peak load), login failures, lost data, too many taps to log a dry day ("I just want to press one button or log multiple free days in bulk"), can't set your own drink price, unit maths rounds up (500 ml 4.5% shown as 3 units instead of 2.25), can't set a start date in the past, can't delete a wrongly added day.

### 2.5 Drink Less (UCL; the only app here with a large RCT)
**Features** [store, UK]: drink tracking and charts; goal setting with feedback; daily mood (and sleep) diary; **games to strengthen resolve** (cognitive bias re-training); **action plans** (if-then plans for tempting situations); insights. The trial lists 8 modules: Goal Setting; Self-Monitoring and Feedback; Action Planning; **Normative Feedback** (how your drinking compares with the UK population); Cognitive Bias Re-Training; Insights; Behavioural Substitution; Information about Antecedents [https://pmc.ncbi.nlm.nih.gov/articles/PMC11056393].
**Onboarding:** AUDIT used to define users (trial inclusion AUDIT ≥ 8); in-app flow not documented publicly [unverified].
**Price:** free; UK App Store only; iOS only [store; https://www.bristol.ac.uk/news/2024/march/reduce-alcohol-app.html].
Evidence: see section 4.

### 2.6 Loosid (sober social life)
**Features** [store + press]: sobriety counter, daily tips, gratitude practice, community chats/posts, **sober events and meetups**, **Boozeless Guides** (alcohol-free-friendly restaurants/bars, launched Feb 2020 [https://prnewswire.com/news-releases/loosid-launches-first-ever-boozeless-guides-for-users-across-the-us-301010821.html]), audio stories, mentors/treatment-center directory, "beacon" help button, **sober dating** (now a separate app), SAM (Sobriety and Addiction Mentor: mood tracker, daily assignments, check-ins).
**Price** [store]: Sober Plus 1 Month $12.99; SAM $9.99/week, $19.99/mo, $29.99/3 mo, $79.99/6 mo, $59.99 premium; Dating Pro $19.99/mo, $44.99/3 mo.
**Complaints** (20 of last 50 US reviews 1-star): fake profiles / scammers / bots, near-zero real events ("there are very nearly ZERO events anywhere in the country"), paywall "in a sober space feels against the principles", forced full-name signup, popups that can't be closed, abuse reports ignored.

### 2.7 Monument (online AUD treatment, US)
Community Membership **$14.99/month** (unlimited support groups, 24/7 forum, content, digital tools); add physician care (naltrexone or disulfiram) and therapy; in-network with many insurers; available in select states [https://joinmonument.com/?p=6647 and pages it links; https://www.choosingtherapy.com/monument-review/]. Older review lists plans "free to $259/month" [https://finvsfin.com/monument-alcohol-recovery-reviews/, likely outdated]. No standalone App Store app found in search.

### 2.8 Oar Health (naltrexone telehealth, US)
Plans "from only $99/month" (older page showed $39/mo annual) [https://oarhealth.com/]; licensed providers prescribe naltrexone; **Clutch** = compounded sublingual naltrexone mint (not FDA-approved); board-certified health coaches; counselor-led peer meetings; app with daily check-ins, audio exercises, goals for moderation or abstinence; partnerships with SMART Recovery and Moderation Management. Nov 12 2026 press release: **100,000 paid members all-time; 27,000+ served in 2025; "70% of members join with the goal of cutting back"**; 66% revenue growth and operating profitability in 2026 [claimed, https://insider.fitt.co/press-release/oar-health-reaches-100000-members/].

### 2.9 Sober Grid
Geo-social sober network ("find sober people near you"), peer coaching (bought Ascent 2018). Unpublished from the App Store Nov 2023; company no longer operating as of 2025 [https://en.wikipedia.org/wiki/Sober_Grid; https://www.cbinsights.com/company/sober-grid]. Lesson: location-based sober social needs density and safety moderation; hard to sustain.

### 2.10 Nomo (solo dev, generous free)
Unlimited clocks for any habit; accountability partners (share clocks, "I'm tempted" notification to partners, notify on reset); check-in button; milestone tokens (AA chip style); community encouragement wall; journaling; **morning and evening daily inventory**; mini distraction exercises for urges; PIN / Face ID lock [store]. 47 of last 50 reviews are 5-star; complaints are login/account recovery and clock reset bugs.

### 2.11 Quitzilla
Multi-habit tracker: last-time date, money spent per period → "rewards" (money saved), reasons/motivation tab, stats (max/avg abstinence), quote of the day [store]. Price: $5.99/week, $5.99-$7.99/mo, $29.99-$39.99/yr, **Lifetime $89.99** [store]. Play 1M+.

### 2.12 Sobriety Counter (EasyQuit, Mario Herzberg)
**"Quit slowly" mode** (taper plan for people who can't stop at once), health countdowns, money saved + savings goal ("treat"), Memory game for urges, 100 badges, 28 themes, **no login, data stays on phone**; Pro: trigger pie chart, **Relapse Assistant** (suggests next step after a relapse from past data), diary [store]. Play 1M+.
Note: a self-run "slow taper" for physically dependent drinkers is a medical-safety risk; KickThat should gate any taper behind the withdrawal screen (section 3).

### 2.13 Sober Time
Unlimited addictions, built-in + custom goals, daily motivation, community forum readable without account, relapse log with notes, money saved, 10+ display modes (days, heartbeats, breaths), 15+ themes [store]. Premium $4.99/mo, $29.99-$49.99/yr [store].

### 2.14 Dryy
DRYY LONDON LTD; free app with month-long challenges, groups, events, video library of "how-to" for alcohol-free situations; premium £9.99/mo [search summary of App Store listing https://apps.apple.com/gb/app/dryy/id6443490353]. iTunes Lookup returned no record on 2026-12-18 in GB or US: likely removed [unverified].

### 2.15 Others worth knowing
- **NHS Drink Free Days** (UK gov, 23,249 ratings): pledge a number of drink-free days per week; its listing carries a model safety line (quoted in section 3.3).
- **Drinker's Helper:** AUDIT-style "alcohol test", choose quit vs moderate limit, pledge, 100+ exercises, **support group matched by similar drinking history**; $14.99/mo, $38.99/3 mo, $59.99/6 mo [store].
- **Quit Drinking (Kopp):** "Buddy System" (quit with a friend and see each other's progress), future quit date, selfie-a-day, calorie tracker, guided breathing [store].
- **Sobo:** AI creature companion you chat with daily, mood/stress log, journal, gamified rewards; users love that it "curses a little… feels like a real genuine friend"; complaints: subscription, AI objection, chat bugs [store, reviews].
- **Tipple:** moderation "pet" (Tamagotchi-style), "damp lifestyle", 7-day trial [store].

---

## 3. Medical content KickThat can use

### 3.1 AUDIT-C (3 questions, 0-12)
Source wording: WHO AUDIT manual 2nd ed. (Babor et al. 2001), interview version, pp. 17 [https://www.paho.org/sites/default/files/Auditmanual_ENG.pdf, text extracted]. UK unit version: OHID/GOV.UK AUDIT-C [https://assets.publishing.service.gov.uk/media/6357a7d7e90e0777a45a9caa/Alcohol-use-disorders-identification-test-for-consumption-AUDIT-C_for-print.pdf].

| # | Question (WHO wording, "drink" = standard drink) | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|---|
| 1 | How often do you have a drink containing alcohol? | Never | Monthly or less | 2 to 4 times a month | 2 to 3 times a week | 4 or more times a week |
| 2 | How many drinks containing alcohol do you have on a typical day when you are drinking? | 1 or 2 | 3 or 4 | 5 or 6 | 7, 8, or 9 | 10 or more |
| 3 | How often do you have six or more drinks on one occasion? | Never | Less than monthly | Monthly | Weekly | Daily or almost daily |

UK version: Q2 is in units ("0 to 2, 3 to 4, 5 to 6, 7 to 9, 10 or more"); Q3 is "How often have you had 6 or more units if female, or 8 or more if male, on a single occasion in the last year?"

**Scoring / cutoffs**
- US (VA / primary care validation): positive screen **≥4 men, ≥3 women** (sensitivity 0.86 / specificity 0.89 men; 0.73 / 0.91 women) [https://pubmed.ncbi.nlm.nih.gov/17451397/]. VA requires brief counseling at ≥5.
- UK (GOV.UK sheet): **0-4 low risk, 5-7 increasing risk, 8-10 higher risk, 11-12 possible dependence**; ≥5 = positive, complete the full AUDIT [GOV.UK PDF above]. GOV.UK clinical guidance: AUDIT-C ≥5 → full AUDIT [https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/3-identification-and-brief-interventions].
- Full AUDIT (10 questions, 0-40) zones [WHO manual Box 6]: **I 0-7 alcohol education; II 8-15 simple advice; III 16-19 simple advice + brief counselling + monitoring; IV 20-40 referral to specialist**. WHO notes cutoffs vary by country and drink size.
- WHO AUDIT Q2 and Q3 assume a **10 g** standard drink [WHO manual p. 32]. If KickThat asks in US 14 g drinks, scores shift slightly; the US-adapted "USAUDIT" changes items for 14 g [https://portal.ct.gov/-/media/DMHAS/Publications/USAUDIT2017pdf.pdf].
- Vietnamese AUDIT translation exists [https://medicine.tulane.edu/sites/default/files/pictures/AUDIT-Vietnamese-pdf.pdf]; Vietnam MoH Decision 4946/QĐ-BYT (26 Nov 2020) is the national screening + brief intervention guideline built on AUDIT [https://hoatieu.vn/phap-luat/quyet-dinh-4946-qd-byt-2020-204398]. Cutoffs in 4946 not verified [unverified].

**Recommended KickThat use:** AUDIT-C in onboarding (3 taps), then the 7 remaining AUDIT items only if AUDIT-C ≥5 (UK rule) or ≥4/≥3 (US rule). Use the result to (a) set plan tone (cut back vs quit), (b) trigger the withdrawal-safety screen. Do not show "you have alcohol use disorder": AUDIT screens risk, it does not diagnose.

### 3.2 Withdrawal risk: when to send someone to a doctor first
Facts (with sources):
- "It can be very dangerous to stop drinking suddenly if you're dependent on alcohol." "If you get withdrawal symptoms, get medical help before you try to stop drinking." Symptoms "begin within 6 to 12 hours of your last drink, and usually last from 3 to 7 days." [NHS https://www.nhs.uk/conditions/alcohol-misuse/treatment/]
- MedlinePlus: symptoms usually start within ~8 hours, peak 24-72 hours, may last weeks; delirium tremens (DTs) causes sudden severe confusion, hallucinations, fever, agitation, seizures; **call 911 for seizures, fever, severe confusion, hallucinations or irregular heartbeat**; mild-moderate withdrawal can be outpatient but needs someone to stay with the person and daily provider visits [https://medlineplus.gov/ency/article/000764.htm].
- Drinkaware: "If you think you may be dependent on alcohol, stopping suddenly can be dangerous and even life-threatening." About 1 in 10 people with alcohol withdrawal syndrome have seizures; untreated, up to 1 in 3 of those go on to DTs. Seek help for "repeated vomiting, severe shaking or hallucinations" [https://www.drinkaware.co.uk/facts/health-effects-of-alcohol/general-health-effects/alcohol-withdrawal-symptoms].
- Over 90% of withdrawal seizures occur within 48 hours; DTs usually start 2-3 days after the last drink (can be delayed >1 week), peak at 4-5 days [MedlinePlus DTs https://medlineplus.gov/ency/article/000766.htm and secondary sources in search].
- Higher DT risk: many years of heavy drinking, previous withdrawal seizures or DTs [WebMD via search, https://www.webmd.com/mental-health/addiction/what-to-expect-when-you-quit-drinking].

**Red-flag questions KickThat should ask before any "quit today" plan** (derived from the sources above; wording is ours):
1. When you go several hours without a drink (or wake up), do you get shaking hands, sweating, nausea, a racing heart, or strong anxiety that a drink makes better?
2. Do you ever drink in the morning to steady yourself? (this is also AUDIT item 6)
3. Have you ever had a seizure, hallucinations, or "the DTs" when you stopped or cut down?
4. Do you drink every day, most days heavily (for example 8+ drinks / 10+ UK units a day)? [threshold is our heuristic, check with a clinician]
5. Do you also take sleeping pills, benzodiazepines or opioids, are you pregnant, or do you have liver, heart or seizure conditions?

Any "yes" → do not show a cold-turkey plan; show the doctor screen; offer the "cut back while you arrange help" track with no sudden stop. AUDIT ≥20 or AUDIT-C 11-12 → same.

### 3.3 Safe wording (ready to paste; check with a clinician before launch)
Modeled on NHS, MedlinePlus, Drinkaware and the NHS Drink Free Days listing ("If you have physical withdrawal symptoms (like shaking, sweating or feeling anxious until you have your first drink of the day), please seek medical advice before you stop drinking. It can be dangerous to stop drinking too quickly without proper help." [store]).

- **Onboarding safety card (shown when any red flag is yes):**
  "Stopping alcohol suddenly can be dangerous if your body has got used to it. Shaking, sweating, feeling sick or anxious until you have a drink are signs of this. Please talk to a doctor before you stop. They can help you stop safely, sometimes with medicine. Until then, don't stop all at once. KickThat can help you track and slowly cut down while you get help."
  Buttons: "Find help near me" / "I've talked to a doctor" / "Continue with cutting down".
- **Always-available emergency line (in SOS and settings):**
  "Call emergency services (911 US / 999 UK / 115 Vietnam) now if you or someone with you has a seizure, sees or hears things that aren't there, is very confused, has a high temperature, a racing or uneven heartbeat, or keeps vomiting after stopping drinking." [115 = Vietnam medical emergency number, check]
- **Timing note on day 1-3 of a quit:** "The first 3 days are when withdrawal is most likely. If you feel shaky, sweaty or unwell, get medical advice today."
- **Never say:** "detox at home", "safe to quit cold turkey", "this app treats alcoholism", "no doctor needed". Reframe and Sunnyside both state their apps are not designed to treat AUD; Sunnyside Med says it does not provide withdrawal care. KickThat should carry the same disclaimer.
- **Medication info (education only):** "Medicines such as naltrexone and acamprosate can reduce cravings. They need a prescription. Ask a doctor if they're right for you." Evidence: JAMA 2023 meta-analysis (118 trials, 20,976 people): NNT to prevent return to any drinking 11 for acamprosate, 18 for oral naltrexone 50 mg; naltrexone NNT 11 to prevent return to heavy drinking [https://pubmed.ncbi.nlm.nih.gov/37934220/]. Naltrexone must not be started while using opioids or in opioid withdrawal [Sunnyside brand facts page].

### 3.4 Standard drinks by country (for the drink log)
| Country | 1 standard drink / unit | Examples | Low-risk guidance | Source |
|---|---|---|---|---|
| US | **14 g** pure alcohol (0.6 fl oz) | 12 oz (355 ml) beer 5%; 5 oz (148 ml) wine 12%; 1.5 oz (44 ml) spirits 40% | 2020-25 DGA: ≤2/day men, ≤1/day women. **2025-30 DGA (7 Jan 2026) dropped numeric limits**, now "consume less alcohol for better overall health"; NIAAA still cites the old limits | https://www.niaaa.nih.gov/alcohols-effects-health/what-standard-drink ; https://www.aasld.org/aasld-raises-concern-over-removal-evidence-based-alcohol-guidance-2025-2030-dietary-guidelines ; https://www.upi.com/Top_News/US/2026/01/19/HHS-abandons-alcohol-consumption-guidelines-stirring-up-criticism/6091768248376/ |
| US definitions | Binge: 4+ drinks (women) / 5+ (men) in ~2 h. Heavy: 4+/day or 8+/week (women), 5+/day or 15+/week (men) | | | https://niaaa.nih.gov/alcohol-health/overview-alcohol-consumption/moderate-binge-drinking |
| UK | **1 unit = 8 g** (10 ml) | pint 4% beer ≈ 2.3 units; 175 ml 12% wine ≈ 2.1; 25 ml 40% spirit = 1 [formula below] | ≤14 units/week men and women, spread over 3+ days, "a limit, not a target" (CMO 2016) | WHO manual p.32 (UK 8 g); https://www.gov.uk/government/news/new-alcohol-guidelines-show-increased-risk-of-cancer |
| WHO / AUDIT | **10 g** | 330 ml 5% beer ≈ 13 g; 140 ml 12% wine ≈ 13.3 g; 40 ml 40% spirits ≈ 12.6 g (WHO's own examples) | "No level of alcohol consumption is safe for our health"; alcohol causes at least 7 cancers (WHO Europe, 4 Jan 2023; Lancet Public Health 2023;8(1):e6-e7) | WHO manual p.32; https://www.who.int/europe/news/item/04-01-2023-no-level-of-alcohol-consumption-is-safe-for-our-health |
| Vietnam | **1 đơn vị cồn = 10 g** pure ethanol (MoH screening guidance, as reported) | ≈ 3/4 bottle or 1 can 330 ml beer 5% (strictly 13 g = 1.3 units); 100 ml wine 13.5%; 30 ml spirits 40% | Cục Y tế dự phòng (MoH): men ≤2 units/day, women ≤1, not more than 5 days/week; "no level is safe" | https://vtcnews.vn/bo-y-te-khuyen-cao-su-dung-ruou-bia-an-toan-ngay-tet-ar523159.html ; https://vneconomy.vn/bo-y-te-uong-ruou-bia-khong-co-nguong-nao-la-an-toan.htm [both news reports of MoH; primary text of Decision 4946 not opened, **check**] |
| Other (WHO manual) | Canada 13.6 g; Australia/NZ 10 g; Japan 19.75 g | | | WHO manual p.32 |

**Formula for the log (all countries):** grams of alcohol = volume (ml) × ABV (as a fraction) × 0.789. Then divide by the country's drink size (14 / 10 / 8). Show the user's local unit; store grams internally. Let users pick drink presets with real sizes (VN: lon bia 330 ml 5%, chai 450 ml, cốc bia hơi ~3-4% ABV [check], chén rượu 30-50 ml at 30-45% [check]). Fix the Try Dry bug: do not round each drink up.

---

## 4. Evidence

### 4.1 Drink Less RCT (strongest app evidence in the category)
Oldham M, …, Brown J, Garnett C. *eClinicalMedicine* 2024;70:102534 [https://pmc.ncbi.nlm.nih.gov/articles/PMC11056393]. Double-blind RCT, UK, 5,602 adults with AUDIT ≥8 who wanted to drink less (2,788 app vs 2,814 NHS alcohol advice webpage), 6-month follow-up ~80%.
- Pre-registered primary analysis: −0.98 units/week vs control (95% CI −2.67 to 0.70), **not significant** (Bayes factor 1.17, inconclusive).
- Multiple-imputation sensitivity analysis: **−2.00 units/week** (−3.76 to −0.24), significant; complete-case similar. Effect significant in women, not men. Adherence mediated the effect.
- No effect on full AUDIT score, heavy episodic drinking, problems or quality of life.
- 78% of the app group downloaded it. Modelled NHS savings £299-520M over 20 years if scaled.
- The university press line "reduced their consumption by 39 units a week" [https://www.ncl.ac.uk/press/articles/archive/2024/04/drinklessapp] does not match the paper's between-group difference; treat as the within-group or baseline figure, not the app effect [check].
- Takeaway: a well-built free app gives a **small** average effect over a good web page; engagement drives it.

### 4.2 Try Dry / Dry January
- Self-reported benefits, Dry January 2018 survey (2,821 at start, 1,715 in Feb, 816 in Aug): 71% better sleep, 67% more energy, 58% lost weight, 54% better skin; drinking days fell from 4.3 to 3.3 per week by August [https://www.sussex.ac.uk/broadcast/read/47131].
- 2019 survey (>6,000): 86% saved money, 81% more in control, 70% slept better, 67% better concentration, 66% more energy, 54% lost weight; registered (supported) participants were **twice as likely** to stay dry all month as unsupported ones; at 6 months, improved AUDIT, wellbeing and drink-refusal self-efficacy vs a general-population comparison [https://alcoholchange.org.uk/blog/dry-january-the-evidence].
- Try Dry app data Jan 2019 (Piper, unpublished): of 21,715 daily loggers, 51% fully dry, 89.2% had 22+ dry days, 67% saw AUDIT drop [claimed; one percentage on the page is internally inconsistent].
- Caveat: all self-report, self-selected; no RCT of Try Dry.

### 4.3 Reframe and Sunnyside
- **Reframe:** no peer-reviewed outcome study found. "91% noted a substantial decrease within 3 months" is company data [claimed]. Search of JMIR returned no Reframe evaluation.
- **Sunnyside:** Vadhan et al. 2024, *Alcohol: Clinical and Experimental Research*: observational, 46,411 members of the text-based program, **33% reduction in weekly drinks over 12 weeks**, most change in the first 6 weeks; not randomized, no control, self-report [https://www.sunnyside.co/brand-facts/; https://prnewswire.com/news-releases/new-research-text-messages-slash-alcohol-consumption-by-33-in-12-weeks--sunnysides-program-proves-digital-moderation-works-302264544.html]. Internal "Med-First" (naltrexone) data: −45.6% daily drinks over 12 weeks, selected trackers only [claimed].

### 4.4 Moderation vs abstinence
- WHO risk-drinking-level reductions (dropping 1-2 levels, not only abstinence) are linked with better physical health and quality of life in AUD patients, and reductions were largely stable up to 3 years (Witkiewitz and colleagues, n=806 outpatients) [https://rti.org/publication/stability-drinking-reductions-long-term-functioning-among-patients-alcohol-use-disorder; PMID 30395350; details not opened, **check**].
- FDA accepts only abstinence or "no heavy drinking days" as trial endpoints; EMA accepts reduced drinking as an intermediate outcome [https://pmc.ncbi.nlm.nih.gov/articles/PMC7878601 via search].
- People with more severe AUD tend to do better with abstinence than moderation (Witkiewitz & Tucker, via search) [check].
- Market signal: 70% of Oar members join to cut back [claimed]; Sunnyside, Reframe, Drink Less, Try Dry all support cut-back.
- Practical rule for KickThat: offer both; default to "quit" when AUDIT ≥20, AUDIT-C 11-12, any withdrawal red flag (with doctor first), pregnancy, liver disease, or past failed moderation; otherwise let the user choose.

---

## 5. What users love and hate (synthesis across apps)

**Love (repeat themes in 5-star reviews)**
1. Seeing time and money saved; a visible streak ("I'm the type of person that needs visual feedback").
2. Morning pledge + reasons to quit (I Am Sober).
3. Daily short lessons explaining the "why" (Reframe: "like Duolingo for staying sober").
4. Not being judged for slips; moderation allowed.
5. Feeling not alone: community, coaches, buddies.
6. Weekly plan and accountability (Sunnyside).
7. Fun: chatting with a character, game-like rewards (Sobo, Tipple).
8. Free and no ads (Try Dry, Nomo).

**Hate (repeat themes in 1-3 star reviews)**
1. **Billing**: trials that turn into annual charges, no cancel in app, web subs invisible in Apple settings, no refunds (Reframe, Sunnyside, I Am Sober, Loosid).
2. **Long quiz then paywall** (Reframe, Sunnyside).
3. **Paywalled help in a crisis**: urge tools behind a subscription (I Am Sober).
4. **Privacy**: phone number required (Sunnyside), full name required (Loosid), personal data/postcode (Try Dry), Reframe data breach.
5. **Community problems**: bots, scammers, fake profiles (Loosid), heavy-handed or AI moderation bans (I Am Sober), triggering or hollow AI posts.
6. **Reliability**: crashes on 1 January, data loss, login loss (Try Dry, I Am Sober, Nomo).
7. **Streak logic**: want current streak, start date in the past, bulk-log dry days, delete a wrong day.
8. **Wrong advice**: auto-plan raising the drink target (Sunnyside); unit rounding errors (Try Dry).

---

## 6. Feature ideas for KickThat (ranked by expected impact)

1. **Two tracks from day 1: Quit or Cut back.** Same app, user picks; AUDIT result and red flags steer the default. Evidence: Drink Less RCT, Sunnyside study, Oar 70% cut-back signal, Witkiewitz. Covers both I Am Sober and Reframe audiences.
2. **Safety gate in onboarding:** AUDIT-C (3 questions) + 5 withdrawal red-flag questions → doctor card (section 3.3) and no cold-turkey plan when flagged. Few competitors do this well; it protects users and the business (App Store medical review, liability).
3. **Morning pledge + evening review loop** with one-tap "dry today" and a 3-question reflection (mood, craving 0-10, trigger). Proven retention mechanic (I Am Sober, Nomo daily inventory, r/stopdrinking IWNDWYT culture [https://www.addictionhelp.com/alcohol/iwndwyt/]).
4. **Fast drink log with real units:** presets by country (US 14 g, UK 8 g, VN 10 g, computed from ml × ABV × 0.789), favorites, widget and Lock Screen / Live Activity one-tap logging, bulk "mark these days dry", back-dating, delete any entry. Fixes Try Dry and Sunnyside complaints.
5. **Weekly plan ("planned drinking"):** choose dry days and a max per drinking day; never auto-suggest a higher target than last week's actual. (Sunnyside, Try Dry, NHS Drink Free Days.)
6. **Free SOS / urge button, never paywalled:** 10-minute urge surf timer, breathing, call/text a buddy, "play this tape forward", distraction game, emergency numbers. Directly answers I Am Sober's top complaint.
7. **Forgiving streaks:** show current streak, total dry days, and % dry days this month; a slip doesn't erase progress; relapse review ("what happened, what's the plan next time") like EasyQuit's Relapse Assistant.
8. **Health timeline + money/calories saved**, using only the sourced claims in section 7, with "self-reported" labels where true; personal drink prices (Try Dry complaint).
9. **Daily 3-5 minute lessons** (CBT / behavior-change topics: triggers, urge surfing, drink refusal, sleep, HALT, social pressure), 30-day core then optional 90-day; Reframe-style but shorter.
10. **AI companion with guardrails** (Sobo's growth shows demand): check-ins, reflections, if-then planning; hard rules to escalate withdrawal or self-harm content to the safety card; never medical advice.
11. **Buddy / small private groups** instead of a large open feed at first (I Am Sober groups, Nomo partners, Quit Drinking buddy). Avoids bot/scam and moderation problems that sank Loosid and Sober Grid.
12. **Seasonal challenges:** Dry January, Sober October, Tết (Lunar New Year) dry or low challenge for Vietnam. Acquisition spikes; make servers ready for 1 January (Try Dry crash lesson).
13. **Vietnam localization:** Vietnamese UI, bia hơi / lon / chai / chén presets, nhậu-culture refusal scripts and "excuse lines" for work dinners, Tết plan, local hotlines. No competitor has this.
14. **Privacy by default:** no phone number, no real name, Face ID / PIN lock, local-first data with optional encrypted backup, disguised app icon option. A selling point after the Reframe breach.
15. **Honest billing as a feature:** free core (counter, pledge, log, SOS); paid = lessons, AI coach, insights, groups. Trial-end reminder 2 days before, monthly option always visible, cancel link in app, Apple-only billing on iOS. Turns the category's #1 complaint into trust.
16. **Medication education + referral** (naltrexone/acamprosate facts, "talk to your doctor" script). Telehealth prescribing is a later, US-only, regulated step.
17. **Apple Health integration:** read sleep and resting heart rate to show personal before/after (opt-in), write "alcoholic beverages" to HealthKit [HealthKit has numberOfAlcoholicBeverages, check].
18. **Shared multi-habit core** (KickThat covers porn, weed, vaping, scrolling): one counter engine, per-habit content packs, unlimited trackers in free tier (I Am Sober's "max 10 trackers" and "2 free" complaints).

---

## 7. Ready-to-use health timeline (alcohol)

Use for heavier or daily drinkers who stop. Show "may", "many people", and the source tap-through. Benefits are averages, not promises.

| When (after last drink) | What may happen | Strength of evidence | Source |
|---|---|---|---|
| 6-12 hours | If your body is dependent, withdrawal can start (shaking, sweating, nausea, anxiety). If this happens, get medical advice. | Clinical guidance | NHS https://www.nhs.uk/conditions/alcohol-misuse/treatment/ |
| 24-72 hours | Withdrawal symptoms, if any, usually peak; seizures are most likely in the first 48 h. Danger signs: seizure, hallucinations, confusion, fever → emergency. | Clinical guidance | MedlinePlus https://medlineplus.gov/ency/article/000764.htm ; Drinkaware page (sec. 3.2) |
| ~1 week | Most people who had withdrawal feel better within a week. | Clinical guidance | Drinkaware https://www.drinkaware.co.uk/facts/health-effects-of-alcohol/general-health-effects/alcohol-withdrawal-symptoms |
| 2-3 weeks | A fatty liver can start to repair; regeneration "can be as quick as two to three weeks" for fatty liver. | Liver charity / NHS guidance | British Liver Trust via https://britishlivertrust.org.uk/information-and-support/liver-health-2/stages-of-liver-disease/fatty-liver/ ; NI Direct https://nidirect.gov.uk/node/10540 |
| 3-4 weeks | Low mood caused by drinking often lifts within several weeks to a month of not drinking. (Not true for every kind of depression: get help if it doesn't lift.) | Older clinical studies | Brown & Schuckit 1988, J Stud Alcohol 49:412-416; Brown et al. 1995 (via https://pmc.ncbi.nlm.nih.gov/articles/PMC3568166 ) [check] |
| 1 month | In moderate-heavy drinkers who stopped for a month (n=94, not randomized): systolic BP 136 → 125 mmHg (−6.6%), diastolic −6.3%, weight −1.5% (~1.6 kg), insulin resistance −25.9%, liver enzyme GGT −28.6%, total cholesterol −13.4%, cancer-linked growth factors down; no change in people who kept drinking. | Prospective cohort, BMJ Open 2018 | Mehta et al. https://pmc.ncbi.nlm.nih.gov/articles/PMC5942469 |
| 1 month | Dry January participants reported: better sleep 70-71%, more energy 66-67%, weight loss 54-58%, better skin 54%, saved money 86%. | Self-reported surveys | https://www.sussex.ac.uk/broadcast/read/47131 ; https://alcoholchange.org.uk/blog/dry-january-the-evidence |
| First weeks-months (sleep caveat) | Heavy drinkers often sleep badly at first after stopping; it can take weeks to months to settle. Normal, and a common relapse trigger: plan for it. | Reviews of clinical studies | Arnedt, Conroy & Brower review https://pmc.ncbi.nlm.nih.gov/articles/PMC2778757/ ; Brower 2001 |
| Ongoing (heavy drinkers) | Cutting a heavy intake (6+ drinks/day) by about half lowers blood pressure by ~5.5/4.0 mmHg on average; little BP effect below ~2 drinks/day. | Meta-analysis of 36 RCTs | Roerecke et al., Lancet Public Health 2017 https://pmc.ncbi.nlm.nih.gov/articles/PMC6118407 |
| 6 months | People who did a supported dry month still had lower AUDIT scores, better wellbeing and more confidence refusing drinks; drinking days fell from 4.3 to 3.3 per week. | Self-report cohort | de Visser 2018/2019 (links above) |
| Years | Risk of mouth cancer falls after stopping (about −19% up to 4 years, −23% at 5-9 years, −55% after 20 years vs continued drinking); oesophageal cancer risk also falls. Benefit builds slowly. | IARC Handbook vol. 20A (2023 working group) | https://www.iarc.who.int/faq/iarc-handbooks-of-cancer-prevention-volume-20a-reduction-or-cessation-of-alcohol-consumption ; percentages via secondary summary https://mdedge.com/fedprac/article/267732/preventive-care/does-eliminating-alcohol-intake-lower-cancer-risk [check exact numbers] |
| Always | There is no amount of alcohol that is risk-free for health; less is better. | WHO statement | https://www.who.int/europe/news/item/04-01-2023-no-level-of-alcohol-consumption-is-safe-for-our-health |

Claims to **avoid** (common in competitor apps, no good source found): exact day counts for "skin clears on day X", "liver fully healed in 30 days", "10 extra productive hours a week" (Tipple's claim), precise calories per drink without a source (if used, cite NIAAA Rethinking Drinking calorie calculator [check]).

---

## 8. Open items / unverified
- Reddit r/stopdrinking and r/dryalcoholics sentiment: not fetched (blocked). Worth a manual read before launch.
- Reframe total funding ($14M vs $27M) and the Jan 2022 "Series B": conflicting.
- Sunnyside $299 tier contents; Reframe tier differences (Access vs Silver).
- Vietnam MoH Decision 4946/QĐ-BYT primary text (unit definition and AUDIT cutoffs) not opened; figures come from Vietnamese news reports of MoH guidance.
- Monument current naltrexone total cost; Oar $50 consultation fee status.
- Dryy current availability.
- I Am Sober full onboarding sequence (Lazyweb gated).
- Witkiewitz effect sizes (PMID 30395350) not opened.
