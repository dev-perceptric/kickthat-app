// Shared by the app's Screen Time module and all three extensions (each folder links here).
// Every piece calls reconcile(), which works out the wanted state from the App Group and applies it.
// Apple's callbacks can be late or missed, so the app also calls it on every launch and foreground.
import DeviceActivity
import FamilyControls
import Foundation
import ManagedSettings

enum KickThatShared {
  static let group = "group.app.kickthat"
  static var defaults: UserDefaults { UserDefaults(suiteName: group) ?? .standard }
  static let store = ManagedSettingsStore(named: ManagedSettingsStore.Name("kickthat"))
  static let scheduleActivity = DeviceActivityName("kickthat.schedule")
  static let passActivity = DeviceActivityName("kickthat.pass")
  static let focusActivity = DeviceActivityName("kickthat.focus")
  static let limitActivity = DeviceActivityName("kickthat.limit")
  /// Wakes once at midnight to lift a limit that was turned off or changed after it was reached.
  static let resetActivity = DeviceActivityName("kickthat.reset")
  static let limitEvent = DeviceActivityEvent.Name("kickthat.limit")

  /// iOS 26 can report a limit as reached almost at once. The shortest limit is 15 minutes, so that can't be real.
  static let falseAlarmSeconds: TimeInterval = 50
  /// Stops a broken event from starting the count again and again.
  static let mostFalseAlarms = 3
  static let extraMinutes = 5

  /// Apple will not run a schedule shorter than 15 minutes.
  static let shortestScheduleSeconds: TimeInterval = 15 * 60

  enum Key {
    static let selection = "selection"
    static let mode = "mode"
    static let adultFilter = "adultFilter"
    static let scheduleOn = "scheduleOn"
    static let scheduleStart = "scheduleStart"
    static let scheduleEnd = "scheduleEnd"
    static let passUntil = "passUntil"
    static let passRequestedAt = "passRequestedAt"
    static let backedOut = "backedOut"
    static let backedOutDay = "backedOutDay"
    static let passesDay = "passesDay"
    static let passesToday = "passesToday"
    static let title = "shieldTitle"
    static let focusUntil = "focusUntil"
    static let focusKeepsApps = "focusKeepsApps"
    static let limitMinutes = "limitMinutes"
    static let armedMinutes = "armedMinutes"
    static let limitArmedAt = "limitArmedAt"
    static let limitHitDay = "limitHitDay"
    static let falseAlarms = "falseAlarms"
    static let falseAlarmDay = "falseAlarmDay"
    static let extraDay = "extraDay"
    static let wipeAfterFocus = "wipeAfterFocus"
    static let subtitle = "shieldSubtitle"
  }

  static func loadSelection() -> FamilyActivitySelection? {
    guard let data = defaults.data(forKey: Key.selection) else { return nil }
    return try? JSONDecoder().decode(FamilyActivitySelection.self, from: data)
  }

  static func saveSelection(_ selection: FamilyActivitySelection) {
    guard let data = try? JSONEncoder().encode(selection) else { return }
    defaults.set(data, forKey: Key.selection)
    defaults.removeObject(forKey: Key.wipeAfterFocus)
  }

  static func count(_ selection: FamilyActivitySelection) -> Int {
    selection.applicationTokens.count + selection.categoryTokens.count + selection.webDomainTokens.count
  }

  static var isHard: Bool { defaults.string(forKey: Key.mode) == "hard" }
  static var isEarn: Bool { defaults.string(forKey: Key.mode) == "earn" }

  /// True during a focus session. Nothing in the app ends one early.
  static func focusOpen(_ now: Date = Date()) -> Bool {
    defaults.double(forKey: Key.focusUntil) > now.timeIntervalSince1970
  }

  /// True from the moment the daily limit is reached until midnight.
  static func limitHit(_ now: Date = Date()) -> Bool {
    defaults.string(forKey: Key.limitHitDay) == dayKey(now)
  }

  static func extraUsed(_ now: Date = Date()) -> Bool {
    defaults.string(forKey: Key.extraDay) == dayKey(now)
  }

  /// True when the block screen should only offer a way out.
  static func isLocked(_ now: Date = Date()) -> Bool {
    focusOpen(now) || isHard || (limitHit(now) && extraUsed(now))
  }

  /// A focus session beats everything. The daily limit beats block hours, and an open pass beats both of those.
  static func shouldShield(_ now: Date) -> Bool {
    if focusOpen(now) { return true }
    return (limitHit(now) || inBlockHours(now)) && !passOpen(now)
  }

  /// Minutes after midnight.
  static func minuteOfDay(_ date: Date) -> Int {
    let parts = Calendar.current.dateComponents([.hour, .minute], from: date)
    return (parts.hour ?? 0) * 60 + (parts.minute ?? 0)
  }

  /// True when block hours are off (always on) or now is inside them. Handles hours that cross midnight.
  static func inBlockHours(_ now: Date) -> Bool {
    guard defaults.bool(forKey: Key.scheduleOn) else { return true }
    let minute = minuteOfDay(now)
    let start = defaults.integer(forKey: Key.scheduleStart)
    let end = defaults.integer(forKey: Key.scheduleEnd)
    return start <= end ? (minute >= start && minute < end) : (minute >= start || minute < end)
  }

