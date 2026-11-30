package expo.modules.sensitivemotor

import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import io.github.expo.modules.v2.ExpoModule
import io.github.expo.modules.v2.JS
import io.github.expo.modules.v2.Module
import io.github.expo.modules.v2.react.androidContext

@ExpoModule("SensitiveMotor")
class SensitiveMotorModule : Module() {
  private val vibrator: Vibrator
    get() = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      (androidContext.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager).defaultVibrator
    } else {
      @Suppress("DEPRECATION")
      androidContext.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
    }

  @JS
  fun hasAmplitudeControl(): Boolean {
    return Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && vibrator.hasAmplitudeControl()
  }

  @JS
  fun playOneShot(durationMs: Double, amplitude: Double) {
    val duration = durationMs.toLong().coerceAtLeast(1)
    val amp = amplitude.toInt().coerceIn(1, 255)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && hasAmplitudeControl()) {
      vibrator.vibrate(VibrationEffect.createOneShot(duration, amp))
      return
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      vibrator.vibrate(VibrationEffect.createOneShot(duration, VibrationEffect.DEFAULT_AMPLITUDE))
      return
    }
    @Suppress("DEPRECATION")
    vibrator.vibrate(duration)
  }

  @JS
  fun playHold(amplitude: Double) {
    val amp = amplitude.toInt().coerceIn(1, 255)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && hasAmplitudeControl()) {
      vibrator.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 1000), intArrayOf(0, amp), 0))
      return
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      vibrator.vibrate(VibrationEffect.createOneShot(60L * 60L * 1000L, VibrationEffect.DEFAULT_AMPLITUDE))
      return
    }
    @Suppress("DEPRECATION")
    vibrator.vibrate(60L * 60L * 1000L)
  }

  @JS
  fun playImpact(level: Double, style: String) {
    val amp = ((level.coerceIn(0.0, 100.0) / 100.0) * 255.0).toInt().coerceIn(1, 255)
    playOneShot(if (style == "heavy") 50.0 else 40.0, amp.toDouble())
  }

  @JS
  fun cancel() {
    vibrator.cancel()
  }
}
