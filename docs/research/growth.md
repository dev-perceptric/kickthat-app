# KickThat: growth, monetization and retention research

Researched 2026-12-18. Each claim has a source. Labels:
- **[claimed]**: the company or founder said it.
- **[estimated]**: a third-party tracker's estimate (Sensor Tower, AppGoblin, ScreensDesign, Adapty library and similar). These are often far apart.
- **[unverified]**: from one secondary source, a vendor blog or a competitor.

---

## 0. Biggest news first: QUITTR is gone

- QUITTR was removed from the App Store and Google Play by late October 2026. On 2026-11-20, co-founders Connor McLaren and Peter Adair announced it was shutting down because the founding team had split. Before that, 404 Media reported a database left open from July 2025 that exposed data on more than 600,000 users, about 100,000 of them minors. The data included masturbation frequency and written confessions. Some App Store reviews in April and May 2026 said lifetime purchases were not honored. Source: https://everaccountable.com/blog/quittr-shut-down-what-happened-and-what-to-use-instead (written by a competitor, **[unverified]**); https://404media.co/viral-quittr-porn-addiction-app-exposed-the-masturbation-habits-of-hundreds-of-thousands-of-users ; timeline also in https://asoitis.com/case-studies/quittr
- McLaren and Adair launched "Moment: Urge & Habit Control" (OTM App LLC). The same competitor blog says it costs $8.99/month or $49.99/year, gives former QUITTR users aged 18+ a free first year, keeps progress instead of "resetting to zero", and is US-only. **[unverified]**: my App Store search did not find the listing by that name.
- **What this means for KickThat:** the top quit-porn app has just left the market. Its roughly 1M monthly users, a Sensor Tower estimate cited by New York magazine via asoitis, are looking for a replacement right now. Two lessons:
  1. Privacy and security are part of the product in this category. Encrypt journals, store as little as possible, never put confessions in an open database, and get an outside security review before launch.
  2. Always honor lifetime purchases.

---

## 1. Competitor fact sheet

| App | Model, price (US unless stated) | Scale | Source |
|---|---|---|---|
| **QUITTR** (closed Nov 2026) | Hard paywall, no trial in the founders' account. A later teardown shows a 3-day trial on the yearly plan. $6.99/week or $29.99/year (Starter Story). Store listing range $9.99–$49.99. Lifetime offered at "80% off". | **[claimed]** $500K/month and 1.5M downloads (Slater, NY mag, March 2026); 2M users on the listing. **[estimated]** about 1M MAU (Sensor Tower). **[claimed]** 25% download-to-paid. 4.7★ from about 34K ratings. | https://asoitis.com/case-studies/quittr ; https://www.starterstory.com/quittr-breakdown ; https://onbo-hub.com/newsletter/the-20-year-old-who-took-an-app-to-1m-downloads-and-500kmonth-then-handed-the-ceo-seat-to-someone-else ; https://screensdesign.com/apps/quittr-quit-porn-now/ |
| **Opal** | Freemium (3 free blocks a day). $99.99/year with a 7-day trial, about $19.99/month, lifetime about $399. Family sharing. | **[claimed]** $5M ARR on a hard paywall, then $10M ARR and 1M+ DAU after moving to freemium. Download-to-paid fell from 20% to 9%. About two-thirds of DAU are students. 11 staff. | https://www.revenuecat.com/blog/growth/kenneth-schlenker-sub-club-podcast-2026 ; https://screensdesign.com/articles/opal-onboarding-paywall-analysis/ ; https://www.autonomous.ai/ourblog/opal-app-review |
| **I Am Sober** | Free core app. Sober Plus $9.99/month, $49.99/year (older price $39.99). Lifetime about $64.99 in some storefronts. | **[estimated]** 17.8M installs, 738K MAU (AppGoblin). 185,782 US ratings, 39% of all sobriety-app ratings. | https://appgoblin.info/apps/672904239 ; https://apps.apple.com/sb/app/id672904239 ; https://getrebuild.app/sobriety-app-statistics |
| **Reframe** | Hard paywall after a 27-step quiz. 7-day free trial or a 30-day paid trial. App Store tiers $13.99–$24.99/month and $59.99–$119.99/year; the website sells annual only. Upsells coaching and merchandise. | **[claimed]** 100K paying subscribers and $10M+ ARR (Fortune 2022, repeated 2026). **[estimated]** $226K–$450K/month (ScreensDesign, conflicting). | https://www.arr.club/reframe/reframe-hit-10m-arr-with-100k-users ; https://screensdesign.com/showcase/reframe-drink-less-thrive ; https://www.choosingtherapy.com/reframe-app-cost/ |
| **Sunnyside** | Web quiz funnel (get.sunnyside.co/private-quiz), 15-day free trial, about $99/year, SMS coaching, premium about $299. | **[claimed]** 425K "mindful drinkers" (landing page). 600K members per a dossier **[unverified]**. Raised $14.6M. | https://techcrunch.com/2023/11/15/mindful-drinking-app-sunnyside-lands-11-5m-to-launch-its-ai-powered-coach ; https://get.sunnyside.co/february ; https://www.choosingtherapy.com/sunnyside-app-review/ |
| **Smoke Free** | Freemium. Pro tiers up to $209.99 (lifetime-style). | **[estimated]** 7M installs, 329K MAU (AppGoblin). The UCL ASSET RCT found no benefit from offering the app: 6.8% vs 7.0% abstinence at 6 months. | https://appgoblin.info/apps/577767592 ; https://www.jmir.org/2024/1/e50963 |
| **Brainbuddy** | Mostly one-time purchases, $2.99–$99.99. Released 2013. | **[estimated]** $10K–$100K/month (sources differ about 5x); 1.4–1.8M installs. | https://screensdesign.com/apps/brainbuddy-quit-porn-now/ ; https://appgoblin.info/apps/726780077 ; https://apppricinglab.com/app/apple/726780077 |
| **Fortify** | $12/month, $89.99/year, Forever Access $199.99. Free tier. AI coach and panic button. | No reliable numbers. | https://adapty.io/paywall-library/fortify/ ; https://apps.apple.com/us/app/id1304648824 |
| **one sec** | Free for 1 app. Pro is annual, monthly or lifetime (€99.99 lifetime in Germany). | Peer-reviewed study (PNAS, 280 people): app opens fell 57% after 6 weeks, and 36% of open attempts were abandoned. | https://pmc.ncbi.nlm.nih.gov/articles/PMC9974409 ; https://apps.apple.com/de/app/one-sec-screen-time-focus/id1532875441?l=en-GB |
| **Finch** | Soft paywall with a trial. Finch Plus $39.99–$69.99/year or $5.99–$9.99/month. | **[estimated]** about 10M MAU, about $1M/month, 600K downloads/month. D1/D7 54%/37% (Duolingo 51%/35%). | https://www.deconstructoroffun.com/blog/x0hd2ssr80y5n7gv0w967pg7hwd7tl ; https://adapty.io/paywall-library/finch/ |
| **Rise** | $69.99/year (also $35.99), 7-day trial, annual only. Users ask for a monthly plan. | **[estimated]** about $100K/month (Adapty); $1–10M/year (Dealroom). | https://adapty.io/paywall-library/sleep-tracker ; https://dealroom.co/companies/rise-science/ |
| **Cal AI** | Hard-paywall flow with a 3-day trial on annual. $29.99/year; monthly costs more and has no trial. | **[claimed]** $40M in 12 months, 15M+ downloads. Acquired by MyFitnessPal (closed Dec 2025, announced Mar 2026). About $770K/month marketing spend (CNBC). | https://techcrunch.com/2026/03/02/myfitnesspal-has-acquired-cal-ai-the-viral-calorie-app-built-by-teens ; https://asoitis.com/case-studies/cal-ai ; https://superwall.com/case-studies/cal-ai |
| **Grounded** (quit weed) | IAP | **[estimated]** under $10K/month, about 350K iOS installs. The weed category is small and dated. | https://appgoblin.info/apps/1463294846 |

