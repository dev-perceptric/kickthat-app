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
    let fallback = name.map { say("\($0) again? Take 3 breaths first.", "Lại \($0) à? Hít thở 3 lần đã nhé.") } ?? say("Take 3 breaths first.", "Hít thở 3 lần đã nhé.")
    let title = defaults.string(forKey: KickThatShared.Key.title).flatMap { $0.isEmpty ? nil : $0 } ?? fallback
    if KickThatShared.focusOpen(now) {
      return look(title: say("Focus time", "Giờ tập trung"), subtitle: say("Your apps open again at \(endTime).", "Ứng dụng mở lại lúc \(endTime)."), primary: say("I'm done", "Thôi"), secondary: nil)
    }
    if limit {
      let text = locked ? say("That's all for today. Your apps open again at midnight.", "Hôm nay vậy là đủ. Ứng dụng mở lại lúc nửa đêm.") : say("You reached your limit for today.", "Bạn đã dùng hết giới hạn hôm nay.")
      return look(title: say("Daily limit reached", "Hết giới hạn trong ngày"), subtitle: text, primary: locked ? say("I'm done", "Thôi") : say("5 more minutes", "Thêm 5 phút"), secondary: locked ? nil : say("I'm done", "Thôi"))
    }
    let open = KickThatShared.isEarn ? say("Use my minutes", "Dùng phút của mình") : say("Breathe to open", "Hít thở để mở")
    let subtitle = defaults.string(forKey: KickThatShared.Key.subtitle) ?? say("You can do hard things.", "Bạn làm được những điều khó.")
    return look(title: title, subtitle: subtitle, primary: locked ? say("I'm done", "Thôi") : open, secondary: locked ? nil : say("I'm done", "Thôi"))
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
