# Next build: the daily-use batch

Date: Jan 1, 2027. Status: steps 1 to 7 are written on the branch `claude/v1-safety-cutback-widgets`. The iOS simulator build passes on Expo, so all the Swift compiles. It hasn't run on an iPhone yet, and the blocker parts (steps 6 and 7) need one.

**What changed while building:**
- Screen-free evenings uses one tap, because the app can't see whether someone kept to their block hours.
- A step-down week with nothing logged repeats, because we can't tell how it went.
- Dry month only shows for people who track alcohol.
- On the web preview, journal entries stay in memory and are never saved.
- When the daily limit is reached, changing it starts the next day.
- A step-down week that depends on an unlogged yesterday waits one more day, so people can still log it.
- Deleting all data during a focus session clears everything except the block, which still ends on time.
- RevenueCat stays on version 11, because version 12 dropped CocoaPods and Expo's support for its replacement is a preview.

**Goal:** give people a reason to open KickThat every day, using only the phone. No accounts, no server, no running cost.

**Why these seven:** we checked the App Store listings of 56 apps. These are the biggest gaps that don't need a server. Items marked **(my call)** are easy to change.

## The order

| Step | What | New Swift? | Depends on |
|---|---|---|---|
| 0 | Prove the current blocker and widgets on a real iPhone | No | Apple team ID |
| 1 | Insights | No | Nothing |
| 2 | Step-down plan and tolerance break | No | Nothing |
| 3 | Journal | No (new build needed) | Nothing |
| 4 | Challenges | No | Step 1 logging |
| 5 | Savings goal and share cards | No (new build needed) | Nothing |
| 6 | Focus sessions and daily limit | Yes | Step 0 |
| 7 | Earn your scroll | Yes | Step 6 |

Steps 1 to 5 can be built and tested without an iPhone. Steps 6 and 7 add to blocker code that has never run on a device, so step 0 comes before them.

## Step 0. Prove what we have

- Make an iOS simulator build to show that the Swift compiles. Fix what fails.
- Make a development build for a real iPhone, because Screen Time doesn't run in the simulator.
- Test on the phone: pick apps, pause, a 5-minute pass that re-locks, block hours across midnight, filter lock, widgets, Face ID cover, reminders.

**Done when:** a pass re-locks on time in 10 out of 10 tries, or we know how late it runs.

## Step 1. Insights

**For the user:** "See when urges hit and what helps, then act on it."

**Fix first:** the Urge flow saves the time and result, but never the trigger or what helped. Without that, there's little to show.

**Urge flow change**
- After "It passed", ask two optional one-tap questions: "What set it off?" (the 10 triggers we have) and "What helped?" (breathing, my why, an action, waiting, something else).
- Both can be skipped. Never ask during the urge itself.

**Insights screen** (from Progress)
1. **Risky hours:** urges and slips across 24 hours. Button: "Block apps at these hours", which fills in block hours and asks before saving.
2. **Top triggers:** the top 3, each with the plan they wrote for it, or "Add a plan".
3. **What helps you:** the actions that came before a win most often.
4. **Mood and cravings:** the last 30 days of check-ins.
5. **Cut-back habits:** use per week against the plan, for 8 weeks.

**Rules**
- Each card waits for enough data: 5 urges or slips for hours and triggers, 7 check-ins for mood. Before that it shows "3 more to go".
- Say what happened and avoid claiming a cause. "Most of your urges came after 10 PM" is fine. "Being alone causes your urges" isn't.
- Coaching notes move to the real risky hour once there is enough data.

**Code:** new `src/lib/insights.ts` (pure, tested), `src/app/insights.tsx`, `src/components/charts/`. Add optional `helped` to `UrgeLog` and start filling in `trigger`. Old saved data still loads.

**Free or Plus:** the urge questions and top trigger are free. The full screen is Plus.

**Done when:** tests cover hours across midnight, ties, and too little data, and the block-hours button works end to end.

## Step 2. Step-down plan and tolerance break

### Step-down plan (nicotine, weed, scrolling)

**For the user:** "A little less each week, until zero or a level you choose."

**Setup, 4 questions**
1. What do you use? Cigarettes, puffs, pouches, or times. Today the log only counts "times", so nicotine gets its own units.
2. How much on a normal day? Or "I'm not sure", which starts with 3 days of logging only.
3. Where do you want to end? Zero, or a daily amount.
4. How fast? Gentle (8 weeks), steady (6) or quick (4). **(my call)**