**Takeaways from the table**
- Revenue goes to apps with a quiz-led hard paywall and a strong brand: QUITTR, Reframe, Cal AI.
- Old free-first apps (I Am Sober, Smoke Free, Grounded, Brainbuddy) have huge installs but earn little.
- The weed and vape niches have no modern, well-funded leader.

---

## 2. Onboarding quiz funnel patterns

### 2.1 Benchmarks
- **Adapty State of Onboarding 2026** (https://adapty.io/state-of-onboarding/report/):
  - Health & Fitness median is **12 screens**, the longest of any category.
  - Completion is 65.1% in H&F, the lowest. Across categories it is 89.7% for 1–5 screens and 62.8% for 21+.
  - The first screen loses 10.2%. From screen 3 on, each screen loses 1.5% or less.
  - Paid subscriptions per open rise from 1.20% (1–5 screens) to 2.33% (21+ screens). Trial-to-paid rises from 19.7% to about 30%. Day-0 trial cancellations fall from 59.8% to 36–41%.
  - Revenue per open is $0.36 at 1–5 screens and $1.39 at 21+ screens. Adapty says this is correlation, not proof of cause.
  - 88% of top H&F apps personalize. About 70% show a "building your plan" screen. 54–62% show testimonials.
  - Personalization lifted ARPU by 13–35%.
  - 14 of 20 top apps put the first paywall at the end of onboarding. Only 9% of paywalls repeat the user's name, goal or date, which is an easy win.
- **Superwall** (Feb–May 2026, 40M+ paywall opens): multi-page onboarding paywalls converted at 12.41% vs 9.07% for single-page, a 37% lift. https://www.superwall.com/blog/new-postmulti-page-onboarding-paywalls-convert-37-better-than-single-page-heres-why
- **Cal AI** (Founderpath interview, https://founderpath.com/resources/zach-yadegari-cal-ai-onboarding-tests-and-influencer-marketing):
  - Adding questions that did not change the result still raised conversion.
  - Animating screens raised it again.
  - Moving sign-in to the end was "the biggest by far".
  - 20–25% of users started a trial or paid.
- **Counterpoint:** RevenueCat's Everlove test shortened the flow. Completion rose 8.6 points, but trial starts fell, so net conversion was flat. https://www.revenuecat.com/blog/growth/everlove-onboarding-experiment

### 2.2 QUITTR flow
Sources: https://asoitis.com/case-studies/quittr and https://screensdesign.com/apps/quittr-quit-porn-now/

1. Splash with 5-star social proof and a "Start Quiz" button. Optional social sign-in.
2. **10-question quiz** with a progress bar and a "Skip test" link on each screen. Questions:
   - gender, frequency, where you heard about QUITTR (attribution: Instagram, TikTok, X, Facebook, Google, Therapist)
   - escalation of content, age of first exposure, arousal difficulty
   - use under stress or boredom, money spent
   - then name and age
3. A loader ("calculating"), then the **dependence score**: "64% vs average 40%", with a "not a medical diagnosis" note. The asoitis teardown points out the arithmetic is wrong.
4. **Symptom checklist** (mental, physical, social, faith), then a "Reboot my brain" button.
5. 5–11 education slides (dopamine, relationships, recovery path), a press-logo slide, expert quotes and testimonials.
6. **"Your Path to Freedom" graph**: QUITTR's line rises while the "without" line falls with relapses. Then goal selection.
7. ATT prompt, referral code field, **rating prompt before any use**.
8. **Signature pad commitment**, then a "membership card" with a 0-day streak. The card also appears on screen 2 and on the paywall.
9. **Personalized quit date** (about 90 days out), then a notification prompt.
10. Sales page ("Become a QUITTR", "Purchase appears discreetly", "Cancel anytime"), then the plan sheet with annual pre-selected and lifetime offered.
11. On dismissal: one-time **"80% off" offer with a 5-minute countdown** and "9 spots remaining". This is scarcity copy that may break Apple's rules. Do not copy it.

Founders' account (https://onbo-hub.com/...):
- 12 steps, 99% completion, 25% download-to-paid.
- A trial was tested and dropped. They estimate revenue without the hard paywall would be about 1/25.
- They built the flow by screenshotting apps earning $5–6M/month and copying the common patterns.

### 2.3 Other flows
- **Cal AI** (https://asoitis.com/case-studies/cal-ai): 29 screens, 16 questions, 3 permission prompts.
  - Weight-trend chart ("Cal AI vs without a plan") early in the flow.
  - Health and notification priming mock-ups shown before the real system prompts.
  - Loader from 0 to 95%, then the plan reveal with numbers, then "Save your progress" sign-in, then the paywall.
  - Paywall order: "try for free, no payment due now", then a reminder promise, then "Start your 3-day FREE trial". Monthly has no trial.
- **Reframe** (https://screensdesign.com/showcase/reframe-drink-less-thrive): 27 steps.
  - Opens with university logos and research claims.
  - Shows a 9-week drinking projection chart and an "Analyzing your answers" loader.
  - Hard paywall with a 7-day free trial or a 30-day paid trial, plus a money-back badge.
  - After paying, the user picks between gradual reduction and quitting.
- **Opal** (https://screensdesign.com/articles/opal-onboarding-paywall-analysis/):
  - Asks for a daily screen-time estimate, then shows a long-term projection ("years of your life on the phone").
  - Screen Time permission warm-up, then the system sheet.
  - Paywall with a 7-day trial timeline, $99.99/year, family sharing.
  - Then app selection and a **test block**, so the user feels the product work right away.
- **Sunnyside**: a web quiz followed by a 15-day trial, and the first coaching text arrives by SMS. https://www.choosingtherapy.com/sunnyside-app-review/
- **Noom**, the quiz-funnel extreme: up to 113 screens, 10–15 minutes, a projected goal date, then the price. https://www.rocketshiphq.com/noom-quiz-paywall-funnel-replication/

### 2.4 Common building blocks (and whether to use them)
| Element | Who uses it | Keep for KickThat? |
|---|---|---|
| Quiz with a progress bar | everyone | Yes, 10–14 questions |
| Attribution question | QUITTR, Cal AI | Yes, it is free channel analytics |
| Score vs average, with a disclaimer | QUITTR, Unchaind | Yes, but compute it honestly (see 1.4.1) |
| Symptom checklist | QUITTR | Yes. It makes the pain concrete and feeds the plan. |
| Projection graph (with vs without) | QUITTR, Cal AI, Reframe, Opal | Yes. Label it "illustrative". |
| Plan-building loader | about 70% of H&F | Yes |
| Signature commitment | QUITTR | Yes. Cheap, and it fits the product. |
| Personalized quit date and plan | QUITTR, Cal AI, Noom | Yes, and repeat it on the paywall |
| Rating prompt before use | QUITTR | Optional. Apple bans forced reviews (3.2.2(x)), but a soft request is common. |
| Permission warm-ups | Cal AI, Opal | Yes: notifications, Screen Time |
| Sign-in at the end | Cal AI | Yes, or anonymous by default |
| Countdown and "spots left" scarcity | QUITTR | **No**: misleading-pricing risk (2.3.1(a), 3.1.2(a) bait-and-switch) |

---

## 3. Paywall benchmarks (Health & Fitness)

### RevenueCat State of Subscription Apps 2026
https://www.revenuecat.com/state-of-subscription-apps-2026/

- **Hard paywall vs freemium**
  - D35 download-to-paid: 10.7% median for hard paywalls (top quartile above 20%) vs 2.1% for freemium. In 2025 the hard-paywall figure was 12.1%.
  - Revenue per install: $2.32 vs $0.27 at D14, $3.09 vs $0.38 at D60.
  - Year-1 retention is about the same: 27% hard paywall, 28% freemium.
- **H&F trial-to-paid** median 37.7%, top quartile above 51.4%. The 2025 report gave 39.9%.
- **H&F download-to-trial** 6.9% at D30. **H&F download-to-paid** at D35 is 2.9% overall and 3.5% on iOS, the highest category.
- **H&F revenue per install** $0.48 at D14 and $0.66 at D60, the highest category. All-apps medians are $0.23 and $0.34. North America D60 is $0.55.
- **Trial length**
  - Trial-to-paid: 25.5% for 4 days or less, 37.4% for 5–9 days, 42.5% for 17–32 days.
  - Day-0 cancellations: 55.4% for 3-day trials, 39.8% for 7-day, 31.1% for 30-day.
- **Plan mix**
  - H&F revenue is about 59–68% annual (the report gives both numbers).
  - 60% of H&F paywalls show two plans. 70% scroll.
  - H&F has the highest offer usage at 14%.
- **Prices**
  - H&F typical: yearly about $39.94, monthly $9.99, weekly $4.99.
  - Across apps, the median yearly price rose from $31.60 to $34.80. The most common price points are $5/week, $10/month and $30/year.
- **Retention after 1 year**
  - Yearly 28%, monthly 8%, weekly 1.2%.
  - Active renewal rate: yearly 83.4%, monthly 39.2%; H&F yearly 86.4%.
  - Low-priced yearly plans keep 36% vs 23% for high-priced.
- **Refunds:** 2.5% median on hard paywalls, 2.9% on freemium. North America 3.4%.
- **Win-back within a year:** monthly 20%, weekly 9%, annual 5%. High-priced monthly plans reach 28.9%.
- **When annual subscribers churn:** 35% of first-year cancellations happen in month 1, and 9–14% in month 12.
- **Lifetime plans:** shown on 5–18% of paywalls, and make up 4–18% of plans sold.
- **AI apps:** 41% more revenue per payer, but they churn 30% faster (yearly retention 21.1% vs 30.7%).

### Adapty State of In-App Subscriptions 2026 (H&F)
https://adapty.io/blog/health-fitness-app-subscription-benchmarks/

- Weekly-with-trial funnel: install-to-trial 9.5%, trial-to-paid 42.2%, first renewal 67.7%.
- **86.1% of trials start on day 0**, so the onboarding paywall is where the money is.
- H&F has the highest one-year LTV per install, at a $1.21 median.
- Annual share of H&F revenue grew from 51% (2023) to 61% (2025).
- Renewal ladder across all categories: 59.2%, 45.1%, 37.1%, 31.6%, 27.6%.

### Discounts, exit offers, win-back
- **Cal AI** ran 123 experiments over 46 trigger points: transaction-abandon exit offers, a spin-the-wheel discount paywall, video paywalls, win-back for expired trials, lifecycle push and email paywalls, and lifetime upsells. Monthly revenue grew more than 3x in 10 months, and trial-to-paid improved 31%. Funnel: 87% see the paywall, 57% start a purchase, 63% of those complete. https://superwall.com/case-studies/cal-ai
- **Superwall transaction-abandon study** (August 2024, 18 apps, about 500K users):
  - Exit-offer users produced 17% of revenue.
  - Their refunds were 3.3% vs 6.8%.
  - **[unverified]**: reported second-hand by Airbridge. https://www.airbridge.io/en/blog/what-happens-after-user-rejects-paywall
- **Apple win-back offers** (iOS 18+, StoreKit 2) can appear in the App Store, inside the app and in Settings. https://www.revenuecat.com/blog/growth/guide-to-apple-win-back-offers
- **"Honest paywall" with trial timeline and reminder** (Blinkist): +23% trial starts or conversion and 55% fewer complaints. Sources disagree on which metric rose. https://www.revenuecat.com/blog/growth/how-top-apps-approach-paywalls.md
- **Opal's freemium pivot** (https://www.revenuecat.com/blog/growth/kenneth-schlenker-sub-club-podcast-2026):
  - Conversion fell from 20% to 9%, but DAU passed 1M and ARR doubled.
  - The free tier had to be good enough that a free user would recommend the app to a friend.
  - Three free blocks a day was the right amount.
- **Web checkout (US):**
  - Since May 2025, US apps may link out to web checkout.
  - In December 2025 the Ninth Circuit allowed Apple a "reasonable" fee, but no rate was set as of April 2026. Check the status before relying on it.
  - Sunnyside and Cal AI (Stripe test) use web funnels.
  - https://www.macrumors.com/2025/12/11/apple-app-store-fees-external-payment-links/ ; https://www.macrumors.com/2026/04/29/epic-games-wins-reversal-app-store-fee-battle/

---

## 4. Retention benchmarks and what moves them

### Baselines (definitions vary by source; compare with care)
- **Health & Fitness:** D1 about 20–27%, D7 about 7–10%, D30 about 3–5%.
  - https://uxcam.com/blog/mobile-app-retention-benchmarks/
  - https://www.businessofapps.com/data/health-fitness-app-benchmarks
  - https://www.braze.com/resources/articles/mobile-app-retention (D30 3.9% iOS)
  - https://www.adjust.com/blog/what-makes-a-good-retention-rate/ (D1 about 27%)
- **Meditation and wellness median (Adjust, Jan–Sep 2026):** D1 9.9%, D7 3.6%, D30 1.2%. https://www.adjust.com/blog/meditation-and-wellness-app-trends-2026/
- **Calm and Headspace D30 about 6–8%** **[estimated]**. Apptopia: Calm 7.65%, Headspace 8.34% (Google Play, January 2026). https://apptopia.com/blog/we-know-you-didnt-keep-your-new-years-resolutions/
- **Finch D1/D7 54%/37%** **[estimated]**. This is the top of the category, above Duolingo's 51%/35%.

### Mechanics with evidence
- **Streaks.** Duolingo:
  - Learners on a 7-day streak are 2.4x more likely to return the next day.
  - One streak experiment gave +3.3% D14 retention and +1% DAU.
  - Widget users "retain far better", even after controlling for commitment.
  - https://blog.duolingo.com/how-duolingo-streak-builds-habit ; https://blog.duolingo.com/widget-feature
  - For KickThat, use **pledge streaks and "time clean" that does not wipe to zero on a slip**. Moment's "doesn't reset to zero" shows where the category is heading.
- **Widgets and a pet.** Finch's pet lives in the widget and goes on adventures of about 6 hours that end with "Completed" states. The widget re-engages users without nagging. Daily self-care tasks earn energy, outfits and decor. https://www.deconstructoroffun.com/blog/x0hd2ssr80y5n7gv0w967pg7hwd7tl
- **Tactile rewards and brand.** Opal's gem cracks open at focus milestones. The CEO calls it costly and not directly tied to a metric, but it builds brand and retention.
- **Friction intervention.** one sec's study is the best evidence in this list: 57% fewer app opens over 6 weeks, a peer-reviewed RCT. It supports a "pause before you open" interception for doomscrolling.
- **Daily ritual.** I Am Sober's morning pledge and evening review, with the pledge streak on the Today screen. https://apps.apple.com/app/id672904239
- **Panic or urge button, community, AI coach.** QUITTR has a red panic button with breathing and relapse warnings, a forum, groups, leaderboard, an AI chat (Melius) with a daily limit, and a 30-day challenge. Fortify has an AI coach and panic button. Reframe has daily tasks, craving games and coaching.
- **Live Activities.** No published case study shows a retention lift. Vendors only suggest metrics to track. Treat Live Activities as a feature to test, not a proven lever. https://onesignal.com/blog/best-practices-for-using-live-activities-in-your-ios-app/
- **Habit triggers.** RevenueCat's AI-app retention study links external triggers (widgets, reminders) with retention; this is correlation. https://www.revenuecat.com/blog/growth/ai-app-retention-study
- **Free users as a growth loop.** Opal found free users, mostly students, drove word of mouth and led to Opal for Schools (B2B).

---

## 5. Marketing: how the winners grew

### QUITTR
Sources: https://onbo-hub.com/newsletter/the-20-year-old-who-took-an-app-to-1m-downloads-and-500kmonth-then-handed-the-ceo-seat-to-someone-else (newsletter, **[unverified]** where noted); https://asoitis.com/case-studies/quittr ; https://www.starterstory.com/quittr-breakdown

- Seeded r/NoFap by posting as users: about $2,500 before being banned for stealth marketing. Do not do this.
- A $3,000 Instagram post by a Christian creator returned about $37,000.
- Bought $30–50 "consultation calls" to get first contact with creators.
- Used a different angle for each niche:
  - faith: "betrayal of faith"
  - fitness: testosterone
  - self-improvement: performance
- Creator deals:
  - $2K–10K/month flat, or a CPM of $2–3 plus $500 per 500K views.
  - 20% paid upfront, view guarantees, and rights to reuse the video as an ad.
  - Jeremiah Jones (2M followers) on a $3 CPM got 9.9M views and drove $40K in a day and $100K in 65 hours **[unverified]**.
- Winning creator videos were rerun as Meta ads at about $40K/month and a 3–4x return **[unverified]**.
- Outreach was run by VAs from a Google Sheet. About 90% of revenue went back into marketing.
- The founder told his own story and got press: The Week, The Free Press, NY mag.

### Cal AI
Sources: https://founderpath.com/resources/zach-yadegari-cal-ai-onboarding-tests-and-influencer-marketing ; https://asoitis.com/case-studies/cal-ai ; https://www.starterstory.com/cal-ai-breakdown

- About 250 Instagram and TikTok creators on guaranteed fixed monthly retainers, with fees bounded by each creator's past views.
- Cal AI decides how the product appears in the video. The creator chooses the concept. The largest deal was 4 posts a month.
- Creator spend reached "mid six figures" a month. Influencers plateaued at about $2M/month, then spend moved to Meta and TikTok paid ads **[unverified]**.
- About $770K/month total marketing (CNBC, September 2025).
- The result was strong brand search: "cal ai" has popularity 68 and Cal AI ranks #1.

### Opal
- Ran "Olivia Unplugged", a creator-style persona account managed by Opal's social media manager: 8M views in 30 days, with installs tracked. https://www.milkkarten.net/p/creator-brand-olivia-unplugged-opal
- A viral user video became Opal's best ad. Free-tier word of mouth among students drove growth, which led to the B2B Opal for Schools. https://www.revenuecat.com/blog/growth/kenneth-schlenker-sub-club-podcast-2026

### Reframe
- Repositioning from "quit" to "cut back" was its first big growth driver. Partnerships with online communities brought the first few thousand subscribers. https://buttondown.com/candyblocks/archive/sauce-10-reframe/ **[unverified]**
- Cutting the price to about a third of launch price brought less committed users. Going back to the original price worked better. Same source.

### Faceless slideshow accounts
- TikTok photo-mode posts: a hook on slide 1, then proof or story slides, then one call to action. Run several niche accounts and post often.
- Public evidence for this tactic is thin. Playkit's Couple Joy case claims "2M+ views, 200+ videos", but details are paywalled. https://playkit.substack.com/p/couple-joy-faceless-slideshow-growth ; https://stormy.ai/blog/tiktok-app-marketing-ugc-faceless-viral-hooks **[unverified]**

### Platform risk
- TikTok ad policy bans sexual content and imagery. Paid ads for quit-porn need clean, non-sexual creative. Organic creator content is the main route.
- https://ads.tiktok.com/help/article/tiktok-ads-policy-adult-content

### ASO
US App Store, Astro data via asoitis, checked 2026-10-06; popularity on a 5–100 scale.

- **US App Store searches for "quit porn", "porn blocker", "porn addiction" and "stop porn" all returned no apps.** Apple seems to suppress porn-related queries. **Do not build ASO on the word "porn".**
- Euphemism terms that rank:

  | Keyword | Popularity | Difficulty | QUITTR rank |
  |---|---|---|---|
  | nofap | 26 | 39 | #1 |
  | dopamine detox | 20 | 17 | not in top 50 (open gap) |
  | self control | 17 | 44 | #2 |
  | quit | 8 | 62 | #2 |
  | addiction recovery | 5 | 55 | #4 |
  | habit tracker | 67 | 70 | not in top 50 |

- **No popularity data found** for "quit weed", "stop drinking", "quit vaping" or "screen time". Look them up in Astro, AppFigures or AppTweak before launch.
- Competitor titles are a guide to wording:
  - "Grounded: Quit Weed Smoking"
  - "Reframe: Drink Less & Thrive"
  - "Sunnyside: Drink Less Alcohol"
  - "Opal: Screen Time Control"
  - "I Am Sober"
- **Apple Search Ads, Health & Fitness, US:** CPT about $1.59–$1.68 and CPI about $3.77 (AppTweak 2025, about 2,800 advertisers). Across all categories, CPA is $2.51 (MobileAction) to $3.76 (SplitMetrics). https://www.apptweak.com/aso-blog/apple-ads-benchmarks ; https://splitmetrics.com/blog/apple-search-ads-cost
  - Rough unit economics: at a $3.77 CPI and H&F D60 revenue per install of $0.55–$0.66, Search Ads only pay back with a hard-paywall flow. Hard-paywall D60 revenue per install is $3.09 across categories.

---

## 6. App Store and legal rules for this category

Main source: Apple's guidelines, https://developer.apple.com/app-store/review/guidelines/

- **1.1.4 Pornographic material:** banned. The app must never show or link to explicit content, including blocked-site previews.
- **Metadata (2.3.7, 2.3.8):**
  - Metadata must suit all ages, including screenshots and in-app purchase images.
  - No unverifiable claims in subtitles.
  - A quit-porn app was rejected in February 2026 for "Quit Porn" in its marketing titles and screenshot text. The thread has no resolution. https://developer.apple.com/forums/thread/817067
  - **Use "urges", "NoFap", "dopamine", "self-control" or "habit" in metadata.** The QUITTR listing used "Break Free Now" and "Become your best self again".
- **1.4.1 Medical:**
  - Medical apps get more scrutiny, and accuracy claims need disclosed data and methods.
  - Remind users to consult a doctor.
  - Present dependence scores as self-assessments, "not a medical diagnosis" (QUITTR did this).
  - Alcohol withdrawal can be dangerous. Add a "talk to a doctor if you drink heavily daily" safety screen and crisis links.
  - Avoid cure claims. The Smoke Free RCT showed that simply offering an app may not improve quit rates.
- **1.4.3 Tobacco, vape, drugs, alcohol:** content must never encourage use. Cessation is fine.
- **Age rating** (new system from July 2025: 4+, 9+, 13+, 16+, 18+):
  - The questionnaire now covers medical and wellness topics. Frequent references to alcohol, tobacco or drugs push an app to 16+ or 18+. https://developer.apple.com/help/app-store-connect/reference/age-ratings ; https://techcrunch.com/2025/07/25/apple-broadens-app-stores-age-rating-system
  - QUITTR and I Am Sober carried 17+.
  - **Recommendation:** rate KickThat **18+**. The porn topic, the minors-data liability (see QUITTR) and state laws all point that way.
- **State age laws:** Texas SB2420 and similar laws in Utah and Louisiana (2026) use the Declared Age Range API. Its enforcement status has changed back and forth, so check before launch. https://developer.apple.com/news/?id=btkirlj8 ; https://www.macrumors.com/2025/11/04/ios-26-2-texas-age-verification-law/
- **3.1.2 Subscriptions:**
  - Describe clearly what the user gets for the price.
  - Trials are configured in App Store Connect.
  - Bait-and-switch gets an app removed.
  - The Schedule 2 disclosures (price, period, auto-renew, how to cancel) must be on the paywall, with Terms and Privacy links.
- **Pricing honesty (2.3.1(a) and the Section 3 intro):** a "false price" or "irrationally high prices" can lead to removal. Fake strike-through prices ($449.99 shown "80% off"), countdown timers and "9 spots left" are risky.
- **Users must not be forced** to rate, enable notifications or tracking (5.1.2(i), 3.2.2(x)), or grant data access, in order to use paid features (5.1.1(ii)).
- **5.1.1 Privacy:**
  - A privacy policy is required, both in the app and in App Store Connect.
  - Collect only the data the app needs.
  - If the app has accounts, it must offer account deletion in the app.
- **5.1.3 Health data:** HealthKit data may not be used for marketing or advertising, and personal health information may not be stored in iCloud.
- **Screen Time API (FamilyControls):**
  - Blocking needs the Family Controls entitlement, which Apple must approve; request the distribution entitlement early.
  - **[unverified]**: from general knowledge, not checked in this pass. Confirm on Apple's developer site.

---

## 7. Recommended onboarding, paywall, pricing, retention and launch plan for KickThat

### 7.1 Onboarding (target about 25 screens, about 2.5 minutes, at least 65% completion)
1. **Welcome**: one line of promise, rating proof after launch, and "Start assessment".
2. **Pick your habits** (multi-select): porn, weed, alcohol, vaping or smoking, doomscrolling. This drives every later screen.
3. **Attribution**: "Where did you hear about us?" Include TikTok, Instagram, YouTube, friend, App Store and Reddit.
4. **8–12 questions for the main habit**. Each habit gets its own set, adapted from AUDIT-C (alcohol), CUDIT-R (weed) and the Fagerström test (nicotine) for credibility. Include:
   - frequency, triggers (stress, boredom, night, social), money spent, failed attempts
   - age and name
   - one "why now" free-choice question
5. **Loader**, then **Score screen**: "Your dependence: 62/100, higher than 71% of people who took this". Compute it honestly from the answers, and add "self-assessment, not a diagnosis".
6. **Cost screen**: money and hours lost per year, from their own answers. This is Opal's "years of your life" move, and it suits every habit.
7. **Symptom checklist**: sleep, focus, anxiety, motivation, relationships, then "Here's what changes".
8. **Two or three education slides** on dopamine and the recovery timeline per habit. Cite real sources, no celebrity quotes.
9. **Projection graph**: "With KickThat vs alone". Label it "illustrative".
10. **Goals and quit date**: a default quit date in 90 days, with the option of quitting now or tapering (Reframe's gradual choice).
11. **Permission warm-ups**:
    - notifications, framed as "urge-time check-ins"
    - Screen Time, if porn or doomscrolling was picked; do a test block after the paywall, like Opal
12. **Commitment signature** with the date: "I, Name, commit to…". Then the user's **personal plan card** showing name, habit, quit date, first 3 daily actions and a 0-day streak. Bring the card back on the paywall.
13. **Optional account** ("Save your progress", Apple sign-in), then the paywall. Keep the account optional and anonymous by default, for privacy.

### 7.2 Paywall
- **Model: hard paywall after onboarding, plus a thin free safety layer.**
  - Hard paywalls win on revenue per install (RevenueCat: 10.7% vs 2.1% download-to-paid). QUITTR claims 25%.
  - The free layer, with the urge button and a basic counter, covers ethics and reviews and keeps the app approvable.
  - Test a freemium arm later, following Opal: one free block a day plus the counter. Do it once organic volume justifies it.
- **Screens**:
  1. A personalized hero ("Name, your plan to quit weed by Mar 18") and 3 outcome bullets.
  2. Testimonials.
  3. A Blinkist-style **trial timeline**: today, reminder on day 2, charge on day 3.
  4. Plans, with full Schedule 2 disclosure, Restore, Terms and Privacy.
- **Plans** (H&F medians are about $39.94/year, $9.99/month and $4.99/week):
  - **Annual $49.99 with a 3-day free trial** (pre-selected; shown as about $0.96/week).
  - **Monthly $12.99, no trial.**
  - **Lifetime $99.99** as an upsell after purchase or an exit offer.
  - This sits between QUITTR ($29.99) and Reframe or Opal ($99.99).
  - Test a 7-day trial: 5–9 day trials convert better (37.4% vs 25.5%), but 3 days is the H&F norm for impulse buyers.
- **Exit offer** on close or abandoned purchase:
  - A one-time 40–50% off annual, about $24.99–$29.99, with no fake countdown or fake scarcity.
  - Then a **free safety layer** so nobody hits a dead end.
- **Later trigger points** (Cal AI style):
  - blocker limits, more than 1 habit, AI coach message limits
  - day-7 and day-30 milestone upsells, the lifetime upsell
  - win-back via Apple win-back offers (iOS 18+) and email
- **Web funnel** (US):
  - TikTok bio link → web quiz → Stripe annual → app login (Sunnyside, Cal AI test).
  - Check the Apple link-out fee ruling first.
  - Keep in-app purchase as the default.
- **Tooling:** RevenueCat or Superwall for paywall A/B tests from day 1. Aim for about 4–5 tests a month, as Cal AI did.

### 7.3 Pricing math (Beta check)
- At a hard-paywall D35 download-to-paid of about 10% and about $40 net annual (after Apple's 15% small-business cut), each 1,000 installs gives about 100 payers, or about $4,000.
- That is $4.00 per install, against Search Ads CPI of about $3.77 and creator CPMs of $2–3. It works only if the funnel reaches category top-quartile numbers. **check** with real cohort data by week 4.

### 7.4 Retention system (target D1 at least 45%, D7 at least 25%, D30 at least 12%)
1. **Daily pledge (morning) and review (night)** with a pledge streak (I Am Sober). One tap, available as a widget and a notification action.
2. **"Clean time" that survives slips.** Show total clean days and the current streak. A slip opens a kind, no-shame recovery flow (Moment's "doesn't reset to zero"). A streak freeze ("shield") is earned weekly.
3. **Urge button** (QUITTR, Fortify):
   - 60-second breathing, an "urge surfing" timer, a reasons-to-quit card with their own signature, then call a buddy.
   - Log the trigger afterwards.
4. **Interceptor for doomscrolling and porn**: a one sec-style pause shield on chosen apps and sites through FamilyControls. This feature has the strongest evidence (57% fewer opens).
5. **Companion pet** (Finch): a small creature that grows with clean days and pledges.
   - It lives in the **home and lock screen widget** and goes on timed "recovery quests" that finish in a few hours, which brings users back.
   - Cosmetics are earned, not bought, at launch.
6. **Milestone rewards and share cards** (Opal gem, Duolingo-style celebrations): 1, 3, 7, 14, 30, 90 and 365 days, each with an anonymous share image. This feeds TikTok growth.
7. **Live Activity** during an urge session or a 24-hour challenge. Treat it as a test.
8. **Money and health dashboard** per habit: dollars saved, "lungs, sleep, focus" recovery timeline.
9. **Community, private by default**: anonymous accountability pods of 5 people, moderated. No public forum at launch, to limit moderation and minors-safety risk.
10. **AI coach** with a daily cap on the free tier and unlimited on paid. Add guardrails and crisis escalation. Note AI apps churn 30% faster (RevenueCat), so the coach must lead to real actions.
11. **Notifications** timed to the user's trigger hours from the quiz. At most 2 a day. The widget does the passive re-engagement.

### 7.5 Launch plan (12 weeks)
- **Weeks 0–2 (pre-launch)**
  - Build in public as a founder: the "why I built KickThat" story.
  - Collect a waitlist on a web quiz.
  - Start 3 faceless slideshow accounts, one each for porn/NoFap, weed and alcohol/sober-curious. Post 2–3 a day.
  - Lock ASO metadata with no "porn" in the title or screenshots. Suggested:
    - Title: **"KickThat: Quit Bad Habits"**
    - Subtitle: **"Urges, weed, drinking, scrolling"**
    - Keywords: nofap, dopamine detox, self control, quit weed, sober, stop drinking, quit vaping, screen time, urge, streak
  - Rate it 18+ and get an outside privacy and security review.
- **Weeks 2–4 (launch)**
  - Pitch "QUITTR is gone; here's a privacy-first replacement". Say "end-to-end private journal" and "no data sold" on page 1 of the store listing.
  - Go after the NoFap, sober-curious and quit-weed communities **openly**, as the founder. No stealth posting.
- **Weeks 3–8 (creators)**
  - Run QUITTR- and Cal AI-style deals with 20–40 micro-creators (50K–500K followers) in faith, fitness, self-improvement, sober-curious and stoner-to-sober niches.
  - Pay a $2–3 CPM plus bonus, with a view guarantee and ad reuse rights. Budget about $5–15K/month, **check**.
  - Track every creator through the attribution question and a promo code.
- **Weeks 6–12 (paid)**
  - Rerun winning creator videos as Spark Ads (TikTok) and on Meta.
  - Start Apple Search Ads on brand and euphemism terms (about $1.6 CPT).
  - Keep porn-recovery creatives non-sexual for TikTok policy.
- **Always on**
  - Paywall A/B tests on the onboarding paywall, exit offer, trial length and lifetime price.
  - Watch cohort D1/D7/D30, trial-to-paid against the 37.7% H&F median, and refunds below 3%.
- **Later**
  - A freemium arm test (Opal).
  - "KickThat for Schools/Teams" B2B, following Opal for Schools.
  - Android after iOS product-market fit (QUITTR and Cal AI went iOS-first).

### 7.6 Running cost of this plan (monthly; "check" = not confirmed)
- RevenueCat: free up to $2.5K monthly tracked revenue, then 1% (**check**). Superwall has a similar free tier (**check**).
- Apple Search Ads test budget: $1–3K.
- Creators: $5–15K, scaled only on attributed ROAS above 1.5x by D30.
- Astro or AppFigures ASO tool: about $10–50 (**check**).
- Security review, one-off: $2–5K (**check**).
