import ExpoModulesCore
import FamilyControls
import SwiftUI
import WidgetKit

struct RulesRecord: Record {
  @Field var mode: String = "pause"
  @Field var adultFilter: Bool = false
  @Field var scheduleOn: Bool = false
  /// Minutes after midnight.
  @Field var scheduleStart: Int = 22 * 60
  @Field var scheduleEnd: Int = 7 * 60
  /// Minutes a day for the picked apps, or 0 for no limit.
  @Field var limitMinutes: Int = 0
  @Field var title: String = ""
  @Field var subtitle: String = ""
}

struct WidgetRecord: Record {
  /// Seconds since 1970, or 0 to show `days` as it is.
  @Field var startedAt: Double = 0
  @Field var days: Int = 0
  @Field var level: Int = 1
  @Field var language: String = "en"
}

public class KickThatScreenTimeModule: Module {
  private var routeObserver: NSObjectProtocol?
  private var watchObserver: NSObjectProtocol?

  public func definition() -> ModuleDefinition {
    Name("KickThatScreenTime")
    Events("onRoute", "onWatch")

    OnCreate {
      // Siri and Control Center post this from KickThatIntents.swift.
      self.routeObserver = NotificationCenter.default.addObserver(forName: Notification.Name("kickthat.route"), object: nil, queue: .main) { [weak self] _ in
        self?.sendEvent("onRoute", [:])
      }
      self.watchObserver = NotificationCenter.default.addObserver(forName: WatchLink.arrived, object: nil, queue: .main) { [weak self] _ in
        self?.sendEvent("onWatch", [:])
      }
      WatchLink.shared.start()
    }

    OnDestroy {
      for observer in [self.routeObserver, self.watchObserver].compactMap({ $0 }) { NotificationCenter.default.removeObserver(observer) }
    }

    /// The screen Siri or Control Center asked for in the last minute, or an empty string. Clears it.
    Function("takeRoute") { () -> String in
      let defaults = KickThatShared.defaults
      let route = defaults.string(forKey: "pendingRoute") ?? ""
      let age = Date().timeIntervalSince1970 - defaults.double(forKey: "pendingRouteAt")
      defaults.removeObject(forKey: "pendingRoute")
      return age < 60 ? route : ""
    }

    /// Urges beaten on the Watch since the last call: id, at (seconds since 1970) and seconds.
    Function("takeWatchWins") { () -> [[String: Any]] in WatchLink.shared.takeWins() }

    Function("authorizationStatus") { () -> String in
      switch AuthorizationCenter.shared.authorizationStatus {
      case .approved: return "approved"
      case .denied: return "denied"
      default: return "notDetermined"
      }
    }

    AsyncFunction("requestAuthorization") { () async throws -> Bool in
      try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
      return AuthorizationCenter.shared.authorizationStatus == .approved
    }

    /// Shows Apple's app picker. Resolves with how many apps, categories and sites are picked, or -1 if cancelled.
    AsyncFunction("pickApps") { (promise: Promise) in
      // Picking no apps would be a way out of a focus session.
      if KickThatShared.focusOpen() {
        promise.resolve(-1)
        return
      }
      guard let top = self.appContext?.utilities?.currentViewController() else {
        promise.reject("NO_VIEW", "No screen to show the picker on")
        return
      }
      var host: UIViewController?
      let view = PickerView(selection: KickThatShared.loadSelection() ?? FamilyActivitySelection()) { picked in
        host?.dismiss(animated: true)
        guard let picked else {
          promise.resolve(-1)
          return
        }
        let changed = KickThatShared.loadSelection() != picked
        KickThatShared.saveSelection(picked)
        if changed { KickThatShared.syncLimit(force: true) }
        KickThatShared.reconcile()
        promise.resolve(KickThatShared.count(picked))
      }
      let controller = UIHostingController(rootView: view)
      host = controller
      top.present(controller, animated: true)
    }.runOnQueue(.main)

    Function("pickedCount") { () -> Int in
      KickThatShared.loadSelection().map(KickThatShared.count) ?? 0
    }

    Function("applyRules") { (rules: RulesRecord) in
      let defaults = KickThatShared.defaults
      defaults.set(rules.mode, forKey: KickThatShared.Key.mode)
      defaults.set(rules.adultFilter, forKey: KickThatShared.Key.adultFilter)
      defaults.set(rules.scheduleOn, forKey: KickThatShared.Key.scheduleOn)
      defaults.set(rules.scheduleStart, forKey: KickThatShared.Key.scheduleStart)
      defaults.set(rules.scheduleEnd, forKey: KickThatShared.Key.scheduleEnd)
      defaults.set(rules.title, forKey: KickThatShared.Key.title)
      defaults.set(rules.subtitle, forKey: KickThatShared.Key.subtitle)
      defaults.set(rules.limitMinutes, forKey: KickThatShared.Key.limitMinutes)
      KickThatShared.syncSchedule()
      KickThatShared.syncLimit()
      KickThatShared.reconcile()
    }

    Function("reconcile") {
      KickThatShared.reconcile()
      FocusCountdown.tidy()
    }

    Function("grantPass") { (minutes: Int) in
      KickThatShared.grantPass(minutes: minutes)
    }

    /// Returns the end time in seconds since 1970, or 0 when it could not start.
    Function("startFocus") { (minutes: Int, keepApps: Bool) -> Double in
      let until = KickThatShared.startFocus(minutes: minutes, keepApps: keepApps)
      if until > 0 { FocusCountdown.start(until: Date(timeIntervalSince1970: until)) }
      return until
    }

    Function("endPass") {
      KickThatShared.endPass()
    }

    /// Time (seconds since 1970) the block screen asked to open the app, or 0. Clears it.
    Function("takePassRequest") { () -> Double in
      let defaults = KickThatShared.defaults
      let at = defaults.double(forKey: KickThatShared.Key.passRequestedAt)
      defaults.removeObject(forKey: KickThatShared.Key.passRequestedAt)
      return at
    }

    Function("stats") { () -> [String: Int] in
      [
        "passesToday": KickThatShared.passesToday(),
        "backedOut": KickThatShared.backedOutToday(),
        "limitHit": KickThatShared.limitHit() ? 1 : 0,
        "extraUsed": KickThatShared.extraUsed() ? 1 : 0,
      ]
    }

    Function("countBackedOut") {
      KickThatShared.countBackedOut()
    }

    Function("setWidget") { (widget: WidgetRecord) in
      WidgetData.save(startedAt: widget.startedAt, days: widget.days, level: widget.level, language: widget.language)
      WatchLink.shared.send(["startedAt": widget.startedAt, "days": widget.days, "level": widget.level, "language": widget.language])
      WidgetCenter.shared.reloadAllTimelines()
    }

    Function("clearAll") {
      KickThatShared.clearAll()
      WidgetData.clear()
      WatchLink.shared.clear()
      WidgetCenter.shared.reloadAllTimelines()
    }
  }
}

private struct PickerView: View {
  @State var selection: FamilyActivitySelection
  let onDone: (FamilyActivitySelection?) -> Void

  var body: some View {
    NavigationStack {
      FamilyActivityPicker(selection: $selection)
        .navigationTitle("Apps to block")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
          ToolbarItem(placement: .cancellationAction) {
            Button("Cancel") { onDone(nil) }
          }
          ToolbarItem(placement: .confirmationAction) {
            Button("Save") { onDone(selection) }.bold()
          }
        }
    }
  }
}
