# Porn recovery app category: deep research for KickThat

Researched 2026-12-18. Every claim has a source URL. Labels:
- **[store]**: read from the live US App Store listing during this research (Dec 2026).
- **[claimed]**: the company or founder said it.
- **[estimate]**: third-party tracker (screensdesign, appgoblin, Adapty, Onbo Hub). These sites often show two figures that disagree on the same page, so treat them as rough.
- **[vendor]**: written by a competing app maker, so it is biased.
- **[unverified]**: one source only, or I could not open the primary source.

---

## 1. What happened in 2026 (read this first)

1. **QUITTR, the category leader, is gone.** On 2026-03-10, 404 Media reported that QUITTR exposed intimate data (age, how often users masturbate, how porn made them feel, written confessions) of "hundreds of thousands" of users, many of them minors. Secondary coverage gives ~600,000 users and ~100,000 minors. The cause was a misconfigured Google Firebase: anyone could become an "authenticated" user and then read and write the whole database. Researchers had warned the company since July 2025. The founder first denied it.
   - https://www.404media.co/multiple-hackers-warned-anti-porn-app-quittr-about-security-issue-for-months/ (primary, 2026-04-06)
   - https://ground.news/article/quittr-exposed-intimate-data-from-more-than-600-000-users-and-denied-failure-for-months (600k / 100k minors)
   - https://www.uniladtech.com/news/tech-news/adult-video-recovery-app-leaks-sensitive-data-users-332272-20260311
