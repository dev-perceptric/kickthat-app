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
    let hard = KickThatShared.isHard
    let fallback = name.map { "\($0) again? Take 3 breaths first." } ?? "Take 3 breaths first."
    let title = defaults.string(forKey: KickThatShared.Key.title).flatMap { $0.isEmpty ? nil : $0 } ?? fallback
    let subtitle = defaults.string(forKey: KickThatShared.Key.subtitle) ?? "You can do hard things."
    return ShieldConfiguration(
      backgroundBlurStyle: .systemThickMaterialLight,
      backgroundColor: .white,
      icon: UIImage(systemName: "leaf.fill")?.withTintColor(green, renderingMode: .alwaysOriginal),
      title: ShieldConfiguration.Label(text: title, color: ink),
      subtitle: ShieldConfiguration.Label(text: subtitle, color: muted),
      primaryButtonLabel: ShieldConfiguration.Label(text: hard ? "I'm done" : "Breathe to open", color: .white),
      primaryButtonBackgroundColor: green,
      secondaryButtonLabel: hard ? nil : ShieldConfiguration.Label(text: "I'm done", color: green)
    )
  }
}
