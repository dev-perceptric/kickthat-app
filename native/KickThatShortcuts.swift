// The phrases Siri knows without any setup. Apple needs this in the app itself, so plugins/with-shortcuts.js adds it there.
import AppIntents

struct KickThatShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: OpenHelpIntent(),
      phrases: ["Help me with \(.applicationName)", "I need \(.applicationName)", "Get help now in \(.applicationName)", "Open help in \(.applicationName)"],
      shortTitle: "Help now",
      systemImageName: "bolt.fill"
    )
    AppShortcut(
      intent: OpenBreathingIntent(),
      phrases: ["Breathe with \(.applicationName)", "Start breathing in \(.applicationName)"],
      shortTitle: "Breathe",
      systemImageName: "leaf.fill"
    )
    AppShortcut(
      intent: OpenFocusIntent(),
      phrases: ["Focus with \(.applicationName)", "Start a focus session in \(.applicationName)"],
      shortTitle: "Focus",
      systemImageName: "timer"
    )
  }
}
