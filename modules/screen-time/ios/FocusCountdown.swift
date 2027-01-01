import ActivityKit
import Foundation

enum FocusCountdown {
  static func start(until: Date) {
    guard ActivityAuthorizationInfo().areActivitiesEnabled, until > Date() else { return }
    // Asking twice returns the session that is already running, and that one has its countdown.
    guard !Activity<FocusAttributes>.activities.contains(where: { $0.content.state.endsAt > Date() }) else { return }
    // After the stale date iOS draws it again as finished, even when the app isn't running.
    let content = ActivityContent(state: FocusAttributes.ContentState(endsAt: until), staleDate: until)
    _ = try? Activity.request(attributes: FocusAttributes(startedAt: Date()), content: content)
  }

  /// Takes finished countdowns away. iOS only lets the app do this while it's open.
  static func tidy() {
    Task {
      for activity in Activity<FocusAttributes>.activities where activity.content.state.endsAt <= Date() {
        await activity.end(nil, dismissalPolicy: .immediate)
      }
    }
  }
}
