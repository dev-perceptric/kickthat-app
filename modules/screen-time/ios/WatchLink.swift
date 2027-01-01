// Talks to the Watch app: sends the count, and keeps beaten urges until the app picks them up.
import Foundation
import WatchConnectivity

final class WatchLink: NSObject, WCSessionDelegate {
  static let shared = WatchLink()
  static let arrived = Notification.Name("kickthat.watch")
  private static let key = "watchWins"

  /// The newest count, kept for when the session isn't ready yet.
  private var waiting: [String: Any]?
  /// WatchConnectivity calls back on its own thread, and the app reads from another.
  private let lock = NSLock()

  func start() {
    guard WCSession.isSupported() else { return }
    WCSession.default.delegate = self
    WCSession.default.activate()
  }

  func send(_ context: [String: Any]) {
    guard WCSession.isSupported() else { return }
    lock.withLock { waiting = context }
    flush()
  }

  /// Beaten urges that haven't been saved by the app yet. Clears the list.
  func takeWins() -> [[String: Any]] {
    lock.withLock {
      let wins = KickThatShared.defaults.array(forKey: Self.key) as? [[String: Any]] ?? []
      KickThatShared.defaults.removeObject(forKey: Self.key)
      return wins
    }
  }

  func clear() {
    _ = takeWins()
    // Tells the Watch to go back to its first screen.
    send(["cleared": Date().timeIntervalSince1970])
  }

  private func flush() {
    let session = WCSession.default
    guard session.activationState == .activated, session.isPaired, session.isWatchAppInstalled else { return }
    lock.withLock {
      guard let context = waiting else { return }
      if (try? session.updateApplicationContext(context)) != nil { waiting = nil }
    }
  }

  func session(_ session: WCSession, didReceiveUserInfo userInfo: [String: Any] = [:]) {
    lock.withLock {
      let wins = KickThatShared.defaults.array(forKey: Self.key) as? [[String: Any]] ?? []
      KickThatShared.defaults.set(wins + [userInfo], forKey: Self.key)
    }
    NotificationCenter.default.post(name: Self.arrived, object: nil)
  }

  func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) { flush() }
  /// Runs when they install the Watch app or pair a new Watch.
  func sessionWatchStateDidChange(_ session: WCSession) { flush() }
  func sessionDidBecomeInactive(_ session: WCSession) {}
  func sessionDidDeactivate(_ session: WCSession) { session.activate() }
}
