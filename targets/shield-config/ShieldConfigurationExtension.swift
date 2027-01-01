// The look and words of the block screen. Text comes from the app through the App Group.
import ManagedSettings
import ManagedSettingsUI
import UIKit

class ShieldConfigurationExtension: ShieldConfigurationDataSource {
  private let green = UIColor(red: 0x18 / 255, green: 0x96 / 255, blue: 0x3D / 255, alpha: 1)
  private let ink = UIColor(red: 0x4B / 255, green: 0x4B / 255, blue: 0x4B / 255, alpha: 1)
  private let muted = UIColor(red: 0x77 / 255, green: 0x77 / 255, blue: 0x77 / 255, alpha: 1)

  override func configuration(shielding application: Application) -> ShieldConfiguration {
    make(name: application.localizedDisplayName)
  }

  override func configuration(shielding application: Application, in category: ActivityCategory) -> ShieldConfiguration {
    make(name: application.localizedDisplayName)
  }

  override func configuration(shielding webDomain: WebDomain) -> ShieldConfiguration {
    make(name: webDomain.domain)
  }

  override func configuration(shielding webDomain: WebDomain, in category: ActivityCategory) -> ShieldConfiguration {
    make(name: webDomain.domain)
  }

  private func make(name: String?) -> ShieldConfiguration {
    let defaults = KickThatShared.defaults
    let now = Date()
    let locked = KickThatShared.isLocked(now)
    let limit = KickThatShared.limitHit(now)
    let fallback = name.map { "\($0) again? Take 3 breaths first." } ?? "Take 3 breaths first."
    let title = defaults.string(forKey: KickThatShared.Key.title).flatMap { $0.isEmpty ? nil : $0 } ?? fallback
    if KickThatShared.focusOpen(now) {
      return look(title: "Focus time", subtitle: "Your apps open again at \(endTime).", primary: "I'm done", secondary: nil)
    }
    if limit {
      let text = locked ? "That's all for today. Your apps open again at midnight." : "You reached your limit for today."
      return look(title: "Daily limit reached", subtitle: text, primary: locked ? "I'm done" : "5 more minutes", secondary: locked ? nil : "I'm done")
    }
    let open = KickThatShared.isEarn ? "Use my minutes" : "Breathe to open"
    let subtitle = defaults.string(forKey: KickThatShared.Key.subtitle) ?? "You can do hard things."
    return look(title: title, subtitle: subtitle, primary: locked ? "I'm done" : open, secondary: locked ? nil : "I'm done")
  }

  private var endTime: String {
    let formatter = DateFormatter()
    formatter.timeStyle = .short
    formatter.dateStyle = .none
    return formatter.string(from: Date(timeIntervalSince1970: KickThatShared.defaults.double(forKey: KickThatShared.Key.focusUntil)))
  }

  private func look(title: String, subtitle: String, primary: String, secondary: String?) -> ShieldConfiguration {
    ShieldConfiguration(
      backgroundBlurStyle: .systemThickMaterialLight,
      backgroundColor: .white,
      icon: UIImage(systemName: "leaf.fill")?.withTintColor(green, renderingMode: .alwaysOriginal),
      title: ShieldConfiguration.Label(text: title, color: ink),
      subtitle: ShieldConfiguration.Label(text: subtitle, color: muted),
      primaryButtonLabel: ShieldConfiguration.Label(text: primary, color: .white),
      primaryButtonBackgroundColor: green,
      secondaryButtonLabel: secondary.map { ShieldConfiguration.Label(text: $0, color: green) }
    )
  }
}
