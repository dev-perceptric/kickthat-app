// Home and Lock Screen widgets. They show a day count and the pet, and never name the habit.
import AppIntents
import SwiftUI
import WidgetKit

private let green = Color(red: 0x18 / 255, green: 0x96 / 255, blue: 0x3D / 255)
private let greenInk = Color(red: 0x12 / 255, green: 0x72 / 255, blue: 0x2E / 255)
private let greenSoft = Color(red: 0xE2 / 255, green: 0xF5 / 255, blue: 0xE2 / 255)
private let greenLight = Color(red: 0x75 / 255, green: 0xD9 / 255, blue: 0x75 / 255)
private let night = Color(red: 0x1F / 255, green: 0x2A / 255, blue: 0x24 / 255)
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

/// The pet from the app, drawn with plain shapes.
struct PetView: View {
  let level: Int

  var body: some View {
    GeometryReader { space in
      let side = min(space.size.width, space.size.height)
      ZStack {
        Ellipse().fill(greenLight).frame(width: side * 0.16, height: side * 0.26).rotationEffect(.degrees(-30)).offset(x: -side * 0.1, y: -side * 0.38)
        Ellipse().fill(greenLight).frame(width: side * 0.16, height: side * 0.26).rotationEffect(.degrees(30)).offset(x: side * 0.1, y: -side * 0.38)
        Circle().fill(green).frame(width: side * 0.84, height: side * 0.84).offset(y: side * 0.06)
        HStack(spacing: side * 0.24) {
          Circle().fill(night).frame(width: side * 0.11, height: side * 0.11)
          Circle().fill(night).frame(width: side * 0.11, height: side * 0.11)
        }
        Circle()
          .trim(from: 0.05, to: 0.45)
          .stroke(night, style: StrokeStyle(lineWidth: max(1.5, side * 0.035), lineCap: .round))
          .frame(width: side * 0.18, height: side * 0.18)
          .offset(y: side * 0.1)
      }
      .frame(width: space.size.width, height: space.size.height)
      .scaleEffect(0.82 + 0.06 * Double(min(max(level, 1), 4) - 1))
    }
    .accessibilityHidden(true)
  }
}

private func dayWord(_ days: Int) -> String { days == 1 ? "day" : "days" }

struct HomeView: View {
  let entry: DaysEntry

  var body: some View {
    VStack(spacing: 2) {
      PetView(level: entry.level)
      if let days = entry.days {
        Text("\(days)").font(.system(size: 34, weight: .black, design: .rounded)).foregroundStyle(greenInk).minimumScaleFactor(0.6)
        Text(dayWord(days)).font(.system(size: 14, weight: .heavy, design: .rounded)).foregroundStyle(greenInk)
      } else {
        Text("Open to start").font(.system(size: 14, weight: .heavy, design: .rounded)).foregroundStyle(greenInk)
      }
    }
    .containerBackground(for: .widget) { greenSoft }
  }
}

struct LockDaysView: View {
  @Environment(\.widgetFamily) private var family
  let entry: DaysEntry

  private var label: String { entry.days.map { "\($0) \(dayWord($0))" } ?? "Open to start" }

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
          Text("Help now").font(.system(size: 18, weight: .black, design: .rounded))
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
    .accessibilityLabel("Get help now")
    .widgetURL(urgeURL)
    .containerBackground(for: .widget) { family == .systemSmall ? urgeRed : Color.clear }
  }
}

struct HomeWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "kickthat.home", provider: DaysProvider()) { HomeView(entry: $0) }
      .configurationDisplayName("Your days")
      .description("Your day count and your pet. It never names your habit.")
      .supportedFamilies([.systemSmall])
  }
}

struct LockDaysWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "kickthat.lock", provider: DaysProvider()) { LockDaysView(entry: $0) }
      .configurationDisplayName("Your days")
      .description("Your day count. It never names your habit.")
      .supportedFamilies([.accessoryCircular, .accessoryInline])
  }
}

struct UrgeWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "kickthat.urge", provider: DaysProvider()) { _ in UrgeView() }
      .configurationDisplayName("Help now")
      .description("Opens help to get through a hard moment.")
      .supportedFamilies([.systemSmall, .accessoryCircular])
  }
}

/// A button for Control Center, the Lock Screen and the Action button.
@available(iOS 18.0, *)
struct HelpControl: ControlWidget {
  var body: some ControlWidgetConfiguration {
    StaticControlConfiguration(kind: "kickthat.control.help") {
      ControlWidgetButton(action: OpenHelpIntent()) {
        Label("Help now", systemImage: "bolt.fill")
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
        Label("Breathe", systemImage: "leaf.fill")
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