Then show the whole staircase with the quit date before they accept.

**Each day**
- Today shows used and left, and the date of the next step.
- After a week mostly on plan (5 of 7 days), the next step starts.
- After a hard week, the step repeats and the date moves. Nothing resets.
- "This step feels too big" makes it smaller at any time.
- At zero, the habit switches to quit and the day counter starts.

**Safety**
- **Never for alcohol.** Our alcohol research says tapering alone can be a medical risk. Alcohol keeps the current cut-back goals and the doctor check.
- Show the patch, gum and lozenge facts for cigarettes, with "ask a doctor or pharmacist". For vaping, say that no medicine is FDA-approved for it yet.
- The weed evidence is thin: stepping down "may" ease withdrawal. The copy says "may".

### Tolerance break (weed)

- Pick 21 or 28 days. 28 is the default, because small studies saw brain receptors back to normal at about 4 weeks.
- The counter reads "Day 9 of 28", with the withdrawal timeline we already have.
- On the last day: keep going, cut back with limits, or go back with rules you write yourself.
- A slip offers "carry on from today" or "start again".

**Code:** `CutPlan` can already hold future steps, so the staircase is a list of plans made by a new `src/lib/stepdown.ts`. Two things need fixing first: Today always says "New limit tomorrow" even when the next step is a week away, and saving a new limit removes the later steps. Add optional `breakDays` to `Tracked`.

**Free or Plus:** the break is free. The step-down plan is Plus, and logging stays free.

**Done when:** tests cover a good week, a hard week, a smaller step, reaching zero and an alcohol refusal.

## Step 3. Journal

**For the user:** "A private place to write, with a prompt when you're stuck."

- **Write:** free text, a mood, and an optional prompt. 60 prompts to start, 10 of them for each main habit's hard moments.
- **Weed dream log:** tags (vivid, strange, scary), sleep quality, and a chart showing dreams settling.
- **Find:** a list by month, search, edit, delete.
- **Link up:** the note from the evening check-in shows here too, so nobody writes twice.
- **Letter to yourself:** write it today, read it at a milestone you pick.

**Privacy**
- Entries live in their own encrypted database (`expo-sqlite` with SQLCipher). The key sits in the iPhone keychain through `expo-secure-store`.
- SQLCipher fails silently if a build lacks it, so the app checks at start and turns the journal off if encryption is missing.
- The keychain can outlive the app, so "Delete all my data" removes the key as well.
- Entries never appear in notifications, widgets or share cards.
- If an entry mentions self-harm, the crisis card shows. This is a word check on the phone, and it will miss some.

**Free or Plus:** 3 entries a week free, unlimited with Plus. Reading, exporting and deleting your own entries is always free. **(my call)**

**Done when:** the database file can't be read without the key, and delete leaves nothing behind.

## Step 4. Challenges

**For the user:** "A short goal with an end date."

**First eight**

| Challenge | Length | How it's tracked |
|---|---|---|
| Dry month | 30 days, any start | Alcohol log and slips |
| First 7 days | 7 days | Day counter |
| Phone out of bed | 7 nights | One tap each morning |
| Phone-free mornings | 7 days | One tap |
| Move when it hits | 10 times | "What helped" answers |
| Screen-free evenings | 5 evenings | Block hours |
| Check-in streak | 14 days | Check-ins |
| Lesson a day | 7 days | Lessons |

- One at a time. A missed day pauses the challenge, and it can go on the next day.
- Finishing gives a badge and something new for the pet, such as a scarf.
- **Safety:** Dry month is hidden while the doctor check is open. No challenge rewards more than one use-related goal per day, and none asks for a cold stop from alcohol.

**Code:** `src/data/challenges.ts`, `src/lib/challenges.ts` (works out progress from existing logs), `src/app/challenges.tsx`.

**Free or Plus:** First 7 days and Dry month are free. The rest are Plus.

## Step 5. Savings goal and share cards

**Savings goal**
- Name it ("Trip to Da Nang"), set a price, and watch the bar fill from money not spent.
- Quit habits use the weekly spend from the quiz. Cut-back habits currently count as $0, so for those we compare logged use with their starting amount, and only when they gave one.
- Show "about", because it's an estimate.

