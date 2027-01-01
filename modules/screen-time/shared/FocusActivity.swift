// The countdown on the Lock Screen and in the Dynamic Island. The app starts it and the widget draws it.
// iOS matches the two by this type's name, so both need the same file.
import ActivityKit
import Foundation

struct FocusAttributes: ActivityAttributes {
  struct ContentState: Codable, Hashable {
    var endsAt: Date
  }
  var startedAt: Date
}
