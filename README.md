# KickThat

Quit porn, weed, drinking, vaping or doomscrolling, or cut back on them. One day at a time.

An iPhone app built with Expo (SDK 58), Expo Router and our own Swift module for Apple Screen Time. Same spirit as SayHallelujah: private and kind. Everything stays on the phone unless you turn on buddies, groups, backup or the AI coach.

The full feature plan is in [`docs/plan.md`](docs/plan.md). The daily-use batch is in [`docs/next-build.md`](docs/next-build.md). Research on QUITTR, Brainbuddy, Relay, I Am Sober, Opal and others is in [`docs/research`](docs/research).

## What works now (v1 core)

- **Onboarding:** pick habits, name and age, where you heard about us, a quiz per habit (AUDIT-C for alcohol), triggers, results with money and hours per year, safety cards when an answer raises a red flag, your why, goal (quit or cut back), reminders, blocker setup, hold-to-sign pledge, paywall (skipped for people under 18).
- **Today:** streak, week row, habit switcher, counter with the pet, next milestone, morning pledge, today's lesson, recovery timeline note, evening check-in, Kick it, I slipped.
- **Cut back:** a daily limit and days off for every habit except porn, a quick log, a weekly summary, and a small next step after a full week on plan.
- **Alcohol safety:** when an answer points to withdrawal risk, the app offers tracking only, with no quit plan or limit, until the person says a doctor is helping. This wording needs a clinician's review before launch.
- **Urge button** (free forever): pick the urge, breathe 4-4-6 with a timer (90 seconds for porn and scrolling, 10 minutes for alcohol, 15 for nicotine), your why, thought traps, things to do now, then won, not yet or slipped.
- **Slips:** no shame words. Only the current streak resets. Total days and best streak stay.
- **Block tab:** Apple's app picker, pause or hard block, block hours, Apple's adult-site filter, a filter lock with a 24-hour wait (Plus), stats. Pause mode makes each pass today wait longer (15, 30, 60, then 90 seconds).
- **Progress:** pet level, counters, milestones, month calendar, recovery timeline with sources, the 30-day plan.
- **Apple Watch:** the day count, the pet, and breathing with taps on the wrist for an urge. A beaten urge goes back to the phone. It never names the habit.
- **Widgets:** Home Screen (pet and days, Help now) and Lock Screen (days, Help now). They never name the habit.
- **Me:** habits, goals, your why, reminder times, a daily coaching note (Plus), Face ID lock each time the app is left, crisis lines, Plus, restore, cancel, delete all data.
- **30 lessons per habit** (days 1–7 motivational interviewing, days 8–30 CBT). Ten of the 30 are written for that habit, in `src/data/tracks.ts`. Free: first 3.

### Daily-use tools

- **Insights** (Plus, with the top trigger free): hard hours with one tap to block apps then, top triggers with your own plans, what helps, mood and cravings, and weekly use. After an urge passes, two optional questions feed it.
- **Step-down plan** (Plus; nicotine, weed and scrolling, never alcohol): one smaller step a week. A week with 5 good days moves on, and a hard week repeats. At zero, the habit becomes a quit goal.
- **Tolerance break** (weed): 21 or 28 days, then a choice of what's next.
- **Journal:** entries with 60 prompts, a dream log for weed, and letters that open at a milestone. 3 free entries a week.
- **Challenges:** eight short goals, one at a time. Finishing one gives a badge, and the first one gives the pet a scarf.
- **Faith mode** (off until someone turns it on): a Bible verse, a thought and a prayer each day, plus one for an urge, a slip and bedtime. Verses come from public-domain Bibles through `scripts/make-verses.py`.
- **Pet outfits:** hats, glasses and things for the neck, earned with days, urges beaten, lessons and challenges. Nothing is for sale and a slip never takes one away.
- **Savings goal and share cards:** a bar that fills with money not spent, and pictures to share. Cards never name the habit unless you turn that on.
- **Focus sessions:** block picked apps for 15 minutes (free) up to 2 hours, with no early end in the app.
- **Daily limit** (Plus): 15 to 180 minutes for the picked apps, then blocked until midnight.
- **Earn your scroll** (Plus): minutes from lessons, check-ins, walking and more. Urges, slips and days free never earn any.

### Siri, Control Center and the Lock Screen

- **Siri and Shortcuts:** "Help me with KickThat", "Breathe with KickThat" and "Focus with KickThat" work without any setup.
- **Control Center (iOS 18 and later):** Help now and Breathe buttons. They fit the Lock Screen and the Action button too.
- **Focus countdown:** a live timer on the Lock Screen and in the Dynamic Island. It changes to "You made it" on its own when time is up.

### Listening

Five guided sessions, 21 minutes in all: riding out an urge, slow breathing, after a slip, morning and sleep. They play offline and with the screen locked, and the words show on screen. The first three are free forever. The words are in `src/data/audioScripts.json`, and `scripts/make-audio.py` records them with Kokoro, a free voice model.

### With other people (needs the server)