**Share cards**
- Made at each milestone, challenge and savings goal. Sizes for Stories (9:16) and square.
- **The habit's name is off by default.** The card says "30 days" and shows the pet. Adding the habit takes a clear choice, with a preview.
- Only the person can share, through the normal iPhone share sheet. Nothing is uploaded by us.

**Code:** `react-native-view-shot` and `expo-sharing`, both in Expo's docs for SDK 58.

**Free or Plus:** both free, because shared cards bring in new people.

## Step 6. Focus sessions and daily limit

**Focus session**
- "Block now" for 15, 30, 60 or 120 minutes, with a countdown.
- No early cancel, and the confirm screen says so. Only the apps they picked are blocked, so calls, maps and everything else still work.
- Optional: stop apps being deleted during the session. This looks like it covers every app on the phone, so the switch says that. Check on device.
- 120 minutes is the most, so a mistake is never costly.

**Daily limit**
- Pick total minutes for the chosen apps, from 15 to 180. At the limit, they're blocked until midnight.
- One "5 more minutes" a day in pause mode, none in hard mode.

**How:** a focus session is an end time in the App Group that `reconcile()` respects ahead of any pass. The daily limit is an Apple usage threshold on a repeating daily schedule.

**Known iPhone problems**
- Apple won't run a schedule under 15 minutes, which is why 15 is the shortest session.
- iOS 26 sometimes reports a limit as reached almost at once. We ignore anything in the first 50 seconds and check again.
- Apple doesn't let the app read exact minutes used. We can show "limit reached", and a usage chart needs a separate Apple extension that we leave for later.

**Free or Plus:** 15-minute sessions are free. Longer sessions and the daily limit are Plus.

**Done when:** on a real iPhone, sessions end within a minute of the planned time, survive a restart, and can't be ended by opening the app.

## Step 7. Earn your scroll

**For the user:** "Do something good first, then scroll."

A third choice beside Pause and Hard block. Blocked apps open with minutes from a daily balance.

| Do this | Earn |
|---|---|
| Finish a lesson | 10 minutes |
| Morning pledge | 5 |
| Evening check-in | 5 |
| Write in the journal | 5 |
| Walk 1,000 steps | 5, up to 20 a day |
| Finish a focus session | 10 |

- **Spend:** 5 or 15 minutes at a time, after one short breath.
- **Cap:** 60 minutes a day, and the balance clears at midnight. **(my call)**
- **Never earned from urges, slips or days free.** Paying for those would give people a reason to log things that didn't happen.
- Steps come from `expo-sensors`, read when the app opens. Apple's motion permission is asked only when someone taps "Walk".
- Porn stays out of this. The adult filter can't be opened with minutes.

**Code:** `src/lib/earn.ts` (pure, tested), `mode: 'earn'` in the blocker, new block-screen wording.

**Free or Plus:** Plus.

## Where it all goes

Four tabs stay as they are, so the app still feels calm.

- **Today:** at most one extra card at a time, in this order: doctor card, step-down plan, active challenge, journal prompt.
- **Block:** Focus at the top, then Pause, Earn or Hard, then the daily limit.
- **Progress:** Insights, Challenges, Savings goal and Journal as four rows.
- **Urge button:** always free and never changed by any of this.

## Checks for every step

- Unit tests for the rules, plus typecheck, lint and an iOS bundle.
- A browser run through each new screen, including the empty state and the alcohol-flagged path.
- Data saved by the previous version still opens.
- Anything in Swift is marked unproven until it has run on an iPhone.
- Reader-facing words follow the voice rules in `AGENTS.md`.

## After this batch

Both of these need accounts, a server and a privacy review, so they get their own plan.

- **Buddy:** one trusted person sees only what you choose, gets a "need support" ping, and can hold the filter lock.
- **AI coach:** urge-time chat and evening reflection, with crisis and withdrawal messages sent to the safety cards.

Still on hold: public forum and groups (daily moderation, and empty rooms at launch), audio sessions (recorded voices), Apple Watch.

## Needed from you

1. Apple team ID, for step 0 and everything in steps 6 and 7.
2. A clinician to read the step-down, tolerance break and alcohol wording before launch.
3. A yes or a change on the items marked **(my call)**.
