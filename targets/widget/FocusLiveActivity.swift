import ActivityKit
import SwiftUI
import WidgetKit

private let green = Color(red: 0x18 / 255, green: 0x96 / 255, blue: 0x3D / 255)
private let greenInk = Color(red: 0x12 / 255, green: 0x72 / 255, blue: 0x2E / 255)
private let greenSoft = Color(red: 0xE2 / 255, green: 0xF5 / 255, blue: 0xE2 / 255)
private let greenLight = Color(red: 0x75 / 255, green: 0xD9 / 255, blue: 0x75 / 255)

/// Counts down by itself, without the app running.
private struct TimeLeft: View {
  let context: ActivityViewContext<FocusAttributes>

  private var range: ClosedRange<Date> {
    let end = context.state.endsAt
    return min(context.attributes.startedAt, end)...end
  }

  var body: some View {
    if context.isStale {
      Text(say("Done", "Xong"))
    } else {
      Text(timerInterval: range, countsDown: true).monospacedDigit().multilineTextAlignment(.trailing)
    }
  }
}

private struct FocusLockView: View {
  let context: ActivityViewContext<FocusAttributes>

  var body: some View {
    HStack(spacing: 12) {
      PetView(level: 2).frame(width: 48, height: 48)
      VStack(alignment: .leading, spacing: 2) {
        Text(context.isStale ? say("You made it", "Bạn làm được rồi") : say("Focus time", "Giờ tập trung")).font(.system(size: 18, weight: .black, design: .rounded))
        Text(context.isStale ? say("Your apps are open again.", "Ứng dụng đã mở lại.") : say("Your apps are resting.", "Ứng dụng đang nghỉ.")).font(.system(size: 14, weight: .semibold, design: .rounded))
      }
      Spacer()
      TimeLeft(context: context).font(.system(size: 28, weight: .black, design: .rounded)).frame(maxWidth: 110, alignment: .trailing)
    }
    .foregroundStyle(greenInk)
    .padding(16)
    .activityBackgroundTint(greenSoft)
    .activitySystemActionForegroundColor(greenInk)
  }
}

struct FocusLiveActivity: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: FocusAttributes.self) { context in
      FocusLockView(context: context).widgetURL(URL(string: "kickthat://focus"))
    } dynamicIsland: { context in
      DynamicIsland {
        DynamicIslandExpandedRegion(.leading) {
          PetView(level: 2).frame(width: 40, height: 40)
        }
        DynamicIslandExpandedRegion(.trailing) {
          TimeLeft(context: context).font(.system(size: 24, weight: .black, design: .rounded)).foregroundStyle(greenLight).frame(maxWidth: 96, alignment: .trailing)
        }
        DynamicIslandExpandedRegion(.bottom) {
          Text(context.isStale ? say("Your apps are open again.", "Ứng dụng đã mở lại.") : say("Your apps are resting.", "Ứng dụng đang nghỉ.")).font(.system(size: 15, weight: .semibold, design: .rounded))
        }
      } compactLeading: {
        Image(systemName: "leaf.fill").foregroundStyle(greenLight)
      } compactTrailing: {
        TimeLeft(context: context).font(.system(size: 14, weight: .bold, design: .rounded)).foregroundStyle(greenLight).frame(maxWidth: 52)
      } minimal: {
        Image(systemName: "leaf.fill").foregroundStyle(greenLight)
      }
      .widgetURL(URL(string: "kickthat://focus"))
      .keylineTint(green)
    }
  }
}