- **Buddies:** up to 3, joined by a code. They see your day count (and your habit's name if you choose), and ready-made notes go both ways. The Urge screen can ask them for help. Someone can also join only to support you, with no habit of their own.
- **Groups:** up to 12 people, 18 and over, by code only. Wins, hard times and thoughts, with hearts, report, block and remove. Links, phone numbers and slurs are refused, and heavy words bring up the crisis lines.
- **Backup:** days, logs and journal, locked on the phone with a recovery code. A new phone gets your buddies and groups back too.

- **AI coach:** Claude, for people 18 and over. 5 messages a day are free, and Plus gets 30. It can offer one tool in the app under each reply. Words that sound like a crisis or a medical emergency never go to the AI: the app answers by itself with numbers to call, in English and Vietnamese. Chats live in memory only, our server stores none of them, and there's a monthly spending limit.

All four are off until someone turns them on. The app hides them until the server's address is set. See [`server/supabase/README.md`](server/supabase/README.md).

### Vietnamese

The whole app speaks Vietnamese, following the phone's language or the choice under Me. Money shows in đồng, alcohol is logged in đơn vị cồn (10 g), crisis lines for Vietnam come first, and a Tết plan shows up around the holiday. The recorded voices and the Siri phrases are still in English.

Code and saved data stay in English, and `src/i18n` translates when something is shown. A test fails when a text has no translation yet. To see what's missing, run `node scripts/words.mjs`, then add it to `src/i18n/vi.json`. Words people write themselves need `raw` on `T`, so they're never changed.

The safety and medical wording needs a native speaker and a clinician to read it before launch.

Focus, the daily limit and earned minutes need a test on a real iPhone before anyone relies on them.

## Run it

```bash
npm install
npm run typecheck
npm run lint
npm test
npx expo start --web       # quick look in a browser (no blocker on web)
```

An iOS simulator build shows that the Swift code compiles. It needs no Apple account:

```bash
npx eas-cli@latest build --profile simulator --platform ios
```

The blocker needs a development build on a real iPhone (Screen Time does not run in the simulator or Expo Go):

```bash
npx eas-cli@latest build --profile development --platform ios
```

## Purchases

Purchases use RevenueCat. In RevenueCat, add an entitlement called `plus` and a current offering with an annual and a monthly package. In App Store Connect, give the yearly product a 7-day free trial (`TRIAL_DAYS` in `src/services/purchases.ts` must match). Then set the public iOS key as `EXPO_PUBLIC_REVENUECAT_IOS_KEY` in the build's environment.

Without the key, a development build unlocks Plus for testing, and a release build says purchases aren't ready.

## Before the first iPhone build

1. The Apple team ID is set in `app.json`. It's the team SayHallelujah uses.
2. Create the App Group `group.app.kickthat` in the Apple Developer portal. The app and all four extensions use it.
3. Ask Apple for the **Family Controls (Distribution)** entitlement for the app and the three blocker extensions (the widget doesn't need it) at developer.apple.com/contact/request/family-controls-distribution. Development builds work without it; TestFlight and the App Store do not. Approval can take weeks, so ask first.
4. Answer Apple's encryption question again in App Store Connect. The journal uses SQLCipher (AES), so check that `ITSAppUsesNonExemptEncryption` in `app.json` is still right.
5. Test on a device: the pass window trick in `modules/screen-time/shared/KickThatShared.swift` (`grantPass`) starts the schedule in the past to get around Apple's 15-minute minimum. It is marked "check on device".

## How the blocker works

- `modules/screen-time` is a local Expo module (Swift). It asks for Screen Time access, shows Apple's picker, and saves rules in the App Group.
- `targets/` holds the widgets and three blocker extensions, built by `@bacons/apple-targets`:
  - `shield-config`: the block screen's look and words.
  - `shield-action`: the buttons. "Breathe to open" opens the pause screen directly on iOS 26.5 and later. Older versions send a notification that opens it.
  - `activity-monitor`: wakes at the edges of block hours, when a pass or a focus session ends, and when the daily limit is reached.
- The order is fixed in `shouldShield()`: a focus session beats everything, then an open pass, then the daily limit and block hours.
- The app and the blocker extensions share `modules/screen-time/shared/KickThatShared.swift` (linked into each folder). Every piece calls `reconcile()`, which works out the wanted state and applies it, because Apple's callbacks can be late. The app also calls it each time it opens.
- iPhone can only block a whole app, so "Reels only" is not possible. The copy says so.

## How the journal stays private

Entries live in their own SQLCipher database (`src/services/journal.ts`), and the key sits in the iPhone keychain. `PRAGMA key` does nothing when a build lacks SQLCipher, so the app checks `PRAGMA cipher_version` first and keeps the journal closed if it's missing. "Delete all my data" removes the database and its key. On the web preview, entries stay in memory only.

## Layout

```
src/app          screens (Expo Router)
src/components   shared UI: Raised (3D press), Button, Option, Card, Pet, Breath, Hold, Step
src/data         habits and quizzes, lessons, timelines, crisis lines
src/lib          counting rules (pure, tested), dates, onboarding order
src/services     Screen Time, notifications, purchases, the journal, steps, buddies and groups, backup
server           the database and setup script for OVH
src/store        app state, saved on the phone
modules          Swift Screen Time module
targets          Screen Time extensions and widgets
tests            unit tests
```

## Look

Duolingo's shapes (3D buttons with a 4px edge, 2px card edges, Nunito, uppercase buttons) with Finch's green `#18963D`. Tokens are in `src/theme/index.ts`. Red is only for the Urge button, never for slips.

## Running cost

| Item | Beta (about 1,000 users) | Growth (about 20,000 users) |
|---|---|---|
| Apple Developer | $99/year | $99/year |
| Blocker and adult filter | $0 (on the phone) | $0 |
| RevenueCat | Free under $2.5K monthly revenue | 1% of revenue above that (check) |
| Expo EAS | Free tier | $19–99/month (check) |
| Supabase on your OVH server | $0 extra | Needs more memory on the server (check) |

Alerts go through Expo's push service, which is free.
