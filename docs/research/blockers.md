# KickThat: app blockers and the tech to build them

Research date: 2026-12-18. Ratings and versions come from the iTunes Search/Lookup API on that day (`https://itunes.apple.com/search?country=us&entity=software&term=...`). Anything marked **(unverified)** comes from one secondary source, or from a source that conflicts with others.

Note on OS versions: as of today **iOS 27 is the current release** (one sec's support pages describe iOS 27 setup steps). The Screen Time frameworks did **not** change in the iOS 27.0 SDK. The useful recent additions came in **iOS 26.4 and 26.5** (see B.1). Expo's `latest` on npm is **58.1.4** (58.0.0 shipped 2026-09-29), and 59 is in `next` (https://registry.npmjs.org/expo).

---

## Part A: the apps

### A.1 Summary table (US App Store, 2026-12-18)

| App | Rating (count) | Mechanism | Hard / strict mode | Price (US) | Revenue (claimed vs estimated) |
|---|---|---|---|---|---|
| **Opal** (OPAL OS Corp) | 4.72 (93.2k), v4.28 | Screen Time shields: schedules, time limits, open limits, "Take a Break" 1–15 min | Deep Focus (can't unblock until the timer ends), Pro only | Pro $99.99/yr or $19.99/mo, lifetime $399 (sources vary) | **Claimed:** $10M ARR, 1M+ DAU, 11 staff. **Est.:** $200–500k/mo US store (Noctral, Dec 2026). One X post: 300k downloads and $800k in one month **(unverified)** |
| **one sec** (riedel.wtf) | 4.83 (24.0k), v6.1.6 | **Shortcuts automation** ("when app opens") → breathing / intention overlay; also Screen Time shields | Optional; the pause itself is soft | Pro ≈ $19.99/yr, $3.99/mo, $99.99 lifetime; 1 app free | **Est.:** ≈85k installs/mo, ≈$150k/mo **(unverified)** |
| **ScreenZen** | 4.86 (56.8k), v4.0.0 | Delay timer before the app opens, per-app delays, open limits, schedules; optional "Halo" hardware $49 | Strict settings available | **Free** (tips) | None published |
| **Jomo** | 4.79 (2.7k), v2.1.4 | Rules (schedules, limits, "mindful unlocks"), Apple Health, Focus Filters, Mac | Rule locking | Plus $5.99/mo, $29.99/yr, lifetime ≈$84.99–99 | None found |
| **Brick** (Brick LLC, WI) | **4.94 (63.5k)** | **Physical NFC tag** ($59) toggles a Screen Time block; can only be unblocked by tapping the Brick again | Yes, by design; 5 "emergency unbricks" | $59 one-time, no subscription | **Claimed:** "multiple eight figures", 500k+ active users (Entrepreneur contributor piece, **unverified**) |
| **Clearspace** | 4.73 (9.0k), v2.7.6 | Pick a session length (1–10 min) when opening; limits and blocking | Yes | Premium $49.99/yr, $6.99/mo | None found |
| **Freedom** | 4.46 (6.3k), v7.21.1 | Cross-device sessions and blocklists (Mac/Win/iOS/Android/browser) | Locked Mode | ≈$8.99/mo, $39.99/yr, $99.99 forever **(check)** | None found |
| **Roots** (MWM) | 4.75 (3.6k), v2.23.1 | App limits, downtime, streaks, challenges, "Digital Dopamine" score | **Monk Mode** ("no unblock until tomorrow"), uninstall protection | Plus $59.99/yr, $9.99/mo, $7.99/wk | None found |
| **Unpluq** | 4.78 (937) | Unlock by a physical tag, tap pattern, shake, QR or steps | Tag-based | Tag ≈$26 + subscription (≈$59.99–77/yr; the tag only works with a plan) | None found |
| **Refocus** (Labi) | 4.75 (12.2k), v2.2.13 | Blocking, limits | **Strict Mode:** passcode, NFC tag or a wait to unblock; sells a "Reset Strict Mode" IAP | Pro $7.99–59.99 | None found |
| **minulo** | 4.52 (29), new Sept 2026 | **Shields the native Instagram/YouTube apps; the shield button opens IG/YT inside minulo (WebView) with Reels/Shorts/Explore hidden** | Lock on the native apps | Free | — |
| **Skerrick** (NATIVECORE) | 0 ratings, new Nov 2026 | "Ration" of 3 min per visit via DeviceActivity threshold; **push-through wait that escalates: 5 → 20 → 45 → 90 s**, resets at midnight, baseline adapts from last week | Ration refills after 30 min away | Free (1 app) + paid | — |
| **Spool** | 4.37 (207) | Before an app opens you **justify it to an AI**; reuse the same excuse too often and it locks you out; CBT framing | Auto-lock | Weekly subscription | — |
| **Hardcore Focus** (Eric Kuhn) | 5.0 (12), iOS 26+ | Screen Time shield, focus session, habits, Live Activity | "No Bypass" or "15-Minute Bypass" | $3.99/wk, $8.99/mo, $49.99/yr | — |
| **BlockerX** (Atmana) | 4.40 (8.4k) | Porn blocker: website/app/keyword blocking, "2M+ adult sites" (Chrome), streaks, **accountability partner** | Accountability-based | ≈$7.50/mo, $179.99 or $129 lifetime **(sources conflict)** | None found |
| **Lock Me Out** (TeqTic) | **Android only** | Accessibility/usage-stats lockouts by app time, total screen time, opens or unlocks; whitelist mode | Very strict (hard to bypass) | Freemium, pay once | — |
| Other leaders worth tracking | BePresent 4.84 (73.0k); Unrot 4.67 (57.2k) "earn your screen time"; Brainrot 4.54 (23.6k); **SocialLite – Block Reels & Shorts 4.66 (20.5k, launched Jan 2026)**; Foqos 4.91 (6.5k, open-source NFC blocker); Focus Friend by Hank Green 4.84 (11.4k); Brainbuddy (quit PMO) 4.68 (26.1k); Covenant Eyes Victory Shield 4.34 (60.2k) | | | | |

Sources:
- Opal pricing and features: https://unrotten.app/blog/opal-screen-time-app/, https://www.screenbuddyapp.com/blog/opal-app-review, https://opal.so/help/what-is-take-a-break
- Opal revenue: https://www.revenuecat.com/blog/growth/kenneth-schlenker-sub-club-podcast-2026, https://www.buzzsprout.com/2432582/episodes/18334466-how-opal-reached-10m-arr-with-11-employees, https://noctralspy.com/en/apps/opal, https://x.com/cesaralvarezll/status/2032168334662242584
- one sec: https://unhookd.app/blog/one-sec-pricing-worth-it, https://detox.so/blog/one-sec-review, https://tutorials.one-sec.app/en/articles/10309122
- ScreenZen: https://apps.apple.com/app/id1541027222, https://nibble-app.com/blog/screenzen
- Jomo: https://apps.apple.com/US/app/id1609960918
- Brick: https://www.entrepreneur.com/business-news/these-founders-built-a-device-that-solves-phone-addiction, https://biztimes.com/jump-start-germantown-startup-brick-aims-to-temporarily-block-distractions-on-smartphones, https://www.cnn.com/cnn-underscored/reviews/the-brick, https://marketliva.com/brick-app-blocker-review/
- Clearspace: https://apppricinglab.com/app/apple/1572515807
- Roots: https://techcrunch.com/2024/06/20/roots-introduces-a-screen-time-app-for-tracking-digital-dopamine/, https://www.appbrain.com/appstore/roots-screen-time-control/ios-6446800962
- Unpluq: https://whatifididnt.com/blog/unpluq-review/, https://screenfreezone.com/reviews/unpluq/
- Refocus: https://apps.apple.com/app/id1645639057, https://apppricinglab.com/app/apple/1645639057
- minulo, Skerrick, Spool, Hardcore Focus, SocialLite, UNDOOMED: App Store descriptions via `https://itunes.apple.com/lookup?id=6809352229` (and ids 6822374456, 6749428484, 6746370343, 6757661674, 6751837079)
- BlockerX: https://alternativeto.net/software/blockerx/about, https://www.softwaresuggest.com/blockerx, https://www.pissedconsumer.com/blockerx/RT-F.html
- Lock Me Out: https://alternativeto.net/software/lock-me-out/about, https://appgoblin.info/apps/com.teqtic.lockmeout
- Freedom prices are from memory: **check** them at freedom.to.

### A.2 How the apps handle Reels and Shorts (the key point for KickThat)

iOS gives a third-party app **no way to see which screen is open inside another app**. Screen Time tokens cover a whole app, a whole category or a web domain. Skerrick says it plainly: "Skerrick can't see which screen you're on, so the ration covers the whole app." The iOS apps that block Reels only all use one of three patterns:

1. **Shield the app and offer a "clean" web wrapper (minulo, SocialLite, UNDOOMED).** Shield the native Instagram/YouTube app. The shield's button opens the blocker app, which loads instagram.com / m.youtube.com in a WKWebView and hides Reels, Shorts, Explore and suggested posts with injected CSS/JS. DMs, Stories and posts from people you follow keep working, and a Reel sent in a DM plays once with no feed. UNDOOMED says TikTok and Snapchat can't be filtered because "their web versions expose too little." SocialLite reached **20.5k ratings in 11 months**, which suggests strong demand. Risk: App Review **5.2.2** (you must be "specifically permitted" by the third party's terms to display its content) and Meta/Google ToS. Web layouts also change often. (Sources: the App Store descriptions above; guideline text at https://developer.apple.com/app-store/review/guidelines/)
2. **Ration the whole app (Skerrick, Opal open limits, one sec "Delayed" mode).** Use short per-visit or hourly allowances through `DeviceActivityEvent` thresholds, with friction at the limit.
3. **Block the web paths only.** Blocking `instagram.com/reels` in Safari is possible with full-URL filtering (NEURLFilter, iOS 26) or a Safari Web Extension, but this does nothing inside the native app.

On **Android** an AccessibilityService can read the view tree. Apps find the Reels/Shorts player (for example the resource id `com.instagram.android:id/tab_clips` reported in https://dev.to/vishal_pathak_209/i-reverse-engineered-youtube-to-delete-just-the-shorts-here-is-the-code-3b84, **unverified**, and IDs change) and press Back. Open-source examples: https://github.com/caasion/FeedLock, https://github.com/atick-faisal/Shorts-Blocker. Play apps that do this include https://play.google.com/store/apps/details?id=com.focsy and https://play.google.com/store/apps/details?id=com.amy.blocky.

### A.3 What users love and what they complain about

- **Love:** friction instead of a ban (one sec, ScreenZen), a free tool with no paywall (ScreenZen's 4.86 on 56k ratings), a physical object that makes unblocking take effort (Brick's 4.94 on 63k ratings is the highest in the category), keeping DMs while losing the feed (minulo, SocialLite), and streaks or gems (Opal).
- **Complaints:**
  - **Opal:** expensive subscription, billed $99.99 at the end of the trial, limits shown as reached when the app wasn't opened, buggy at times, and blocking can be switched off in iOS Settings in one step. (https://appshunter.io/ios/app/opal-screen-time-control/id1497465230, https://www.getfaithlock.com/resources/opal-app-review, https://community.opalapp.com/t/feedback-on-the-new-update-to-opal/10891)
  - **Brick:** scheduled unbrick fails, turning the phone off can unbrick it, getting locked out after forgetting to allow an app, NFC taps that need 2–3 tries, and $59 feels expensive. (https://www.cnn.com/cnn-underscored/reviews/the-brick, https://marketliva.com/brick-app-blocker-review/)
  - **one sec:** easy to tap through, and setup through Shortcuts is fiddly; an iOS 27 import bug is filed as FB24252363 (https://tutorials.one-sec.app/en/articles/10309122).
  - **BlockerX:** high price, billing disputes, login problems (https://www.pissedconsumer.com/blockerx/RT-F.html).
  - **Across the category:** Screen Time callbacks fire late or never (Part B). Every app inherits these bugs.

### A.4 Research on friction and pause interventions

- **Grüning, Riedel & Lorenz-Spreen (2023), PNAS, "Directing smartphone use through the self-nudge app one sec."** Field study: N=280, 6 weeks. In **36%** of attempts to open a target app, the user closed it again after the pause. Attempts fell **37%** compared with week 1. Actual opens of target apps fell **57%** after 6 weeks. In a preregistered online experiment (N=500), **the option to dismiss had the strongest effect, the time delay helped, and the deliberation message alone had no effect**. https://pmc.ncbi.nlm.nih.gov/articles/PMC9974409, https://one-sec.app/max-planck-study. Caveat: one sec's founder is a co-author.
- **Haliburton, Grüning, Riedel, Schmidt & Terzimehić (CHI 2024).** Logs from **N=1,039** one sec users over an average of **13.4 weeks**, plus a survey of 249. More than 80% of interventions targeted social media (mostly Instagram). Overall, users continued to the app on 67% of attempts and dismissed 33%. Open attempts per day fell (exponential decline, τ=−0.772). **The dismissal rate also fell over time** (τ=−0.721), which the authors read as later opens being more intentional. 26.9% of users took breaks from the app (mean 9.15 days) and "quickly rebound" into overuse when they came back. 90% kept the default breathing exercise and duration. https://www.medien.ifi.lmu.de/pubdb/publications/pub/haliburton2024chi/haliburton2024chi.pdf. Design lesson: friction habituates (Skerrick's escalating wait is a direct answer to this), so vary it and escalate it.
- **Allcott, Gentzkow & Song (2022), AER 112(7), "Digital Addiction."** Letting people set limits on their future screen time cut use of the targeted apps by **22 min/day (17%)** (working-paper figure). The model attributes **31%** of social media use to self-control problems. Temporary incentives had **persistent** effects, which points to habit formation. https://www.aeaweb.org/doi/10.1257/aer.20210867, https://www.nber.org/papers/w28936

---

## Part B: iOS tech (iOS 26 to 27)

### B.1 The Screen Time stack

| Piece | What it is | Key facts |
|---|---|---|
| **FamilyControls** | Authorization and the picker | `AuthorizationCenter.shared.requestAuthorization(for: .individual)` (iOS 16+) for self-control apps. Status values: `.notDetermined/.denied/.approved`, plus **`.approvedWithDataAccess` (iOS 26.4+)**. A switch with no `default` stops compiling on the 26.4 SDK. `FamilyActivityPicker` returns **opaque tokens** (`ApplicationToken`, `ActivityCategoryToken`, `WebDomainToken`), never bundle IDs. https://developer.apple.com/documentation/familycontrols/familyactivitypicker |
| **iOS 26.4 data access** | `FamilyActivityData`, `DeviceActivityData.activityData(filteredBy:using:)` return bundle IDs and domains | Separate entitlement `com.apple.developer.family-controls.app-and-website-usage`; **customer installs only in the EU**. Source: SDK-verified notes at https://github.com/Siddhu7007/screen-time-api-agent-skill (guides 00, 02, 04) |
| **ManagedSettings** | `ManagedSettingsStore` (named stores) | `shield.applications`, `shield.applicationCategories` (`.specific(_, except:)` / `.all(except:)`), `shield.webDomains`, `shield.webDomainCategories`, `webContent.blockedByFilter`, `application.denyAppRemoval`. **iOS 26.5:** `ManagedSettingsStore.stores`, `isActive`, `deleteStore()`, token expiry via `tokensDidExpire` + `refresh(_:)`. The system "doesn't guarantee that the settings you specify govern the device's behavior." https://developer.apple.com/documentation/managedsettings/managedsettingsstore |
| **Web content filter** | `WebContentSettings.FilterPolicy` | `.none`, `.auto(domains, except:)` ("The system blocks adult content", Apple's built-in adult filter), `.specific(domains)`, `.all(except:)`. **Max 50 domains plus 50 exceptions.** https://developer.apple.com/documentation/managedsettings/webcontentsettings/filterpolicy. A side effect confirmed by Apple engineers: **Safari Private Browsing is disabled** while a filter is set (https://developer.apple.com/forums/thread/729808). One developer saw a list of about 100 domains block nothing, silently (https://developer.apple.com/forums/thread/730444) |
| **App shield limit** | Tokens per store | Reported as about 50 apps per `shield.applications`; Unpluq says iOS caps it at 49 **(unverified)**. For larger sets, use categories with `except`. |
| **DeviceActivity** | `DeviceActivityCenter.startMonitoring(name, during: schedule, events:)` | **Minimum interval 15 min**; event intervals up to 1 week; **max 20 monitored activities** (`.excessiveActivities`). For shorter waits, use `warningTime` (for example a 15-min interval with `warningTime` 10 min gives a callback at +5 min). https://developer.apple.com/forums/thread/736496, https://developer.apple.com/documentation/deviceactivity/deviceactivityschedule, react-native-device-activity README ("hard limit on 20 monitors") |
| **DeviceActivityMonitor ext** | Callbacks: `intervalDidStart/End`, `eventDidReachThreshold`, `*WillStart/EndWarning` | **About 6 MB memory limit** (EXC_RESOURCE "limit=6 MB", jetsam highwater). No supported way to raise it (https://developer.apple.com/forums/thread/735454, https://developer.apple.com/forums/thread/823431). Keep it tiny: no RN, no analytics SDKs. It can write ManagedSettings and the App Group. |
| **ShieldConfiguration ext** | `ShieldConfigurationDataSource` returns `ShieldConfiguration` | Sets title, subtitle, icon, colors, blur, and the primary and secondary labels. **iOS 26.4:** `secondaryButtonSubmenuItems` (up to 3 items plus a system Cancel). Static only: no custom views, animation, text input or timers. |
| **ShieldAction ext** | `ShieldActionDelegate.handle(action:for:completionHandler:)` | Responses: `.none`, `.close`, `.defer`, and **`.openParentalControlsApp` (iOS 26.5+)**: "open your parental controls app that is responsible for shielding the application" (https://developer.apple.com/documentation/managedsettings/shieldactionresponse/openparentalcontrolsapp; confirmed in the doc JSON as introducedAt 26.5). Before 26.5, Apple said: "There is not a supported way to do this… private API… should be rejected in App Review" (https://developer.apple.com/forums/thread/766644). |
| **DeviceActivityReport ext** | SwiftUI usage charts rendered inside your app | Read-only sandbox: **no network, and App Group writes are silently dropped**, so usage data can't leave the extension (https://developer.apple.com/forums/thread/818297, https://developer.apple.com/forums/thread/809823). Memory limit about 100 MB (forum, **unverified**). Use it only to *display* charts; store streak data from the monitor extension. |
| **iOS 27.0 SDK** | — | **No new, deprecated or renamed** FamilyControls, ManagedSettings or DeviceActivity symbols (SDK diff by https://github.com/Siddhu7007/screen-time-api-agent-skill/releases/tag/v1.1.0). iOS 27's Screen Time changes went to Apple's own parental controls (https://habitdoom.com/blog/wwdc-2026-screen-time-wishlist, **secondary**). |

### B.2 How the leaders do "pause → breathe → open"

- **one sec** uses **Shortcuts personal automations** ("When Instagram is opened → run one sec"), not a shield, so its overlay can be a full custom UI. iOS 27 added automatic installation of automations ("Add Intervention to Shortcuts"), but there is an open import bug (FB24252363). A user can switch the automation off in Settings. https://tutorials.one-sec.app/en/articles/10309122, https://www.browwwser.com/resources/one-sec-app-review-2026/
- **Opal / Screen Time–based apps:** the shield's primary button is handled in the ShieldAction extension. Before iOS 26.5 the only supported route to the app was a **local notification the user taps** ("tap to unlock"). That route needs notification permission, can be held back by Focus, and costs an extra tap. The unlock itself is: remove the token from the store and start a short `DeviceActivity` schedule whose end (or warning) re-adds the shield. Opal's "Take a Break" is 1–15 min. https://opal.so/help/what-is-take-a-break, https://developer.apple.com/forums/thread/766644
- **From iOS 26.5:** return `.openParentalControlsApp` from the ShieldAction extension, and the system opens your app directly. This is how minulo's "Open in minulo" button can work. Keep the notification fallback for iOS 17–26.4.
- **Timed unlock bugs:**
  - `intervalDidEnd` not firing for a non-repeating timed unlock on iOS 26.3.1 (no reply from Apple): https://developer.apple.com/forums/thread/820956.
  - `intervalDidStart` never called on 26.3.1: https://developer.apple.com/forums/thread/819224.
  - `intervalDidEnd` only firing after `stopMonitoring()`: https://developer.apple.com/forums/thread/774285.
  - **Thresholds firing almost immediately on iOS 26.2.** Apple DTS called it "a known iOS 26 issue" and said it was **fixed in iOS 26.5 beta 1**. A developer warns that it has recurred about monthly. Workaround: ignore callbacks within about 50 s of scheduling. https://developer.apple.com/forums/thread/814559, https://developer.apple.com/forums/thread/811305
  - **DeviceActivityReport extension never launching on iOS 26.4:** https://developer.apple.com/forums/thread/821625
  - **Some fixes reported in threads:** ask the user to grant Screen Time access again, turn off Low Power Mode, free up storage, restart (README of react-native-device-activity).
- **Web filter bugs:**
  - `.specific(domains)` **does not block in Safari on iOS 26** (it works in Chrome and Firefox), while `.all(except:)` works: https://developer.apple.com/forums/thread/805209.
  - **Regression on iOS 26.6:** `.specific(…)` blocks *adult content* too, as if it were `.auto` (FB22890915): https://developer.apple.com/forums/thread/828215 (title seen; the page returned HTTP 429 during fetch, so details are **unverified**).
  - A deny list that worked on iOS 18 broke on 26: https://developer.apple.com/forums/thread/809650.
  - WebKit `WKScreenTimeConfigurationObserver` crash on 26.2: https://origin-devforums.apple.com/forums/thread/824225.

### B.3 Network Extension options for a large porn list

| Option | Covers | Consumer App Store? | Notes |
|---|---|---|---|
| **`webContent.blockedByFilter = .auto`** (ManagedSettings) | Safari and WebKit apps (Chrome/Firefox on iOS use WebKit) | Yes, with the Family Controls entitlement you already need | Apple's own adult classifier plus 50 extra domains. Zero server cost. Disables Private Browsing (a plus for us). |
| **URL Filter: `NEURLFilterManager` + `NEURLFilterControlProvider` (iOS 26.0+)** | **System-wide HTTP/HTTPS by full URL**, "via Apple networking APIs, such as WebKit and URLSession"; apps on other stacks can call `NEURLFilter.verdict(for:)` voluntarily | "supports both consumer as well as enterprise deployments… managed and unmanaged devices" (WWDC25 session 234). TN3134 lists no supervision restriction. | You run a **PIR server** (key = URL, value 1) and a **Privacy Pass issuer**, ship a **Bloom-filter prefilter** (no false negatives; positives are checked with PIR), and set up an **Oblivious HTTP gateway**. Apple hosts the relay, and that relay needs **a capability you must apply for; Apple validates your server before approval; required for App Store/TestFlight, development builds exempt**. Developers still hit "url-filter-provider not supported on iOS" at export (Feb 2026), and Apple's certification queue was delayed (2025). Error 10 = `internalError`, often a malformed Bloom filter. https://developer.apple.com/videos/play/wwdc2025/234/, https://developer.apple.com/documentation/networkextension/filtering-traffic-by-url, https://developer.apple.com/forums/thread/815702, https://developer.apple.com/forums/thread/791352, https://developer.apple.com/forums/thread/840630. One forum post notes that Apple's Platform Deployment guide says URL Filter "Requires supervision", which conflicts with WWDC (https://developer.apple.com/forums/thread/811980, **unresolved**). |
| **Content filter (`NEFilterDataProvider`)** | All traffic, flow by flow | **No.** iOS: "supervised devices only", "apps using Screen Time APIs" **only on child devices** (child authorization by a parent), or per-app on managed devices | TN3134: https://developer.apple.com/documentation/technotes/tn3134-network-extension-provider-deployment. Not usable for an adult self-control app. |
| **DNS proxy (`NEDNSProxyProvider`)** | All DNS | **No.** Supervised, or per-app on managed devices (TN3134) | — |
| **DNS settings (`NEDNSSettingsManager`, iOS 14+)** | System-wide encrypted DNS (DoH/DoT) to *your* resolver | Yes. "If you provide a public DNS service, you can write an app" (WWDC20 10047) | You run (or buy) a DoH resolver that blocks a porn list. The user must turn it on in Settings > VPN & Network > DNS **and can turn it off there**. It works across all apps, but browsers with their own DoH, and VPNs, can bypass it. https://developer.apple.com/videos/play/wwdc2020/10047 |
| **Packet tunnel VPN (Covenant Eyes-style)** | All traffic | Yes, but guideline **5.4**: VPN apps must use NEVPNManager and be offered by an **organization** account; "Parental control, content blocking, and security apps… from approved providers may also use the NEVPNManager API." It takes the VPN slot, drains battery, and users turn it off. | https://developer.apple.com/app-store/review/guidelines/ |

### B.4 Entitlements, App Review, timelines

- **Family Controls (Distribution)** is requested at https://developer.apple.com/contact/request/family-controls-distribution, **once per bundle ID**: the app plus each extension (ActivityMonitor, ShieldAction, ShieldConfiguration, and Report if used), so 4–5 forms. After approval, add "Family Controls (Distribution)" to each App ID by hand. Until approval you are "stuck with local development builds in Xcode… you can't even build an Expo Dev Client" (react-native-device-activity README).
- **2026 timelines:** reports range from 24 hours to more than a month. Threads from March to May 2026 show 10–20+ days with no status; Apple staff mention a backlog and suggest a code-level support ticket with the Team ID and bundle IDs. https://developer.apple.com/forums/thread/809190, https://developer.apple.com/forums/thread/826427, https://developer.apple.com/forums/thread/827181, https://developer.apple.com/forums/thread/818553. Plan for **2–6 weeks**, and file on day 1.
- **Rejections seen:**
  - 2.5.1 for using `blockedApplications` to *hide* apps: https://developer.apple.com/forums/thread/776058.
  - An automated check saying the app "uses one or more Screen Time APIs but was not submitted with the Family Controls entitlement" (sometimes a false positive, sometimes leftover code): https://developer.apple.com/forums/thread/822078.
  - Entitlement approved for the main app but not the extension: https://developer.apple.com/forums/thread/779449.
  - Using a private API to open the parent app risks termination of the developer account (forum 766644).
  - **5.2.2** applies to Instagram/YouTube web wrappers.
  - **1.1.4:** the app must not show sexual content, so marketing copy and in-app examples must stay clean. Apple rates porn-recovery apps 12+ or 17+.
- **URL Filter:** a separate OHTTP-relay capability application plus server validation (see B.3).

### B.5 React Native / Expo

**react-native-device-activity (kingstinct)**: https://github.com/kingstinct/react-native-device-activity (cloned and read)
- npm `latest` **0.6.1** (2026-02-19); last commit 2026-03-09 (docs). Peer deps: `expo >=52`, `react-native >=0.76`. The example app runs on **Expo 52 / RN 0.76.9**. **Expo SDK 58 is not tested upstream, so we must test it ourselves.**
- The config plugin (needs `appleTeamId`, `appGroup`) uses `@kingstinct/expo-apple-targets` 0.1.19 to add 3 targets on prebuild: `ActivityMonitorExtension`, `ShieldAction`, `ShieldConfiguration`. Needs a custom dev client, a physical device, and iOS ≥15.1. **No DeviceActivityReport target.**
- **What it supports:** authorization (with polling), picker views (inline, native sheet, and "Persisted" variants by id), `startMonitoring` with schedules and threshold events, `blockSelection/unblockSelection`, `enableBlockAllMode`, allowlists, `updateShield`/`updateShieldWithId` (config is stored in App Group UserDefaults), shield button actions, `setWebContentFilterPolicy({type:'auto'|'specific'|'all'})`, and actions run natively inside the monitor process (block, unblock, notification, `sendHttpRequest`, badge). It also has `userDefaultsSet/Get`, `getEvents()` history, and `onDeviceActivityMonitorEvent` (only while the app is alive).
- **Gaps for us:**
  1. **`ShieldActionExtension.swift` only returns `.close` or `.defer`. It has no `.openParentalControlsApp`.** Its `openApp` action calls `NSExtensionContext().open("device-activity://")`, which doesn't work (open issue #81). **We need a patch or fork** that returns `.openParentalControlsApp` when the action asks for it on iOS ≥26.5.
  2. No support for iOS 26.4 submenu items or 26.5 token refresh and store lifecycle.
  3. **Open issues:** #96 an invalid base64 selection crashes the app (force-unwrap); #95 the picker auto-promotes single apps to a category; #66 `onSelectionChange` doesn't fire; #69 revoke fails. https://github.com/kingstinct/react-native-device-activity/issues
  4. The README says the picker "is prone to crashes", so add a fallback view behind it.
- **Alternatives:**
  - `expo-app-blocker` 0.1.79 (updated 2026-11-19): iOS FamilyControls, ManagedSettings and DeviceActivity, plus Android usage-stats blocking. https://www.jsdelivr.com/package/npm/expo-app-blocker. Less mature, **check**.
  - `react-native-screen-time-api` 0.3.9: picker and shield only, low usage. https://github.com/NoodleOfDeath/react-native-screen-time-api
  - **Recommended: write our own Expo module** (Swift) with the extension targets added by `@bacons/apple-targets`. The extensions must be **pure Swift** anyway because of the 6 MB limit. We can borrow the library's App Group data model.

### B.6 Android equivalents

- **UsageStatsManager** (`PACKAGE_USAGE_STATS`, granted by the user in Settings): poll `queryEvents` for the foreground app, then draw an overlay (`SYSTEM_ALERT_WINDOW`) or launch a block activity. This catches whole apps only.
- **AccessibilityService** is what makes Reels-only blocking possible: watch `TYPE_WINDOW_STATE_CHANGED`/content changes, match the Reels/Shorts views, and call `performGlobalAction(GLOBAL_ACTION_BACK)`. **Play policy:** blockers are **not** accessibility tools ("monitoring apps", "automation tools" are named as non-qualifying). So you need an in-app **prominent disclosure + affirmative consent**, kept separate from other disclosures, plus the **Accessibility declaration in Play Console with a video**. Autonomous AI-driven actions are prohibited; deterministic rules are fine. https://support.google.com/googleplay/android-developer/answer/10964491. **Android 17 Advanced Protection Mode reportedly revokes accessibility access from non-tool apps** (https://android.gadgethacks.com/news/android-17-beta-2-blocks-popular-automation-apps/, **unverified**).
- **VpnService** local filtering for porn DNS/SNI: allowed core uses include "Parental control and enterprise management apps", "Device security apps (… firewall)", and "App usage tracking". You must declare it, document it in the listing, encrypt to the tunnel endpoint, and never monetize traffic. https://support.google.com/googleplay/android-developer/answer/12564964
- **Uninstall protection:** Device Admin or Accessibility tricks; Play scrutinizes these. Lock Me Out and BlockerX use this pattern.

---

## Recommended architecture for KickThat's blocker

**Targets** (Expo prebuild; config plugin based on `@bacons/apple-targets`; App Group `group.app.kickthat`; Keychain group for the "strict" secret):

1. **KickThat app (RN/Expo 58):** onboarding, picker, rules UI, breathe screen, streaks. A native module `KickThatShield` (Swift) wraps FamilyControls, ManagedSettings and DeviceActivity. Fork the ideas from react-native-device-activity rather than depending on 0.6.1.
2. **ShieldConfiguration ext (Swift):** reads `shield.<selectionId>` from App Group UserDefaults. Copy is addiction-aware ("Reels again? Take 3 breaths first."), it shows the day's streak and urge count in the subtitle, and the primary button reads "Breathe to open" with a secondary "I'm done". On 26.4+, a submenu: "Emergency", "Why am I here?".
3. **ShieldAction ext (Swift):** on primary: write `pending = {selectionId, appTokenData, ts}` to the App Group, increment `attemptsToday`, then:
   - iOS ≥26.5: `completionHandler(.openParentalControlsApp)`.
   - Below 26.5: post a local notification ("Tap to breathe"; deep link `kickthat://breathe?sel=…`) and return `.defer`.
   - On secondary: log a **win** (urge resisted) and return `.close`.
4. **DeviceActivityMonitor ext (Swift, <6 MB, no RN, no SDKs):** re-applies shields at `intervalDidStart`, pass-expiry warnings and thresholds; reconciles from App Group state on every callback; writes event history for streaks.
5. **DeviceActivityReport ext (optional, Swift):** the "time saved" charts screen only. Never a source of truth.
6. **Phase 2:** an **NEURLFilterControlProvider** ext (porn URL filter) or a DNS-settings app config (see below).

**Data flow:** App ⇄ App Group UserDefaults (versioned keys: `selections`, `rules`, `shield.*`, `pass.*`, `events`, `attemptsToday`) ⇄ extensions. Extensions never talk to each other directly. The source of truth is "desired state" in the App Group, and every process runs `reconcile()` → ManagedSettings. Use named stores: `base` (always-on blocks), `schedule`, `strict`, `porn`. A pass toggles only its own token in `base`. A Darwin notification tells a running app to refresh. Server sync (Supabase) carries streaks and accountability only. **No usage data leaves the device** (privacy and App Review).

**Pause → breathe → 5-minute pass:**
1. The user taps Instagram. The shield appears (store `base`).
2. "Breathe to open" → ShieldAction → KickThat opens (26.5+), or the user taps the notification.
3. The breathe screen: 3 slow breaths (≈15 s; **escalates** with `passesToday`: 15 → 30 → 60 → 90 s, reset at midnight, as Skerrick does). Then an intention line ("What do you want from Instagram?"), then **two equal buttons, "Not now" and "Open for 5 min"**. The PNAS result says the option to dismiss is the active ingredient.
4. On "Open for 5 min": remove the IG token from `base.shield.applications`, write `pass = {token, until: now+5m}`, and start a non-repeating monitor `pass-<id>`. Its interval is **now → now+15 min (the minimum)**, with `warningTime = 10 min` so `intervalWillEndWarning` fires at +5 min. Add an `DeviceActivityEvent` threshold of 5 min of IG use as a second trigger, and handle `intervalDidEnd` as a third. Each trigger runs `reconcile()`, which re-shields because `until` has passed. Then open `instagram://` (`LSApplicationQueriesSchemes`).
5. Belt and braces for the known callback bugs: `reconcile()` also runs on every app foreground and every ShieldConfiguration/ShieldAction invocation. Ignore threshold callbacks within 50 s of scheduling (the iOS 26.2 bug). Limit to one active pass at a time (the 20-monitor cap).
6. **Strict modes:**
   - "Lock-in" (Opal Deep Focus / Roots Monk Mode style): no pass button, and `denyAppRemoval = true` for the duration.
   - Optional NFC "KickThat key" (Brick/Foqos style, using Core NFC and any NTAG) as a phase-2 upsell.
   - Be honest in copy: a user can always revoke Screen Time access in Settings. Detect `authorizationStatus` changes on the next launch and alert the accountability partner.

**Reels/Shorts:** v1 rations and adds friction to the whole app (honest about iOS limits). v1.5 is an optional **"Clean Instagram" in-app web view** (the minulo/SocialLite pattern: shield → open KickThat → WKWebView with Reels/Explore hidden, DMs kept), behind a remote kill-switch, with legal review of 5.2.2 and Meta's terms first. Android gets real Reels-only blocking through AccessibilityService.

**Porn filter:**
- **Launch:** `store.porn.webContent.blockedByFilter = .auto(top50ExtraDomains, except: [])`. This gives Apple's adult classifier in Safari and all WebKit browsers, no server, and disables Private Browsing. Also shield `webDomainCategories` for adult categories, and add apps the user picks (Reddit, X, Telegram) to `base` for "porn-recovery mode". Avoid `.specific` (the iOS 26 Safari bug and the 26.6 regression).
- **Later "Fortress" tier**, in this order:
  - (a) **Encrypted DNS** via `NEDNSSettingsManager` to a DoH resolver with a big porn list (self-hosted, or a vendor such as a CleanBrowsing-style family resolver, **check** prices). Covers all apps; the user can switch it off.
  - (b) **NEURLFilter**, only once the OHTTP relay capability is approved: Bloom prefilter in the app plus a PIR server. Gives full-URL blocking such as `reddit.com/r/<nsfw>`.
  - Skip VPN (5.4 friction, battery, user churn).
- **Running cost:** the shield, `.auto` filter and monitor are on-device, so **$0**. A DoH resolver or PIR server costs about **$20–200/mo** at Beta and roughly 5–10× that at Growth (**check**). There are no per-user API costs.

## Risks

1. **The entitlement gate:** Family Controls (Distribution) needs 4–5 approvals (app plus each extension), with 2–6 week waits in 2026 and no dev-client builds until then. File today.
2. **Platform reliability:** DeviceActivity callbacks are flaky (intervalDidEnd/Start missing on 26.3.1, early thresholds on 26.2 that were "fixed" in 26.5 but recur, the Report extension not launching on 26.4). Passes can over-run or re-lock late, and reviews will blame KickThat. Mitigate with multi-trigger re-shielding, `reconcile()` on every touchpoint, and in-app diagnostics.
3. **The 6 MB monitor-extension limit:** any shared RN or analytics code crashes it. Extensions must be pure Swift.
4. **Bypassability:** the user can revoke Screen Time access, delete the app (unless `denyAppRemoval` is on), or change the time zone or clock. For an addiction app, "easy to bypass" is the top complaint (Opal), so pair the blocker with accountability and streak framing rather than promising an unbreakable lock.
5. **Web filter bugs:** `.specific` doesn't block in Safari on iOS 26, there's a 26.6 regression, the 50-domain cap, and lists of about 100 domains silently fail. Use `.auto` only and test it on every iOS point release.
6. **Opening the app from the shield is iOS 26.5+ only.** Older devices need notification permission and an extra tap. A private-API shortcut risks the developer account.
7. **react-native-device-activity:** no releases since Feb 2026, untested on Expo 58, no `.openParentalControlsApp`, crash on bad selections. Owning a native module is the safer choice.
8. **Reels-only blocking on iOS:** only possible with a web wrapper of Instagram/YouTube. App Review 5.2.2, Meta/Google ToS and DOM changes put it at high risk of breaking. Keep it optional and behind a remote flag.
9. **NEURLFilter:** needs a PIR server, Privacy Pass and an OHTTP gateway, plus Apple's server validation (delayed in 2025). Documents conflict on supervision. Treat it as a stretch goal.
10. **Habituation:** friction effects fade (CHI 2024: dismissal rates fall and users rebound after breaks). The pause must escalate and vary, and the rest of the recovery program has to carry long-term change.
11. **Android policy:** the Accessibility declaration and video, the VpnService declaration, and Android 17 Advanced Protection possibly revoking accessibility access (unverified).
12. **Content rating and marketing:** a porn-recovery app must never show explicit material (guideline 1.1.4). Ad networks also restrict "addiction" and sexual-health creatives.
