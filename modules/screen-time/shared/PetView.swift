// The pet, for the widgets and the Watch app.
import SwiftUI

private let green = Color(red: 0x18 / 255, green: 0x96 / 255, blue: 0x3D / 255)
private let greenLight = Color(red: 0x75 / 255, green: 0xD9 / 255, blue: 0x75 / 255)
private let night = Color(red: 0x1F / 255, green: 0x2A / 255, blue: 0x24 / 255)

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
