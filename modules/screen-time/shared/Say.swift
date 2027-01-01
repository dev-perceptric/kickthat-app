// English or Vietnamese for the widgets and block screens. The app saves the choice in the App Group.
import Foundation

func say(_ english: String, _ vietnamese: String) -> String {
  let saved = UserDefaults(suiteName: "group.app.kickthat")?.string(forKey: "widgetLanguage")
  return (saved ?? Locale.current.language.languageCode?.identifier) == "vi" ? vietnamese : english
}
