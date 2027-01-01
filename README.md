# KickThat

Quit porn, weed, drinking, vaping or doomscrolling, or cut back on them. One day at a time.

An iPhone app built with Expo (SDK 58), Expo Router and our own Swift module for Apple Screen Time. Same spirit as SayHallelujah: private, kind, and everything on the phone.

The full feature plan is in [`docs/plan.md`](docs/plan.md). The next batch is in [`docs/next-build.md`](docs/next-build.md). Research on QUITTR, Brainbuddy, Relay, I Am Sober, Opal and others is in [`docs/research`](docs/research).

## What works now (v1 core)

- **Onboarding:** pick habits, name and age, where you heard about us, a quiz per habit (AUDIT-C for alcohol), triggers, results with money and hours per year, safety cards when an answer raises a red flag, your why, goal (quit or cut back), reminders, blocker setup, hold-to-sign pledge, paywall (skipped for people under 18).
- **Today:** streak, week row, habit switcher, counter with the pet, next milestone, morning pledge, today's lesson, recovery timeline note, evening check-in, Kick it, I slipped.
- **Cut back:** a daily limit and days off for every habit except porn, a quick log, a weekly summary, and a small next step after a full week on plan.
- **Alcohol safety:** when an answer points to withdrawal risk, the app offers tracking only, with no quit plan or limit, until the person says a doctor is helping. This wording needs a clinician's review before launch.
- **Urge button** (free forever): pick the urge, breathe 4-4-6 with a timer (90 seconds for porn and scrolling, 10 minutes for alcohol, 15 for nicotine), your why, thought traps, things to do now, then won, not yet or slipped.
- **Slips:** no shame words. Only the current streak resets. Total days and best streak stay.
- **Block tab:** Apple's app picker, pause or hard block, block hours, Apple's adult-site filter, a filter lock with a 24-hour wait (Plus), stats. Pause mode makes each pass today wait longer (15, 30, 60, then 90 seconds).
- **Progress:** pet level, counters, milestones, month calendar, recovery timeline with sources, the 30-day plan.
- **Widgets:** Home Screen (pet and days, Help now) and Lock Screen (days, Help now). They never name the habit.
- **Me:** habits, goals, your why, reminder times, a daily coaching note (Plus), Face ID lock each time the app is left, crisis lines, Plus, restore, cancel, delete all data.
- **30 lessons** (days 1–7 motivational interviewing, days 8–30 CBT). Free: first 3.

## Not built yet

- Control Center button.
- AI coach, journal, nicotine taper, support person, teams, faith mode (v1.1 and v2 in the plan).
- Sign in with Apple and backup.

## Run it

```bash
npm install
npm run typecheck
npm run lint
npm test
npx expo start --web       # quick look in a browser (no blocker on web)
```

The blocker needs a development build on a real iPhone (Screen Time does not run in the simulator or Expo Go):

```bash
npx eas-cli@latest build --profile development --platform ios
```

## Purchases

Purchases use RevenueCat. In RevenueCat, add an entitlement called `plus` and a current offering with an annual and a monthly package. In App Store Connect, give the yearly product a 7-day free trial (`TRIAL_DAYS` in `src/services/purchases.ts` must match). Then set the public iOS key as `EXPO_PUBLIC_REVENUECAT_IOS_KEY` in the build's environment.

Without the key, a development build unlocks Plus for testing, and a release build says purchases aren't ready.

## Before the first iPhone build

1. Add your Apple team ID to `app.json` as `expo.ios.appleTeamId`.
2. Create the App Group `group.app.kickthat` in the Apple Developer portal. The app and all four extensions use it.
3. Ask Apple for the **Family Controls (Distribution)** entitlement for the app and the three blocker extensions (the widget doesn't need it) at developer.apple.com/contact/request/family-controls-distribution. Development builds work without it; TestFlight and the App Store do not. Approval can take weeks, so ask first.
4. Test on a device: the pass window trick in `targets/_shared/KickThatShared.swift` (`grantPass`) starts the schedule in the past to get around Apple's 15-minute minimum. It is marked "check on device".

## How the blocker works

- `modules/screen-time` is a local Expo module (Swift). It asks for Screen Time access, shows Apple's picker, and saves rules in the App Group.
- `targets/` holds the widgets and three blocker extensions, built by `@bacons/apple-targets`:
  - `shield-config`: the block screen's look and words.
  - `shield-action`: the buttons. "Breathe to open" opens the pause screen directly on iOS 26.5 and later. Older versions send a notification that opens it.
  - `activity-monitor`: wakes at the edges of block hours and when a pass ends.
- The app and the blocker extensions share `targets/_shared/KickThatShared.swift` (linked into each folder). Every piece calls `reconcile()`, which works out the wanted state and applies it, because Apple's callbacks can be late. The app also calls it each time it opens.
- iPhone can only block a whole app, so "Reels only" is not possible. The copy says so.

## Layout

```
src/app          screens (Expo Router)
src/components   shared UI: Raised (3D press), Button, Option, Card, Pet, Breath, Hold, Step
src/data         habits and quizzes, lessons, timelines, crisis lines
src/lib          counting rules (pure, tested), dates, onboarding order
src/services     Screen Time, notifications, purchases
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
| Supabase (when accounts ship) | Free | $25/month (check) |

This build adds no server cost: everything runs on the phone.