2. **Timeline after the leak** (from a competitor's page [vendor], checked against others):
   - Late Sep 2026: users on r/quittr said the in-app community had gone while billing continued.
   - 2026-10-31: App Store and Google Play listings went dead (rating had been 4.7 from about 34,000 ratings).
   - 2026-11-20: Connor McLaren and Peter Adair posted "Why Quittr Shut Down". The official reason was that the founding team broke up. A version quoted by Monke Reset also says "our database was misconfigured and left user data exposed".
   - 2026-11-24: a different seller published a copycat "QUITTR" app.
   - Sources: https://getsever.com/what-happened-to-quittr/ [vendor], https://monkereset.com/blog/quittr-alternative [vendor], https://www.ownthemoment.app/why-quittr-shut-down
3. **The founders relaunched as "Moment"** (OTM App LLC). It has no streaks, no "addiction" language, no community, and focuses on the moment an urge hits. QUITTR users got a free first year with code QUITTR2026, then $49.99/yr. Its rating is reportedly **1.7 from 34 US ratings** [vendor, unverified]. QUITTR data does not transfer.
   - https://www.ownthemoment.app/why-quittr-shut-down, https://monkereset.com/blog/quittr-alternative
4. **The market is flooded with clones.** A search finds dozens of near-identical "QUIT PORN NOW" apps: SINNR, RESOLVE, CLARITY, UNSHAKEN, Unhook, RewireBuddy, Pledge AI, Emerge, LIBERATE, STOPPA, Suber, QuitGoonr and others. Apple tightened Guideline 4.3(b) (spam / saturated categories) on 9 June 2026: it can now remove apps that "do not attract customers".
   - https://www.appaloma.com/research/guideline-4-3-spam-rejection, https://appsium.io/rejections/guideline-4-3-spam
5. **The new leaders by ratings volume are faith-based and AI-first.** Unchaind has **56K ratings** [store], Brainbuddy 26K, Seed 6.5K and Relay 3.6K.

---

## 2. App by app

### QUITTR (Quittr LLC). Dead since Oct 31, 2026

**Founders and money**
- Alex Slater, who built the app in 10 days, and Connor McLaren; Peter Adair is later named as co-founder. Launched August 2024 with $3,000 of influencer spend. https://asoitis.com/case-studies/quittr
- Figures from founders and press:
  - Over $500k/month [claimed] (Slater to New York magazine, Mar 2026).
  - 1.5M downloads [claimed].
  - About 1M MAU [estimate, Sensor Tower via New York magazine]. https://asoitis.com/case-studies/quittr
  - About 100,000 paid users and about $3M revenue in its first year [claimed]. https://theweek.com/health/the-app-tackling-porn-addiction
  - "41% of users maintain abstinence after one year" [claimed, not verified]. https://theweek.com/health/the-app-tackling-porn-addiction
  - About $350k/mo and about 50k installs/mo [estimate]. https://screensdesign.com/showcase/quittr-quit-porn-now
- "~85% don't convert on the initial paywall"; the plan was to collect emails and send discounts [claimed, via Starter Story's automated summary]. https://www.starterstory.com/businesses/quittr/growth-channels

**Features**
- **Panic button:** opens the front camera to show your own face with "You're better than this. Look at yourself.", vibrates, lists the side effects of relapse, and offers options to log the urge or deal with it. Press called it guilt- or shame-based. https://www.dazeddigital.com/life-culture/article/70018/1/quitting-porn-addiction-self-improvement-young-men-quittr-app, https://screensdesign.com/showcase/quittr-quit-porn-now
- **Streak dashboard** with a growing "Seed", later the Life Tree.
- **30-day challenge ring** that fills as daily tasks are done; 30-day reset program previewed on the paywall as Day 0–7.
- **Melius AI therapist,** 24/7 with a daily message limit.
- **Community forum** with posts, comments and upvotes. This grew out of a chat feature and was credited with retention.
- **Daily pledge, mindfulness exercises, goal choice** (relationships, energy, sex life).
- **Screen Time blocker.**
- Sources: https://screensdesign.com/showcase/quittr-quit-porn-now, https://theweek.com/health/the-app-tackling-porn-addiction, https://www.starterstory.com/businesses/quittr/growth-channels

**Onboarding.** Three teardowns count 35+, 40 or 45 screens.
- **Screen order** (Onbo Hub, 45 screens):
  - 1–3: welcome
  - 4–14: questions
  - 15: analyzing
  - 16: personal result
  - 18–28: benefit slides
  - 29: social proof
  - 33: rating request
  - 35: second result
  - 36–39: paywall
  - 40–41: feature tour
  - 42–45: more paywall
  - https://onbo-hub.com/apps/quittr
- **Quiz:** 10 numbered questions, each with "Skip test". The only questions confirmed verbatim are:
  - Q2: "How often do you typically view pornography?"
  - Q3: "Where did you hear about us?" (Instagram / TikTok / X / Facebook / Google / Therapist)
  - A gender question.
  - Sources: https://asoitis.com/case-studies/quittr, https://screensdesign.com/showcase/quittr-quit-porn-now. **The other 7 question texts are not public in any teardown I found.**
- **Name and age** after the quiz.
- **Results screen:** "Analysis Complete". The tester scored 64% against a 40% average, labeled "64% higher dependence on porn" (the math is wrong: it is 60%), with "not a medical diagnosis" in small print.
- **Symptom checklist** in four groups (mental, physical, social, faith), with a "Reboot my brain" button.
- **11 education slides,** such as "Porn is a drug" and "Porn shatters sex drive".
- **Authority:** a "2,000,000 users" screen with Forbes, Tech Times and LA Weekly logos, plus quotes from Andrew Huberman and Steven Bartlett, who are not shown as endorsers.
- **Commitment:**
  - A membership card showing "Active streak 0 days" before the quiz.
  - A personal quit date.
  - A **signature-pad pledge** with clear and finish buttons.
- **Permission asks:** ATT, an App Store rating request before any real use, and notifications.
- Sources: https://asoitis.com/case-studies/quittr, https://screensdesign.com/showcase/quittr-quit-porn-now

**Paywall.** Hard paywall, built with Superwall.
- One teardown saw no trial. Another saw this sequence:
  1. A one-time 80% discount with a 5-minute countdown.
  2. A full paywall.
  3. A 3-day trial.
- "60% off · 9 spots remaining" fake scarcity, then 92% off if the user cancels payment.
- "Purchase appears Discretely."
- **US prices:** $9.99–$14.99/mo, $19.99–$29.99/yr (about $30/yr per New York magazine), $49.99 lifetime. Some teardowns list $12.99/mo and $39.99/yr.
- Sources: https://asoitis.com/case-studies/quittr, https://onbo-hub.com/apps/quittr, https://www.obex.so/blog/best-porn-addiction-apps [vendor]

**Marketing**
- **Influencers:** Christian life coaches, gym creators, and a Christian TikToker with 700k+ followers.
- **Creator pay:** about $1,000/month retainer for 4 videos, with tests of $1–2 per 1,000 views. "The key is volume."
- **Other channels:** a "Join UGC Army" page, referral codes that pay per use, daily organic Reddit posts, and paid ads started late.
- **Reviews:** requested during onboarding, at about 1% of users.
- **Search:** ranked #1 for "nofap".
- Sources: https://www.starterstory.com/businesses/quittr/growth-channels, https://www.dazeddigital.com/life-culture/article/70018/1/quitting-porn-addiction-self-improvement-young-men-quittr-app, https://asoitis.com/case-studies/quittr

**Complaints**
- A lifetime purchase charged again after reinstalling, or never unlocked.
- Random streak resets and crashes.
- A price too high for teenagers. Many users are under 18, while the app called its purchase "discreet".
- The panic button felt shaming.
- No research behind the method: when asked, Slater said the team was still working on the "legitimising stuff".
- Sources: https://www.dazeddigital.com/life-culture/article/70018/1/quitting-porn-addiction-self-improvement-young-men-quittr-app, App Store review excerpts via search (https://apps.apple.com/us/app/id6532588521, now dead) [unverified, secondhand].

**Loved most:** the community ("really felt like a community"), the polished feel and the panic button. https://monkereset.com/blog/quittr-alternative [vendor]

---

### Brainbuddy (AppStudio Australia). The oldest leader, since 2013

**Store data:** **4.7★, 26K ratings** [store]. https://apps.apple.com/us/app/brainbuddy-quit-porn-now/id726780077

**Features**
- 100-day education program, also shown as a "12-week rewiring" graph.
- Daily check-ins with "victory days".
- Separate tracking for porn and for masturbation.
- CBT "rewiring" exercises and meditations, including an elephant one.
- "Thought Control" game and visualization videos.
- Life Tree.
- Today and Optional task lists.
- Shareable progress card.
- Small teams, team chat and leaderboards.
- Content blocker and web filter.
- Paid side courses (self-control, anxiety, confidence) at $7.99 each.
- Sources: https://screensdesign.com/showcase/brainbuddy-quit-porn-now, https://apps.apple.com/us/app/brainbuddy-quit-porn-now/id726780077

**Onboarding:** 95 steps.
- Quiz questions include the age you first saw porn (4 ranges, with skip).
- A goal-commitment screen with a signature and a "Commit myself" button.
- An older version gave a "62% likelihood of addiction" score even for mild answers. https://melmagazine.com/en-us/story/porn-addiction-apps-brainbuddy-fortify

**Paywall:** hard paywall with a 7-day trial; everything needs Premium after onboarding.
- In-app purchases: $2.99 weekly, $12.99 monthly, $37.99 quarterly, $59.99 and $99.99 yearly-type plans [store].
- Revenue: about $150k/mo and about 10k installs/mo [estimate]. https://screensdesign.com/showcase/brainbuddy-quit-porn-now

**Complaints:** stale updates, no lessons on what to do after a relapse, a streak that resets when you check in late, a wrong streak count, a buggy chat, the price, and a "rewire your brain" message that feels overblown. https://apps.apple.com/us/app/brainbuddy-quit-porn-now/id726780077, https://www.obex.so/blog/best-porn-addiction-apps [vendor]

**Loved:** the clear daily structure, the team challenges and the tree.

---

### Fortify ("Fortify – Find Freedom", Impact Collective LLC)

**Store data:** **4.7★, 3.2K ratings**; latest version 2026.11.07 [store]. https://apps.apple.com/us/app/fortify-quit-porn-for-good/id1304648824

Not to be confused with a clone, "Fortify: Quit Porn Addiction" (id6739021562).

**Features**
- Personal assessment that shapes the videos and challenges.
- Daily check-ins that feed "Personalized Insights", with correlation charts between triggers and mood.
- Journaling, goals, allies and community forums.
- **AI coaching.**
- **Video calls with Lifestyle Specialists** and teletherapy.
- Live webinars and coach sessions.
- No blocker.
- Sources: [store], https://www.obex.so/blog/best-porn-addiction-apps [vendor]

**Paywall: soft.** There is a real free tier.
- $12/mo, $89.99/yr or $199.99 lifetime [store].
- The website says $12/mo or $120/yr.
- Revenue: under $1k/mo [estimate, Adapty, likely stale]. https://adapty.io/paywall-library/fortify/

**Complaints:** you cannot edit a post, the daily discussion question repeats, and the redesign hurt usability. **Loved:** the depth of education and the reflection tools. A reviewer wrote that the app is "a module for learning", not a substitute for in-person community.

---

### Relay (Relay Health Inc, Provo, Utah). Group-based

**Store data:** **4.9★, 3.6K ratings** [store]. https://apps.apple.com/us/app/relay-improve-together/id1569873335

**Company:** founder Chandler Rogers, CTO Jace Kendrick. Raised about $500k [estimate, CB Insights]. https://www.cbinsights.com/company/relay-2, https://www.deseret.com/family/2025/12/07/pornography-gen-z-ai-internet/

**Features**
- **Program:** a 16-week therapist-built program of daily video lessons. https://www.choosingtherapy.com/recommends/relay-porn/
- **Team:** matched into a small anonymous group (7–8 people), separated by gender, with chat and optional weekly Zoom meetings.
- **Plan review:** a 15-minute plan-review call in week 1.
- **"Recovery Zone":** daily check-ins on three goals: Abstinence, Boundaries and Self Care.
- **Red flag:** alerts your team when you are struggling.
- **Urge log:** with an option to alert the team.
- **Heart Flex:** a breathing or prayer regulation tool.
- **Team progress dashboard.**
- **30-day guest pass** for referrals.
- **Relay Shield:** a separate free blocker app that can alert a supporter.
- Sources: https://screensdesign.com/showcase/relay-quit-lust-addiction, https://monkereset.com/blog/quittr-alternative

**Onboarding:** 38 steps.
- Founder welcome video.
- Quiz with testimonials placed between questions.
- Option for a **faith-based approach**.
- Name entry and sign-up.
- "Loading your program".
- Write and **share an intro message to your team**.

**Paywall:** hard paywall with a 7-day trial, then **$149/yr**, shown as a monthly figure, with a guarantee.
- Other in-app purchases: $11.99/mo, $22.99/mo (higher tier), $44.99 for 6 months, $299/yr (higher tier) [store].
- Revenue: about $44k/mo [estimate, conflicting]. https://screensdesign.com/showcase/relay-quit-lust-addiction
- A Relay co-founder offered QUITTR refugees a $1 entry on r/quittr [unverified]. https://monkereset.com/blog/quittr-alternative

**Loved:** the weekly meetings ("the most impactful part"), real human connection and an active team. **Complaint:** reviewers say it does not replace therapy, and it costs the most.

---

### Unchaind (Rocapine). The biggest new leader, launched Feb 2025

**Store data:** **4.8★, 56K ratings**, #95 in Health & Fitness, rated 16+ [store]. https://apps.apple.com/app/id6741046019

**Features**
- AI Bible chat companion, 24/7.
- Daily check-ins and milestone calendar.
- Built-in accountability system.
- Scripture prayers and audio prayers.
- Home Screen widget.
- Sharing through the share sheet.
- Group chats and direct messages (added 14 Dec 2026).
- Screen Time app and site blocking on the "Max" tier.

**Onboarding:** 33 chapters (73 screens). https://screensdesign.com/discover/apps/unchaind-quit-porn-with-faith/
- **12 quiz questions, the only full list found in the category:**
  1. How often you view porn
  2. Age of first exposure
  3. Whether use is trending up or down
  4. Current age
  5. Arousal dependency
  6. Using porn to cope with emotions
  7. Gender
  8. Struggle with sin
  9. Relationship with faith
  10. Denomination
  11. How hard temptation is
  12. Turning away from God
- **Other steps:** an ATT warm-up, a "where did you hear about us" survey, first name and a symptom picker.
- **Commitment:** **5 pledges, each "Press & Hold to Commit"**, with "Pledge X/5 Done" progress.

**Paywall:** hard paywall with weekly, monthly and quarterly options (quarterly pre-selected), a countdown timer, a "best offer" badge, testimonials and an FAQ.
- $3.99 weekly (Max), $14.99–17.99 monthly, $49.99 yearly, and several "PRO" prices from $6.99 to $39.99 [store].
- Revenue: $189k and 83k installs [estimate, period not stated]. https://screensdesign.com/discover/apps/unchaind-quit-porn-with-faith/

**Complaints:** paying for a faith app ("money trap"), teens who cannot pay, a pushy AI, and paywall copy that "came across as if it was trying to make me feel bad". The developer admitted the copy was poor. https://apps.apple.com/app/id6741046019

---

### Seed (MindGarden / Nara Capital)

**Store data:** **4.7★, 6.5K ratings**, rated 18+ [store]. https://apps.apple.com/app/id6636516894

**Features**
- 3D orb that evolves with your streak.
- Levels and achievements.
- AI coach "Luma".
- Hypnosis audio and breathwork.
- Community.
- Content blocker and Urge Tool (added in v2.8.4).
- 8 languages.

**Prices:** from $4.99 weekly, $12.99 monthly, $39.99–49.99 yearly [store].

**Complaints:** "a paywall so you can't even get help if you truly needed it" and no free version. Minors leave reviews despite the 18+ rating; one review mentions suicidal thoughts. This category needs crisis routing.

---

### Remojo (UK; TechCrunch-covered seed round in 2021)

- **What it does:** blocks porn on all your devices (porn filter plus "grey-area" sites and social media), tracks your streak, and offers mindset courses with experts.
- **Plans:** a "90 day reboot" plan is the most popular. Paid tiers are an app suite or REMOJO+ coaching.
- **Scope:** later widened to gambling, gaming and social media.
- **Status:** about 2.5K Android ratings; last Android update Jan 2024; the Play listing now returns 404. **The app looks dormant [unverified].**
- **Prices:** no current figures found.
- Sources: https://techcrunch.com/2021/11/18/remojo-gets-funding-to-help-men-quit-porn/amp/, https://uk.finance.yahoo.com/news/remojo-building-tools-combat-digital-111147817.html, https://apps.appfollow.io/android/remojo-quit-porn-for-good/app.remojo.android?country=bg

---

### Quitum ("Quitum: Overcome lust")

- Streak tracker and a quick-access "difficult moment" tool with encouraging messages.
- Prices: $9.99 full access, $49 yearly, $39.99 or $24.99 lifetime.
- No independent reviews found. **Small player.**
- Source: https://apps.apple.com/app/id6503238802

---

### Rewire Companion (formerly "NF Companion", by SpidersDiligence). Android, free

- Progress graphs, widgets, emergency motivation and advanced statistics.
- Free core features.
- Sources: https://www.similarweb.com/app/google/spidersdiligence.com.habitcontrol/
- A vendor roundup describes "Rewire" as Android-only, with a daily program, streaks, urge exercises, an on-device filter that private DNS can get around, and in-app purchases of $4.99–24.99 [vendor]. https://www.obex.so/blog/best-porn-addiction-apps
- Ratings and download numbers are **not verified** (I could not load the Play page).

---

### NoFap (Alexander Rhodes / NoFap LLC)

- An official "NoFap Panic Button" app/extension exists: a motivational panic button "from the team behind NoFap.com and r/NoFap". Its current status is **unverified**. https://gnuzilla.gnu.org/extension.php?id=665842
- r/NoFap has about 1.2M members. The forum itself is the free competitor. https://monkereset.com/blog/quittr-alternative [vendor]
- NoFap.io (not affiliated) offers a free emergency urge toolkit.
- "NoFap: Ranked" (another third party) is a streak game, $4.99/mo or $29.99/yr. https://apps.apple.com/us/app/nofap-ranked/id6746125034

---

### BlockerX (Atmana Tech)

**Store data:** **4.4★, 8.4K ratings**, rated 18+ [store]. https://apps.apple.com/us/app/id1522854086

**Features**
- Blocks sites, keywords, images and searches.
- **"Panic switch"** that cuts internet access during an urge.
- Accountability partner who gets daily browsing reports.
- Alerts if the app is uninstalled or the VPN is turned off.
- Forum, articles and a "Recovery Road Map" course ($19.99).

**Prices:** messy add-on pricing.
- $49.99 monthly(!), $139.99 annual, $149.99 or $179.99 lifetime.
- Add-ons: "Instant Approval" $9.99, Block Ads $2.99, Block Social Media $2.99.

**Complaints:** "the test is set up so that you fail every time" and a fake "dopamine graph"; the developer replied that the graph "isn't a measurement of your dopamine". Also complicated pricing and tablet bugs.

---

### Covenant Eyes / Victory (Covenant Eyes Inc). The accountability incumbent

**Store data:** Victory Shield is **4.3★, 60K ratings**; rated 4+ [store]. https://apps.apple.com/us/app/covenant-eyes/id335318146

**How it works**
- The free Victory companion app holds check-ins, short Christian courses and community.
- The paid Victory Shield does the protection:
  - Screen Accountability: blurred Safari screenshots sent to your ally.
  - Explicit-domain reporting from all apps.
  - Blocking with block and allow lists.
  - Forced SafeSearch and YouTube Restricted Mode.
- A 7-day trial.
- One plan covers up to 10 people.

**Prices:** $18/mo or $198/yr on the website; App Store prices run $21–25 per month and $219.99–274.99 per year. https://www.obex.so/blog/best-porn-addiction-apps [vendor], [store]

**Complaints:** the VPN breaks Wi-Fi or "nothing loads", screenshots only cover Safari, it does not work with Screen Time, it is easy to get around, random sign-outs, privacy worries about screenshots, billing disputes on Trustpilot. https://apps.apple.com/us/app/covenant-eyes/id335318146

**Evidence:** effectiveness is measured "mostly through consumer analysis" (their own submission to a Harvard task force). https://cyber.law.harvard.edu/sites/cyber.harvard.edu/files/CovenantEyesAccountabilitySubmission.pdf

---

### Ever Accountable

**Store data:** **4.1★, 1K ratings**; needs iOS 18 [store]. https://apps.apple.com/us/app/id1074047778

**Features**
- On-device AI spots sensitive content in any app (not only the browser).
- Safari extension.
- Weekly reports with incident duration, severity and summaries; you choose who gets them and how much detail.
- Optional clear (no-blur) screenshots.
- App-lock modes: Standard and Strict.
- ISO 27001 and 27701 certified.
- The listing says "no VPN", but the developer mentions an MDM profile.

**Prices:** 14-day trial; individual plan $9.99–14.99/mo or $88.99–128.99/yr; family plan $12.99/mo or $118.99/yr [store].

**Complaints:** "basically bricks your phone", random disconnects, sign-up loops for partners, and an AI that flags too broadly and sends screenshots to partners.

**Evidence:** its own surveys claim an 84–96% drop in viewing (1,865 people at one month). These are **vendor data, not peer-reviewed.** https://everaccountable.com/research/

---

### Canopy (Netspark)

**Store data:** **3.9★, 1.9K ratings** [store]. https://apps.apple.com/app/id1492266682

**Features**
- Real-time AI filtering of explicit images and video in sites and apps.
- AI chatbot filter.
- Alerts about risky photos, aimed at sexting.
- App blocking and downtime.
- Alerts when someone tries to remove it.
- Location.
- Adult plans add an accountability partner who approves changes. https://support.canopy.us/portal/en/kb/articles/canopy-adult-pricing

**Prices:** $9.99/mo or $79.99/yr for one device, up to $19.99/mo for 10 devices; 7-day trial.

**Complaints:** over-blocking (public Wi-Fi sign-in pages, Reddit, streaming), loopholes through image search, battery and data drain.

---

### GUARDED: Quit Lust with Christ (Abenteuergeist / Alexander Mayle)

- **Store data:** 4.8★ from only 33 ratings; rated 16+ [store].
- **Features:** an accountability system, check-ins, an AI companion and a milestone calendar. **It is a near-copy of the Unchaind template.**
- **Prices:** $6.99 weekly, $9.99 monthly, $39.99 yearly; everything needs a subscription.
- Source: https://apps.apple.com/app/id6755707163

---

### Other 2026 apps worth knowing

- **Monke Reset:**
  - 4.8★ from 45 ratings, iPhone only.
  - A Screen Time adult-site filter plus chosen apps.
  - A "partial reset" that **keeps your best streak**.
  - No AI and no community; $49.99/yr or $9.99/week.
  - https://monkereset.com/blog/quittr-alternative [vendor]
- **Obex:**
  - A Christian app with a blocker, 9 streak ranks, Panic Mode with Scripture, an accountability partner and a free macOS blocker.
  - $6.99/wk, $11.99/mo or $39.99/yr.
  - https://www.obex.so/blog/best-porn-addiction-apps [vendor]
- **SEVER, Unhooked, Pledgely, Hardstop, Ascension, Lustless:** each publishes "QUITTR alternative" SEO pages. This is a sign that **SEO for "QUITTR alternative" is the current land grab**. https://unhookedyou.com/articles/comparisons/quittr-alternatives, https://tryhardstop.com/pages/best-apps-to-quit-porn

---

## 3. Patterns across the category

| Pattern | Who does it | Notes |
|---|---|---|
| Long quiz, then "analysis" with a fake-precise dependency %, then a paywall | QUITTR, Brainbuddy, Unchaind, BlockerX | Works for conversion. Gets called "rigged" in reviews (BlockerX). |
| Signature or press-and-hold pledge before the paywall | QUITTR (signature), Brainbuddy (signature), Unchaind (5 × hold) | Cheap commitment device. Universal. |
| Hard paywall | Nearly all new apps | Fortify is the main soft-paywall exception (free tier). Covenant Eyes has a free companion app. |
| Weekly plans at $3.99–6.99 | Unchaind, Seed, Obex, GUARDED, BlockerX | Weekly pricing is now standard in this niche. |
| Countdown timer, fake "9 spots left", exit discount of 80–92% | QUITTR, Unchaind | Drives reviews calling it "pressure" and "money trap". |
| Growing visual (tree, seed, orb) | Brainbuddy, QUITTR, Seed | A loss-aversion streak visual. |
| AI companion | QUITTR (Melius), Fortify, Unchaind, Seed (Luma), GUARDED | Now expected. Complaints: message caps, "pushy". |
| Small teams | Relay (7–8), Brainbuddy teams | Highest ratings in the category (Relay 4.9★). |
| Faith track | Unchaind, Relay (optional), Covenant Eyes, Obex, GUARDED | A huge share of paying users are religious. The biggest 2026 app is faith-first. |
| Blocking via Screen Time API | Unchaind Max, Seed, Moment, Monke | VPN- and MDM-based blockers (Covenant Eyes, BlockerX, Ever Accountable) collect most of the "bricked my phone" reviews. |

### Most common complaints (ranked by how often they appeared)
1. **Price and paywall before any help.** Seed: "can't even get help if you truly needed it". Unchaind: "money trap", and a teen who cannot pay.
2. **Streak bugs and unfair resets** (Brainbuddy, QUITTR).
3. **Bugs from blocker VPNs** (Covenant Eyes, Ever Accountable, Canopy).
4. **Manipulative copy:** shame panic button, a rigged quiz, a fake dopamine graph, and fake scarcity.
5. **Privacy:** the QUITTR leak, screenshots sent to partners, and 3 of the top apps carry "Tracking" privacy labels (Unchaind, Seed, Moment). https://monkereset.com/blog/quittr-alternative
6. **Stale content and no guidance after relapse** (Brainbuddy).

### What users love most
1. **Real people:** Relay's weekly meetings, QUITTR's community, Brainbuddy's teams.
2. **An instant urge tool** (panic button).
3. **A visible progress visual** and a clear daily structure.
4. **Feeling less shame:** "No more shame, just support and progress." https://melmagazine.com/en-us/story/porn-addiction-apps-brainbuddy-fortify

---

## 4. Store and policy risks for KickThat

- **Age ratings:** Apple's new tiers (13+/16+/18+) applied from Jan 31, 2026. Category apps are rated 16+ (Unchaind, GUARDED) or 18+ (Seed, BlockerX), yet minors still use them and leave reviews. Plan for age assurance and a minors policy. https://developer.apple.com/support/upcoming-requirements/requirement-20260131a
- **Guideline 4.3(b) spam:** this is a saturated category. A template clone risks rejection, and since June 2026 Apple can also remove apps. Differentiate clearly. https://www.appaloma.com/research/guideline-4-3-spam-rejection
- **Family Controls entitlement:**
  - It must be requested from Apple for distribution.
  - `WebContentSettings.blockByFilter` and the "Limit Adult Websites" setting are the clean way to block on iOS.
  - Network Extension content filters work only on supervised or child devices, and Apple does not support packet tunnels used for filtering.
  - https://developer.apple.com/documentation/xcode/configuring-family-controls.md, https://developer.apple.com/forums/thread/715226
- **Data security:** the QUITTR leak came from Firebase/Supabase-style backend rules. For KickThat on Supabase, this means:
  - RLS on every table.
  - No client-writable tables without policies.
  - Confessions and journals encrypted client-side.
  - A disclosure inbox (security.txt) and a bug bounty, because QUITTR ignored researcher reports for 8 months.
  - https://www.404media.co/multiple-hackers-warned-anti-porn-app-quittr-about-security-issue-for-months/
- **Billing after shutdown:** QUITTR users kept being billed after the community died, which is reputational poison. https://getsever.com/what-happened-to-quittr/ [vendor]

---

## 5. What research says

- **ACT (Acceptance and Commitment Therapy):** the strongest single RCT. Crosby & Twohig (2016), *Behavior Therapy*:
  - 12 individual sessions against a waitlist; 28 men, almost all LDS.
  - Viewing fell 93% with ACT against 21% on the waitlist; 86% lower at 3-month follow-up.
  - Complete stopping: 54% after treatment, 35% at 3 months.
  - Small, homogeneous sample with self-reported outcomes.
  - https://digitalcommons.usu.edu/psych_facpub/1355, https://cehs.usu.edu/news/2016/pornography-treatment
- **Online self-help ("Hands-off"):** Bőthe et al. (2021), *J. Behavioral Addictions*:
  - 6-week web program built on motivational interviewing, CBT, mindfulness and "wise" social-psychology techniques; 264 participants.
  - Large drop in problematic use (d = 1.32) and frequency (d = 1.65); smaller drops in craving (d = 0.40) and self-perceived addiction (d = 0.85).
  - **Dropout was 89% in the intervention arm.** Retention is the core problem for app-style programs.
  - https://pmc.ncbi.nlm.nih.gov/articles/PMC8987418
- **Meta-analysis:** López-Pinar, Esparza-Reig & Bőthe (2025), *J. Behavioral Addictions* 14(2):
  - 20 studies, 2,021 participants.
  - Psychotherapy (mainly CBT and ACT) beat controls with **large** effects on problematic use, frequency and compulsivity, **small** effects on craving, and moderate effects on depression.
  - https://pubmed.ncbi.nlm.nih.gov/40126561/, https://real.mtak.hu/222949
- **Systematic reviews:**
  - Antons et al. (2022): 24 studies (4 RCTs); best evidence for CBT. https://pmc.ncbi.nlm.nih.gov/articles/PMC9872540
  - Roza et al. (2023/24), *Arch Sex Behav*: 28 studies (n = 500). Certainty is low. **Online and self-help programs had big adherence problems.** https://pubmed.ncbi.nlm.nih.gov/37880509/
- **Moral incongruence and shame:**
  - Grubbs' work shows that religiosity and moral disapproval predict *perceived* addiction beyond actual use.
  - Porn use is linked to later depression **only in men who disapprove of porn** (as cited by Dazed).
  - Heavy use of NoFap forums is linked to worse erectile dysfunction, depression and anxiety, and "reboots" may add distress (2023 preregistered survey).
  - Takeaway: shame-based design (like QUITTR's mirror panic button) may backfire.
  - https://pubmed.ncbi.nlm.nih.gov/29494859/, https://link.springer.com/article/10.1007/s10508-022-02519-w, https://www.dazeddigital.com/life-culture/article/70018/1/quitting-porn-addiction-self-improvement-young-men-quittr-app
- **Abstinence:** a 7-day abstinence RCT (Fernandez et al., 2023) found **no withdrawal-like symptoms**. Claims of a "dopamine reset" or "brain rewiring" are not supported. https://www.psypost.org/regular-pornography-users-do-not-experience-withdrawal-symptoms-over-7-day-abstinence/
- **Accountability software:** **there is no independent peer-reviewed trial.** The only evidence comes from vendor surveys (Ever Accountable) and "consumer analysis" (Covenant Eyes). Filters fail to catch content consistently (Heritage Foundation, 2025). https://everaccountable.com/research/, https://www.heritage.org/sites/default/files/2025-10/BG3940.pdf
- **Diagnosis:** ICD-11 lists Compulsive Sexual Behaviour Disorder; "porn addiction" as such is not a diagnosis. Copy should say "problematic use" or "a habit you want to change", and never claim a medical diagnosis. https://www.dazeddigital.com/life-culture/article/70018/1/quitting-porn-addiction-self-improvement-young-men-quittr-app

**Approaches with evidence that an app can deliver:**
- Motivational interviewing (values, ambivalence).
- CBT (trigger mapping, thought records, stimulus control).
- ACT (urge surfing, defusion, values-based action).
- Mindfulness.
- Implementation intentions ("if X, then I'll Y").
- Relapse-prevention planning that treats a lapse as data, not failure.
- Small-group social support.

---

## 6. Feature ideas for KickThat (ranked by impact)

1. **Urge SOS that works in 1 tap, with no shame**
   - Use a 90-second guided urge surf (ACT), a breathing pacer, "play the tape forward", a cold-water or pushup prompt, and one tap to text an ally.
   - Offer it **free forever, outside the paywall**. Seed's top complaint was a paywall in front of help, and the evidence argues against a shame mirror.
   - Log every SOS use as a "win" when the urge passes.
2. **Privacy as the headline**
   - Supabase RLS on everything, end-to-end encryption for journals and confessions, no ATT tracking, anonymous accounts (Apple Sign-In with a relay email), a public security.txt with a bounty, and a "Delete everything" button.
   - Market it as "the app that won't leak you", the QUITTR lesson. Aim for "Data Not Collected" privacy labels where possible. Unchaind, Seed and Moment all show "Tracking".
3. **Small anonymous teams of 5–8, matched by habit and faith preference**
   - Include a "red flag" alert, daily team check-in and a weekly optional voice room.
   - This is Relay's model; at 4.9★ it is the best-rated in the category, and people are the most-loved feature everywhere. Moderate it hard and keep minors separate.
4. **Streaks that forgive**
   - Use "days won this month" and "best streak kept", a partial reset like Monke Reset's, a grace period for late check-ins, and a relapse flow ("what happened → what I'll change") instead of a zero.
   - Brainbuddy's late-check-in resets are a top complaint, and research shows abstinence-only framing adds distress.
5. **Screen Time blocker in the core app**
   - Use Family Controls plus `WebContentSettings` adult-site filter plus chosen apps on a schedule, with an "ally holds the unlock code" option.
   - Do not build a VPN or MDM blocker: those collect the "bricked my phone" reviews (Covenant Eyes, Ever Accountable, Canopy). Request the entitlement early.
6. **A 30/90-day program built on evidence (MI → CBT → ACT → relapse prevention)**
   - 3–5 minute daily lessons and one action each.
   - Brainbuddy- and Fortify-style structure, minus the "rewire your dopamine" claims.
   - Cite Crosby & Twohig and López-Pinar 2025 on the first screen for credibility.
   - Retention mechanics address the 89% dropout seen in Hands-off.
7. **AI coach with memory of your triggers and plan**
   - Available at urge time, with a crisis classifier that routes to 988 or local hotlines. Minors and suicidal reviews appear in Seed.
   - Never pushy, with no message caps during an SOS. Cost is "check" per message.
8. **Daily check-in and trigger insights**
   - A 10-second mood, energy and urge rating plus an optional tag (bored, alone, late night, stress).
   - Weekly "your risky hours" chart, as in Fortify's correlation insights, which feeds the blocker schedule automatically.
9. **Onboarding: about 20 screens, honest quiz, pledge**
   - 8–10 questions. The Unchaind list is a good template: frequency, age of first exposure, trend, coping, triggers, goal, faith on or off.
   - Results that state ranges plainly; no fake "64% higher dependence".
   - Press-and-hold pledge, quit date, notification ask, then the paywall.
   - Skip ATT and the review prompt before value; ask for a review after the first urge is beaten.
10. **Faith mode toggle** (Scripture, prayer, Christian/LDS/Muslim packs). Unchaind proves the demand: 56K ratings. Keep a secular default for the TikTok audience.
11. **Multi-habit from day 1** (porn, weed, alcohol, vaping, doomscrolling) with one streak engine. This differentiates from 4.3(b) clones and is KickThat's real moat.
12. **Ally reports with consent** (weekly summary of check-ins and blocker attempts, **no screenshots**). This keeps accountability without Covenant Eyes' privacy and VPN problems.
13. **Growth visual** (tree, orb or creature) and a shareable milestone card with no explicit wording, built for TikTok/UGC.
14. **Fair paywall**
   - 3-day or 7-day trial; yearly about $39.99–49.99, monthly about $9.99, an optional weekly $4.99. No fake countdowns or "9 spots left".
   - SOS and a basic streak stay free.
   - A student or teen-safe price, or a sponsor-a-seat code (parents, church), because teenagers cannot pay.
15. **Marketing playbook (QUITTR's, done cleanly)**
   - Creator retainers (~$1k/mo for 4 videos) across gym, self-improvement and faith creators.
   - CPM deals ($1–2 per 1,000 views).
   - A UGC army with referral codes.
   - SEO pages for "QUITTR alternative" and "Brainbuddy alternative", the live land grab now.
   - Daily Reddit presence.
   - Requires a privacy-first message.

### Running-cost notes for the ranked features (marked "check")
- **AI coach:** about $0.002–0.01 per message with a small model. At 50 teams-equivalent (around 5k MAU) that is roughly $50–300/mo; at about 50k MAU roughly $500–3,000/mo. **Check** against the chosen model's pricing.
- **Team chat and voice rooms:** Supabase Realtime is included in Pro ($25/mo) up to its limits. Voice through LiveKit or Daily is about $0.004/participant-minute. **Check.**
- **Blocker (Family Controls):** $0, on-device.
- **Moderation for teams:** human time is the real cost. An automated text-moderation API is about $0–100/mo at Beta scale. **Check.**
