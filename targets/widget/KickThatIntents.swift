// What Siri, Shortcuts and Control Center can open. Used by the widget and, through plugins/with-shortcuts.js, by the app.
// The names can show on a locked screen, so none of them says what someone is quitting.
import AppIntents
import Foundation

enum KickThatRoute {
  static let changed = Notification.Name("kickthat.route")
  private static let suite = "group.app.kickthat"

  /// Leaves a note for the app, which reads it as soon as it's open.
  static func open(_ route: String) {
    let defaults = UserDefaults(suiteName: suite)
    defaults?.set(route, forKey: "pendingRoute")
    defaults?.set(Date().timeIntervalSince1970, forKey: "pendingRouteAt")
    NotificationCenter.default.post(name: changed, object: nil)
  }
}

struct OpenHelpIntent: AppIntent {
  static let title: LocalizedStringResource = "Get help now"
  static let description = IntentDescription("Opens help to get through a hard moment.")
  static let openAppWhenRun = true

  @MainActor func perform() async throws -> some IntentResult {
    KickThatRoute.open("urge")
    return .result()
  }
}

struct OpenBreathingIntent: AppIntent {
  static let title: LocalizedStringResource = "Breathe with me"
  static let description = IntentDescription("Plays a few minutes of slow breathing.")
  static let openAppWhenRun = true

  @MainActor func perform() async throws -> some IntentResult {
    KickThatRoute.open("breathe")
    return .result()
  }
}

struct OpenFocusIntent: AppIntent {
  static let title: LocalizedStringResource = "Start a focus session"
  static let description = IntentDescription("Opens Focus, where you pick how long your apps rest.")
  static let openAppWhenRun = true

  @MainActor func perform() async throws -> some IntentResult {
    KickThatRoute.open("focus")
    return .result()
  }
}
