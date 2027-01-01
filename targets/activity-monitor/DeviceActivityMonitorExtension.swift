// Wakes at the edges of block hours and when a pass ends. Plain Swift only: the limit is 6 MB of memory.
import DeviceActivity
import Foundation

class DeviceActivityMonitorExtension: DeviceActivityMonitor {
  override func intervalDidStart(for activity: DeviceActivityName) {
    super.intervalDidStart(for: activity)
    if activity == KickThatShared.limitActivity {
      KickThatShared.defaults.set(Date().timeIntervalSince1970, forKey: KickThatShared.Key.limitArmedAt)
    }
    KickThatShared.reconcile()
  }

  override func intervalDidEnd(for activity: DeviceActivityName) {
    super.intervalDidEnd(for: activity)
    if activity == KickThatShared.passActivity {
      KickThatShared.defaults.set(0, forKey: KickThatShared.Key.passUntil)
    }
    if activity == KickThatShared.focusActivity { KickThatShared.focusEnded() }
    KickThatShared.reconcile()
  }

  override func eventDidReachThreshold(_ event: DeviceActivityEvent.Name, activity: DeviceActivityName) {
    super.eventDidReachThreshold(event, activity: activity)
    if event == KickThatShared.limitEvent { KickThatShared.limitReached() }
  }
}
