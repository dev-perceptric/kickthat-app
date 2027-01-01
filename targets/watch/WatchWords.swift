// Every word on the Watch, in the language picked on the phone.
import Foundation

struct WatchWords {
  private let vietnamese: Bool

  init(language: String?) {
    vietnamese = (language ?? Locale.current.language.languageCode?.identifier) == "vi"
  }

  func days(_ count: Int) -> String { vietnamese ? "ngày" : count == 1 ? "day" : "days" }
  var openPhone: String { vietnamese ? "Mở KickThat trên iPhone để bắt đầu." : "Open KickThat on your iPhone to start." }
  var urge: String { vietnamese ? "Cơn thèm" : "Urge" }
  var breatheIn: String { vietnamese ? "Hít vào" : "Breathe in" }
  var hold: String { vietnamese ? "Giữ" : "Hold" }
  var breatheOut: String { vietnamese ? "Thở ra" : "Breathe out" }
  var done: String { vietnamese ? "Xong" : "I'm done" }
  var didItPass: String { vietnamese ? "Cơn thèm qua chưa?" : "Did it pass?" }
  var beatIt: String { vietnamese ? "Mình vượt qua rồi" : "I beat it" }
  var keepBreathing: String { vietnamese ? "Thở tiếp" : "Keep breathing" }
}
