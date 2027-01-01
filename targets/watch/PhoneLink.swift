// Gets the count from the phone, and sends beaten urges back. Both wait safely until the other side is in reach.
import Foundation
import WatchConnectivity

final class PhoneLink: NSObject, ObservableObject, WCSessionDelegate {
  @Published private(set) var startedAt: Double
  @Published private(set) var fixedDays: Int
  @Published private(set) var level: Int
  @Published private(set) var ready: Bool
  @Published private(set) var words: WatchWords

  private static let key = "fromPhone"

  override init() {
    let saved = UserDefaults.standard.dictionary(forKey: Self.key) ?? [:]
    startedAt = saved["startedAt"] as? Double ?? 0
    fixedDays = saved["days"] as? Int ?? 0
    level = saved["level"] as? Int ?? 1
    ready = saved["level"] != nil
    words = WatchWords(language: saved["language"] as? String)
    super.init()
    guard WCSession.isSupported() else { return }
    WCSession.default.delegate = self
    WCSession.default.activate()
  }

  /// Whole days, counted the same way as on the phone.
  func days(at date: Date) -> Int {
    guard startedAt > 0 else { return fixedDays }
    return max(0, Int((date.timeIntervalSince1970 - startedAt) / 86_400))
  }

  /// Queued by watchOS, so it arrives even if the phone is away right now.
  func beatUrge(seconds: Int) {
    WCSession.default.transferUserInfo(["id": UUID().uuidString, "at": Date().timeIntervalSince1970, "seconds": seconds])
  }

  private func apply(_ context: [String: Any]) {
    guard !context.isEmpty else { return }
    UserDefaults.standard.set(context, forKey: Self.key)
    DispatchQueue.main.async {
      self.startedAt = context["startedAt"] as? Double ?? 0
      self.fixedDays = context["days"] as? Int ?? 0
      self.level = context["level"] as? Int ?? 1
      // The phone sends no level after "Delete all my data".
      self.ready = context["level"] != nil
      self.words = WatchWords(language: context["language"] as? String)
    }
  }

  func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {
    apply(session.receivedApplicationContext)
  }

  func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
    apply(applicationContext)
  }
}