  static func passOpen(_ now: Date) -> Bool {
    defaults.double(forKey: Key.passUntil) > now.timeIntervalSince1970
  }

  static func reconcile(now: Date = Date()) {
    if defaults.bool(forKey: Key.wipeAfterFocus), !focusOpen(now) {
      for key in [Key.selection, Key.focusUntil, Key.focusKeepsApps, Key.wipeAfterFocus] { defaults.removeObject(forKey: key) }
    }
    if let selection = loadSelection(), shouldShield(now) {
      store.shield.applications = selection.applicationTokens.isEmpty ? nil : selection.applicationTokens
      store.shield.applicationCategories = selection.categoryTokens.isEmpty ? nil : .specific(selection.categoryTokens)
      store.shield.webDomains = selection.webDomainTokens.isEmpty ? nil : selection.webDomainTokens
    } else {
      store.shield.applications = nil
      store.shield.applicationCategories = nil
      store.shield.webDomains = nil
    }
    // This setting looks like it covers every app on the phone, and the app says so. (check on device)
    store.application.denyAppRemoval = focusOpen(now) && defaults.bool(forKey: Key.focusKeepsApps) ? true : nil
    // Apple's built-in adult filter. `.specific` has Safari bugs on iOS 26, so only `.auto` is used.
    store.webContent.blockedByFilter = defaults.bool(forKey: Key.adultFilter) ? .auto() : nil
  }

  /// Starts or stops the repeating block-hours schedule so the monitor wakes at its edges.
  static func syncSchedule() {
    let center = DeviceActivityCenter()
    center.stopMonitoring([scheduleActivity])
    guard defaults.bool(forKey: Key.scheduleOn) else { return }
    let start = defaults.integer(forKey: Key.scheduleStart)
    let end = defaults.integer(forKey: Key.scheduleEnd)
    let schedule = DeviceActivitySchedule(
      intervalStart: DateComponents(hour: start / 60, minute: start % 60),
      intervalEnd: DateComponents(hour: end / 60, minute: end % 60),
      repeats: true
    )
    try? center.startMonitoring(scheduleActivity, during: schedule)
  }

  /// Opens the picked apps for a few minutes, then the monitor puts the shield back.
  /// The window starts in the past so it ends on time while still meeting Apple's 15-minute minimum. (check on device)
  /// Once the daily limit is reached, the only pass left is one short extra a day.
  static func grantPass(minutes asked: Int, now: Date = Date()) {
    if focusOpen(now) { return }
    var minutes = asked
    if limitHit(now) {
      if isHard || extraUsed(now) { return }
      defaults.set(dayKey(now), forKey: Key.extraDay)
      minutes = extraMinutes
    }
    let until = now.addingTimeInterval(TimeInterval(minutes * 60))
    defaults.set(until.timeIntervalSince1970, forKey: Key.passUntil)
    countPass(now)
    reconcile(now: now)
    wake(passActivity, at: until)
  }

  /// Asks the monitor to wake at a time, so the right state is applied even when the app is closed.
  private static func wake(_ activity: DeviceActivityName, at until: Date) {
    let start = until.addingTimeInterval(-shortestScheduleSeconds - 60)
    let fields: Set<Calendar.Component> = [.year, .month, .day, .hour, .minute, .second]
    let schedule = DeviceActivitySchedule(
      intervalStart: Calendar.current.dateComponents(fields, from: start),
      intervalEnd: Calendar.current.dateComponents(fields, from: until),
      repeats: false
    )
    let center = DeviceActivityCenter()
    center.stopMonitoring([activity])
    try? center.startMonitoring(activity, during: schedule)
  }

  /// Blocks the picked apps until a set time. Returns when it ends, or 0 when no apps are picked.
  static func startFocus(minutes: Int, keepApps: Bool, now: Date = Date()) -> Double {
    guard let selection = loadSelection(), count(selection) > 0 else { return 0 }
    if focusOpen(now) { return defaults.double(forKey: Key.focusUntil) }
    let until = now.addingTimeInterval(TimeInterval(minutes * 60))
    defaults.set(until.timeIntervalSince1970, forKey: Key.focusUntil)
    defaults.set(keepApps, forKey: Key.focusKeepsApps)
    defaults.set(0, forKey: Key.passUntil)
    reconcile(now: now)
    wake(focusActivity, at: until)
    return until.timeIntervalSince1970
  }

  /// The monitor can wake a moment early. Close to the end counts as the end, so apps don't stay blocked.
  static func focusEnded(now: Date = Date()) {
    let until = defaults.double(forKey: Key.focusUntil)
    if until - now.timeIntervalSince1970 < 60 { defaults.set(0, forKey: Key.focusUntil) }
  }

  /// Stopping an old pass can report it as ended. Only the pass that is really over gets cleared.
  static func passEnded(now: Date = Date()) {
    let until = defaults.double(forKey: Key.passUntil)
    if until - now.timeIntervalSince1970 < 60 { defaults.set(0, forKey: Key.passUntil) }
  }

