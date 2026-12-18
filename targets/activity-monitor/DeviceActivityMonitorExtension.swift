// Wakes at the edges of block hours and when a pass ends. Plain Swift only: the limit is 6 MB of memory.
import DeviceActivity
import Foundation

class DeviceActivityMonitorExtension: DeviceActivityMonitor {
  override func intervalDidStart(for activity: DeviceActivityName) {
    super.intervalDidStart(for: activity)
    KickThatShared.reconcile()
  }

  override func intervalDidEnd(for activity: DeviceActivityName) {
    super.intervalDidEnd(for: activity)
    if activity == KickThatShared.passActivity {
      KickThatShared.defaults.set(0, forKey: KickThatShared.Key.passUntil)
    }
    KickThatShared.reconcile()
  }
}
