// The Watch app: the day count, the pet, and help with an urge. It never knows or shows the habit's name.
import SwiftUI

@main
struct KickThatWatchApp: App {
  @StateObject private var phone = PhoneLink()

  var body: some Scene {
    WindowGroup {
      NavigationStack { HomeView() }.environmentObject(phone)
    }
  }
}

enum Tint {
  static let green = Color(red: 0x18 / 255, green: 0x96 / 255, blue: 0x3D / 255)
  static let greenLight = Color(red: 0x75 / 255, green: 0xD9 / 255, blue: 0x75 / 255)
  static let urge = Color(red: 0xEA / 255, green: 0x2B / 255, blue: 0x2B / 255)
}

struct HomeView: View {
  @EnvironmentObject private var phone: PhoneLink

  var body: some View {
    ScrollView {
      VStack(spacing: 4) {
        PetView(level: phone.level).frame(width: 64, height: 64)
        if phone.ready {
          // Checked every minute, so the count goes up by itself.
          TimelineView(.everyMinute) { moment in
            let days = phone.days(at: moment.date)
            VStack(spacing: 0) {
              Text("\(days)").font(.system(size: 40, weight: .black, design: .rounded)).foregroundStyle(Tint.greenLight)
              Text(phone.words.days(days)).font(.system(.body, design: .rounded).weight(.bold))
            }
            .accessibilityElement(children: .combine)
          }
        } else {
          Text(phone.words.openPhone).font(.system(.footnote, design: .rounded)).multilineTextAlignment(.center)
        }
        NavigationLink { UrgeView() } label: {
          Label(phone.words.urge, systemImage: "bolt.fill").font(.system(.body, design: .rounded).weight(.heavy))
        }
        .tint(Tint.urge)
        .buttonStyle(.borderedProminent)
        .padding(.top, 6)
      }
    }
  }
}
