import ExpoModulesCore
import UIKit

@ExpoModule("SensitiveMotor")
public class SensitiveMotorModule: Module {
  @JS
  func hasAmplitudeControl() -> Bool {
    return true
  }

  @JS
  @MainActor
  func playImpact(level: Double, style: String) {
    let intensity = CGFloat(min(1, max(0, level / 100)))
    if intensity <= 0 { return }
    let feedback: UIImpactFeedbackGenerator.FeedbackStyle
    switch style {
    case "heavy":
      feedback = .heavy
    case "rigid":
      feedback = .rigid
    case "soft":
      feedback = .soft
    case "light":
      feedback = .light
    default:
      feedback = .medium
    }
    let generator = UIImpactFeedbackGenerator(style: feedback)
    generator.prepare()
    generator.impactOccurred(intensity: intensity)
  }

  @JS
  func playOneShot(durationMs: Double, amplitude: Double) {
    // iOS impact duration is chosen by the system. Strength is playImpact.
  }

  @JS
  func playHold(amplitude: Double) {
    // A continuous graded hold needs Core Haptics, which this client does not use.
  }

  @JS
  func cancel() {}
}
