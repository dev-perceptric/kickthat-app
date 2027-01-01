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
    static let subtitle = "shieldSubtitle"
  }

  static func loadSelection() -> FamilyActivitySelection? {
    guard let data = defaults.data(forKey: Key.selection) else { return nil }
    return try? JSONDecoder().decode(FamilyActivitySelection.self, from: data)
  }

  static func saveSelection(_ selection: FamilyActivitySelection) {
    if let data = try? JSONEncoder().encode(selection) { defaults.set(data, forKey: Key.selection) }
  }

  static func count(_ selection: FamilyActivitySelection) -> Int {
    selection.applicationTokens.count + selection.categoryTokens.count + selection.webDomainTokens.count
  }

  static var isHard: Bool { defaults.string(forKey: Key.mode) == "hard" }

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
    if let selection = loadSelection(), inBlockHours(now), !passOpen(now) {
      store.shield.applications = selection.applicationTokens.isEmpty ? nil : selection.applicationTokens
      store.shield.applicationCategories = selection.categoryTokens.isEmpty ? nil : .specific(selection.categoryTokens)
      store.shield.webDomains = selection.webDomainTokens.isEmpty ? nil : selection.webDomainTokens
    } else {
      store.shield.applications = nil
      store.shield.applicationCategories = nil
      store.shield.webDomains = nil
    }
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
  static func grantPass(minutes: Int, now: Date = Date()) {
    let until = now.addingTimeInterval(TimeInterval(minutes * 60))
    defaults.set(until.timeIntervalSince1970, forKey: Key.passUntil)
    countPass(now)
    reconcile(now: now)

    let start = until.addingTimeInterval(-shortestScheduleSeconds - 60)
    let fields: Set<Calendar.Component> = [.year, .month, .day, .hour, .minute, .second]
    let schedule = DeviceActivitySchedule(
      intervalStart: Calendar.current.dateComponents(fields, from: start),
      intervalEnd: Calendar.current.dateComponents(fields, from: until),
      repeats: false
    )
    let center = DeviceActivityCenter()
    center.stopMonitoring([passActivity])
    try? center.startMonitoring(passActivity, during: schedule)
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

  static func clearAll() {
    let center = DeviceActivityCenter()
    center.stopMonitoring()
    store.clearAllSettings()
    for key in [Key.selection, Key.mode, Key.adultFilter, Key.scheduleOn, Key.scheduleStart, Key.scheduleEnd, Key.passUntil, Key.passRequestedAt, Key.backedOut, Key.backedOutDay, Key.passesDay, Key.passesToday, Key.title, Key.subtitle] {
      defaults.removeObject(forKey: key)
    }
  }
}
