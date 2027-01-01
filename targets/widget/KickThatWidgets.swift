// Home and Lock Screen widgets. They show a day count and the pet, and never name the habit.
import AppIntents
import SwiftUI
import WidgetKit

private let greenInk = Color(red: 0x12 / 255, green: 0x72 / 255, blue: 0x2E / 255)
private let greenSoft = Color(red: 0xE2 / 255, green: 0xF5 / 255, blue: 0xE2 / 255)
private let urgeRed = Color(red: 0xEA / 255, green: 0x2B / 255, blue: 0x2B / 255)

private let urgeURL = URL(string: "kickthat://urge")

struct DaysEntry: TimelineEntry {
  let date: Date
  /// Nil before the app is set up.
  let days: Int?
  let level: Int
}

struct DaysProvider: TimelineProvider {
  private static let daysAhead = 7

  func placeholder(in context: Context) -> DaysEntry {
    DaysEntry(date: Date(), days: 12, level: 2)
  }

  func getSnapshot(in context: Context, completion: @escaping (DaysEntry) -> Void) {
    completion(context.isPreview ? placeholder(in: context) : entry(WidgetData.load(), at: Date()))
  }

  /// One entry now and one each time the count goes up, so it stays right without opening the app.
  func getTimeline(in context: Context, completion: @escaping (Timeline<DaysEntry>) -> Void) {
    let data = WidgetData.load()
    var entries = [entry(data, at: Date())]
    while let data, entries.count <= Self.daysAhead, let last = entries.last, let next = data.nextChange(after: last.date) {
      entries.append(entry(data, at: next))
    }
    completion(Timeline(entries: entries, policy: entries.count > 1 ? .atEnd : .never))
  }

  private func entry(_ data: WidgetData?, at date: Date) -> DaysEntry {
    DaysEntry(date: date, days: data?.days(at: date), level: data?.level ?? 1)
  }
}

private func dayWord(_ days: Int) -> String { say(days == 1 ? "day" : "days", "ngày") }

struct HomeView: View {
  let entry: DaysEntry

  var body: some View {
    VStack(spacing: 2) {
      PetView(level: entry.level)
      if let days = entry.days {
        Text("\(days)").font(.system(size: 34, weight: .black, design: .rounded)).foregroundStyle(greenInk).minimumScaleFactor(0.6)
        Text(dayWord(days)).font(.system(size: 14, weight: .heavy, design: .rounded)).foregroundStyle(greenInk)
      } else {
        Text(say("Open to start", "Mở để bắt đầu")).font(.system(size: 14, weight: .heavy, design: .rounded)).foregroundStyle(greenInk)
      }
    }
    .containerBackground(for: .widget) { greenSoft }
  }
}

struct LockDaysView: View {
  @Environment(\.widgetFamily) private var family
  let entry: DaysEntry

  private var label: String { entry.days.map { "\($0) \(dayWord($0))" } ?? say("Open to start", "Mở để bắt đầu") }

  var body: some View {
    Group {
      if family == .accessoryInline {
        Label(label, systemImage: "leaf.fill")
      } else {
        ZStack {
          AccessoryWidgetBackground()
          VStack(spacing: 0) {
            Text("\(entry.days ?? 0)").font(.system(size: 22, weight: .black, design: .rounded)).minimumScaleFactor(0.5)
            Text(dayWord(entry.days ?? 0)).font(.system(size: 10, weight: .bold, design: .rounded))
          }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
      }
    }
    .containerBackground(for: .widget) { Color.clear }
  }
}

struct UrgeView: View {
  @Environment(\.widgetFamily) private var family

  var body: some View {
    Group {
      if family == .systemSmall {
        VStack(spacing: 8) {
          Image(systemName: "bolt.fill").font(.system(size: 40, weight: .bold))
          Text(say("Help now", "Cần giúp")).font(.system(size: 18, weight: .black, design: .rounded))
        }
        .foregroundStyle(.white)
      } else {
        ZStack {
          AccessoryWidgetBackground()
          Image(systemName: "bolt.fill").font(.system(size: 24, weight: .bold))
        }
      }
    }
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(say("Get help now", "Nhận trợ giúp ngay"))
    .widgetURL(urgeURL)
    .containerBackground(for: .widget) { family == .systemSmall ? urgeRed : Color.clear }
  }
}

struct HomeWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "kickthat.home", provider: DaysProvider()) { HomeView(entry: $0) }
      .configurationDisplayName(say("Your days", "Số ngày của bạn"))
      .description(say("Your day count and your pet. It never names your habit.", "Số ngày và thú cưng của bạn. Không bao giờ nhắc tên thói quen."))
      .supportedFamilies([.systemSmall])
  }
}

struct LockDaysWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "kickthat.lock", provider: DaysProvider()) { LockDaysView(entry: $0) }
      .configurationDisplayName(say("Your days", "Số ngày của bạn"))
      .description(say("Your day count. It never names your habit.", "Số ngày của bạn. Không bao giờ nhắc tên thói quen."))
      .supportedFamilies([.accessoryCircular, .accessoryInline])
  }
}

struct UrgeWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "kickthat.urge", provider: DaysProvider()) { _ in UrgeView() }
      .configurationDisplayName(say("Help now", "Cần giúp"))
      .description(say("Opens help to get through a hard moment.", "Mở phần trợ giúp để vượt qua lúc khó khăn."))
      .supportedFamilies([.systemSmall, .accessoryCircular])
  }
}

/// A button for Control Center, the Lock Screen and the Action button.
@available(iOS 18.0, *)
struct HelpControl: ControlWidget {
  var body: some ControlWidgetConfiguration {
    StaticControlConfiguration(kind: "kickthat.control.help") {
      ControlWidgetButton(action: OpenHelpIntent()) {
        Label(say("Help now", "Cần giúp"), systemImage: "bolt.fill")
      }
    }
    .displayName("Help now")
    .description("Opens help to get through a hard moment.")
  }
}

@available(iOS 18.0, *)
struct BreatheControl: ControlWidget {
  var body: some ControlWidgetConfiguration {
    StaticControlConfiguration(kind: "kickthat.control.breathe") {
      ControlWidgetButton(action: OpenBreathingIntent()) {
        Label(say("Breathe", "Hít thở"), systemImage: "leaf.fill")
      }
    }
    .displayName("Breathe")
    .description("Plays a few minutes of slow breathing.")
  }
}

@main
struct KickThatWidgets: WidgetBundle {
  var body: some Widget {
    HomeWidget()
    LockDaysWidget()
    UrgeWidget()
    FocusLiveActivity()
    if #available(iOS 18.0, *) {
      HelpControl()
      BreatheControl()
    }
  }
}
