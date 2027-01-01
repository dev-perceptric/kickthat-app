// Breathing for an urge, with a tap on the wrist for each step, so they can do it without looking.
import SwiftUI
import WatchKit

private enum Step: CaseIterable {
  case breatheIn, hold, breatheOut

  var seconds: Double {
    switch self {
    case .breatheIn, .hold: 4
    case .breatheOut: 6
    }
  }

  var tap: WKHapticType {
    switch self {
    case .breatheIn: .directionUp
    case .hold: .click
    case .breatheOut: .directionDown
    }
  }

  var scale: Double { self == .breatheOut ? 0.55 : 1 }
}

private let rounds = 6

struct UrgeView: View {
  @EnvironmentObject private var phone: PhoneLink
  @Environment(\.dismiss) private var dismiss
  @State private var step = Step.breatheIn
  @State private var scale = 0.55
  @State private var startedAt = Date()
  @State private var asking = false
  @State private var round = 0

  var body: some View {
    if asking {
      VStack(spacing: 8) {
        Text(phone.words.didItPass).font(.system(.headline, design: .rounded)).multilineTextAlignment(.center)
        Button(phone.words.beatIt) {
          phone.beatUrge(seconds: Int(Date().timeIntervalSince(startedAt)))
          WKInterfaceDevice.current().play(.success)
          dismiss()
        }
        .tint(Tint.green)
        .buttonStyle(.borderedProminent)
        Button(phone.words.keepBreathing) {
          asking = false
          round += 1
        }
      }
    } else {
      VStack(spacing: 6) {
        ZStack {
          Circle().fill(Tint.green.opacity(0.25))
          Circle().fill(Tint.green).scaleEffect(scale)
          Text(label).font(.system(.headline, design: .rounded)).multilineTextAlignment(.center).minimumScaleFactor(0.7).padding(8)
        }
        Button(phone.words.done) { asking = true }.font(.system(.footnote, design: .rounded))
      }
      .task(id: round) { await breathe() }
    }
  }

  private var label: String {
    switch step {
    case .breatheIn: phone.words.breatheIn
    case .hold: phone.words.hold
    case .breatheOut: phone.words.breatheOut
    }
  }

  private func breathe() async {
    for _ in 0..<rounds {
      for next in Step.allCases {
        step = next
        WKInterfaceDevice.current().play(next.tap)
        withAnimation(.easeInOut(duration: next.seconds)) { scale = next.scale }
        // Cancelled when they leave this screen.
        guard (try? await Task.sleep(for: .seconds(next.seconds))) != nil else { return }
      }
    }
    asking = true
  }
}
