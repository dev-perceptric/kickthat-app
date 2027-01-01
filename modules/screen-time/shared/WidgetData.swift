// What the app shares with the widgets through the App Group. Only a count: never the habit's name.
import Foundation

struct WidgetData {
  var startedAt: Double
  var days: Int
  var level: Int
  /// Picked in the app, so widgets match it even when the phone is set to another language.
  var language: String

  private static let startedAtKey = "widgetStartedAt"
  private static let daysKey = "widgetDays"
  private static let levelKey = "widgetLevel"
  private static let languageKey = "widgetLanguage"
  private static var defaults: UserDefaults { UserDefaults(suiteName: "group.app.kickthat") ?? .standard }

  /// Nil until the app has saved a count.
  static func load() -> WidgetData? {
    guard defaults.object(forKey: levelKey) != nil else { return nil }
    return WidgetData(
      startedAt: defaults.double(forKey: startedAtKey),
      days: defaults.integer(forKey: daysKey),
      level: defaults.integer(forKey: levelKey),
      language: defaults.string(forKey: languageKey) ?? "en"
    )
  }

  static func save(startedAt: Double, days: Int, level: Int, language: String) {
    defaults.set(startedAt, forKey: startedAtKey)
    defaults.set(days, forKey: daysKey)
    defaults.set(level, forKey: levelKey)
    defaults.set(language, forKey: languageKey)
  }

  static func clear() {
    for key in [startedAtKey, daysKey, levelKey, languageKey] { defaults.removeObject(forKey: key) }
  }

  /// Whole days at a moment, the same way the app counts them.
  func days(at date: Date) -> Int {
    guard startedAt > 0 else { return days }
    return max(0, Int((date.timeIntervalSince1970 - startedAt) / 86_400))
  }

  /// The next moment the count goes up, or nil when only the app can change it.
  func nextChange(after date: Date) -> Date? {
    guard startedAt > 0 else { return nil }
    return Date(timeIntervalSince1970: startedAt + Double(days(at: date) + 1) * 86_400)
  }
}
