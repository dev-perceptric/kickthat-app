// What the block screen's buttons do.
// "Breathe to open" can't open KickThat directly before iOS 26.5, so it leaves a request in the
// App Group and sends a notification; tapping it opens the pause screen.
import ManagedSettings
import UserNotifications

class ShieldActionExtension: ShieldActionDelegate {
  override func handle(action: ShieldAction, for application: ApplicationToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
    completionHandler(respond(to: action))
  }

  override func handle(action: ShieldAction, for webDomain: WebDomainToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
    completionHandler(respond(to: action))
  }

  override func handle(action: ShieldAction, for category: ActivityCategoryToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
    completionHandler(respond(to: action))
  }

  private func respond(to action: ShieldAction) -> ShieldActionResponse {
    switch action {
    case .primaryButtonPressed:
      if KickThatShared.isHard {
        KickThatShared.countBackedOut()
        return .close
      }
      KickThatShared.defaults.set(Date().timeIntervalSince1970, forKey: KickThatShared.Key.passRequestedAt)
      sendOpenNotification()
      return .defer
    case .secondaryButtonPressed:
      KickThatShared.countBackedOut()
      return .close
    @unknown default:
      return .close
    }
  }

  private func sendOpenNotification() {
    let content = UNMutableNotificationContent()
    content.title = "Tap to take a breath"
    content.body = "KickThat opens the pause screen. Then you decide."
    content.userInfo = ["url": "kickthat://pause"]
    let request = UNNotificationRequest(identifier: "kickthat.pause", content: content, trigger: nil)
    UNUserNotificationCenter.current().add(request)
  }
}
