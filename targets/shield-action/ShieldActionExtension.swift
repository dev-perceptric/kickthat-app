// What the block screen's buttons do.
// "Breathe to open" leaves a request in the App Group. From iOS 26.5 it opens KickThat directly.
// Older versions can't, so it sends a notification; tapping it opens the pause screen.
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
      if KickThatShared.isLocked() {
        KickThatShared.countBackedOut()
        return .close
      }
      KickThatShared.defaults.set(Date().timeIntervalSince1970, forKey: KickThatShared.Key.passRequestedAt)
      if #available(iOS 26.5, *) {
        return .openParentalControlsApp
      }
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
    content.title = say("Tap to take a breath", "Chạm để hít thở")
    content.body = say("KickThat opens the pause screen. Then you decide.", "KickThat sẽ mở màn hình tạm dừng. Rồi bạn quyết định.")
    content.userInfo = ["url": "kickthat://pause"]
    let request = UNNotificationRequest(identifier: "kickthat.pause", content: content, trigger: nil)
    UNUserNotificationCenter.current().add(request)
  }
}