  /// Counts use of the picked apps from midnight. Starting again resets the count, so it only happens when something changed.
  static func syncLimit(force: Bool = false, now: Date = Date()) {
    let minutes = defaults.integer(forKey: Key.limitMinutes)
    let center = DeviceActivityCenter()
    let selection = loadSelection() ?? FamilyActivitySelection()
    let wanted = minutes > 0 && count(selection) > 0
    // Screen Time drops its activities when access is turned off, so a missing one is started again too.
    let missing = wanted && !center.activities.contains(limitActivity)
    guard force || missing || minutes != defaults.integer(forKey: Key.armedMinutes) else { return }
    center.stopMonitoring([limitActivity])
    defaults.set(minutes, forKey: Key.armedMinutes)
    if limitHit(now), let midnight = Calendar.current.nextDate(after: now, matching: DateComponents(hour: 0, minute: 0), matchingPolicy: .nextTime) {
      wake(resetActivity, at: midnight)
    }
    guard wanted else { return }
    let event = DeviceActivityEvent(
      applications: selection.applicationTokens,
      categories: selection.categoryTokens,
      webDomains: selection.webDomainTokens,
      threshold: DateComponents(hour: minutes / 60, minute: minutes % 60)
    )
    let day = DeviceActivitySchedule(
      intervalStart: DateComponents(hour: 0, minute: 0),
      intervalEnd: DateComponents(hour: 23, minute: 59),
      repeats: true
    )
    defaults.set(now.timeIntervalSince1970, forKey: Key.limitArmedAt)
    try? center.startMonitoring(limitActivity, during: day, events: [limitEvent: event])
  }

  static func limitReached(now: Date = Date()) {
    if now.timeIntervalSince1970 - defaults.double(forKey: Key.limitArmedAt) < falseAlarmSeconds {
      let today = defaults.string(forKey: Key.falseAlarmDay) == dayKey(now) ? defaults.integer(forKey: Key.falseAlarms) : 0
      guard today < mostFalseAlarms else { return }
      defaults.set(dayKey(now), forKey: Key.falseAlarmDay)
      defaults.set(today + 1, forKey: Key.falseAlarms)
      syncLimit(force: true, now: now)
      return
    }
    defaults.set(dayKey(now), forKey: Key.limitHitDay)
    defaults.set(0, forKey: Key.passUntil)
    reconcile(now: now)
  }

  static func endPass() {
    defaults.set(0, forKey: Key.passUntil)
    reconcile()
  }

  static func dayKey(_ date: Date) -> String {
    let parts = Calendar.current.dateComponents([.year, .month, .day], from: date)
    return "\(parts.year ?? 0)-\(parts.month ?? 0)-\(parts.day ?? 0)"
  }

  /// Passes taken today. Resets at midnight. The app uses it to make each wait longer.
  static func passesToday(_ now: Date = Date()) -> Int {
    defaults.string(forKey: Key.passesDay) == dayKey(now) ? defaults.integer(forKey: Key.passesToday) : 0
  }

  static func countPass(_ now: Date) {
    let today = passesToday(now)
    defaults.set(dayKey(now), forKey: Key.passesDay)
    defaults.set(today + 1, forKey: Key.passesToday)
  }

  /// Times they chose to back out today. Resets at midnight.
  static func backedOutToday(_ now: Date = Date()) -> Int {
    defaults.string(forKey: Key.backedOutDay) == dayKey(now) ? defaults.integer(forKey: Key.backedOut) : 0
  }

  static func countBackedOut(_ now: Date = Date()) {
    let today = backedOutToday(now)
    defaults.set(dayKey(now), forKey: Key.backedOutDay)
    defaults.set(today + 1, forKey: Key.backedOut)
  }

  /// Deletes everything. A running focus session still ends on time, so deleting data is no way out of one.
  /// The picked apps are only kept until then, and reconcile() removes them.
  static func clearAll(now: Date = Date()) {
    let center = DeviceActivityCenter()
    let focusing = focusOpen(now)
    if focusing {
      center.stopMonitoring([scheduleActivity, passActivity, limitActivity, resetActivity])
      defaults.set(true, forKey: Key.wipeAfterFocus)
    } else {
      center.stopMonitoring()
      store.clearAllSettings()
      for key in [Key.selection, Key.focusUntil, Key.focusKeepsApps, Key.wipeAfterFocus] { defaults.removeObject(forKey: key) }
    }
    for key in [Key.mode, Key.adultFilter, Key.scheduleOn, Key.scheduleStart, Key.scheduleEnd, Key.passUntil, Key.passRequestedAt, Key.backedOut, Key.backedOutDay, Key.passesDay, Key.passesToday, Key.title, Key.subtitle, Key.limitMinutes, Key.armedMinutes, Key.limitArmedAt, Key.limitHitDay, Key.falseAlarms, Key.falseAlarmDay, Key.extraDay] {
      defaults.removeObject(forKey: key)
    }
    if focusing { reconcile(now: now) }
  }
}
