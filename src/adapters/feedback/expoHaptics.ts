import * as Haptics from 'expo-haptics';
import { requireNativeModule } from 'expo-modules-core';
import { AppState, Platform, Vibration } from 'react-native';

import { HapticPort } from '@/domain/feedback';
import { androidAmplitude, iosImpactFor, iosPulseCount, IosImpact } from '@/domain/motorLevel';
import { Shape } from '@/domain/preset';
import { effectFor, eventSpanMs, patternEvents } from '@/domain/hapticPattern';
import { BuildBlock, stepsToEvents, UserStep } from '@/domain/userPattern';

type NativeMotor = {
  hasAmplitudeControl: () => boolean;
  playOneShot: (durationMs: number, amplitude: number) => void;
  playImpact: (level: number, style: string) => void;
  playHold: (amplitude: number) => void;
  cancel: () => void;
};

const iosStyle: Record<IosImpact, Haptics.ImpactFeedbackStyle> = {
  soft: Haptics.ImpactFeedbackStyle.Soft,
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy: Haptics.ImpactFeedbackStyle.Heavy,
  rigid: Haptics.ImpactFeedbackStyle.Rigid,
};

let nativeMotor: NativeMotor | null | undefined;

function loadNativeMotor(): NativeMotor | null {
  if (nativeMotor !== undefined) return nativeMotor;
  try {
    const motor = requireNativeModule<NativeMotor>('SensitiveMotor');
    motor.hasAmplitudeControl();
    nativeMotor = motor;
  } catch {
    nativeMotor = null;
  }
  return nativeMotor;
}

export function amplitudeControlAvailable(): boolean {
  return Platform.OS === 'android' && (loadNativeMotor()?.hasAmplitudeControl() ?? false);
}

export function strengthHintKey(): 'editor.intensityIos' | 'editor.intensityAndroid' | 'editor.amplitudeHint' {
  if (Platform.OS === 'ios') return 'editor.intensityIos';
  if (amplitudeControlAvailable()) return 'editor.intensityAndroid';
  return 'editor.amplitudeHint';
}

export const expoHapticPort: HapticPort = {
  async impactOnce() {
    if (Platform.OS === 'ios') {
      Vibration.vibrate();
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } catch {
        // The system vibration already ran. iOS has no vibration permission to grant.
      }
      return;
    }
    if (Platform.OS === 'android') {
      Vibration.vibrate(40);
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },
};

let generation = 0;
let loopTimer: ReturnType<typeof setTimeout> | null = null;
let iosBuzzToken = 0;

function clearLoop(): void {
  if (loopTimer) clearTimeout(loopTimer);
  loopTimer = null;
}

function stopIosBuzzChain(): void {
  iosBuzzToken += 1;
}

function playIosSystemBuzz(durationMs: number): void {
  Vibration.cancel();
  const token = ++iosBuzzToken;
  const pulses = durationMs >= 900 ? 3 : durationMs >= 500 ? 2 : 1;
  const pulse = (index: number) => {
    if (token !== iosBuzzToken) return;
    Vibration.vibrate();
    if (index + 1 >= pulses) return;
    setTimeout(() => pulse(index + 1), 450);
  };
  pulse(0);
}

function playBlock(block: BuildBlock, durationMs: number, level: number): void {
  if (level <= 0 || block === 'hold') return;
  const motor = loadNativeMotor();
  if (Platform.OS === 'android') {
    const duration = Math.max(1, durationMs);
    if (motor?.hasAmplitudeControl()) {
      const amplitude = androidAmplitude(level);
      if (amplitude > 0) motor.playOneShot(duration, amplitude);
      return;
    }
    Vibration.vibrate(duration);
    return;
  }
  if (Platform.OS === 'ios') {
    if (block === 'buzz') {
      playIosSystemBuzz(durationMs);
      return;
    }
    stopIosBuzzChain();
    if (block === 'soft' || block === 'strong') {
      const style = iosImpactFor(block, level);
      const count = iosPulseCount(level);
      if (style && count > 0) {
        void (async () => {
          for (let hit = 0; hit < count; hit += 1) {
            await Haptics.impactAsync(iosStyle[style]);
            if (hit < count - 1) await new Promise((resolve) => setTimeout(resolve, 50));
          }
        })();
      }
      return;
    }
  }
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(Math.max(1, durationMs));
  }
}

function playCue(shape: Shape, durationMs: number, level: number, index: number): void {
  if (level <= 0) return;
  const effect = effectFor(shape, index, Platform.OS);
  const block: BuildBlock = effect === 'tap' ? 'strong' : effect === 'tick' ? 'soft' : effect === 'hold' ? 'hold' : 'buzz';
  playBlock(block, durationMs, level);
}

let running = false;
let live: { shape: Shape; intensity: number; speed: number; steps: UserStep[] } = {
  shape: 'wave',
  intensity: 40,
  speed: 50,
  steps: [],
};

function currentEvents(): { durationMs: number; silenceMs: number; level: number; block?: BuildBlock }[] {
  if (live.steps.length > 0) {
    return stepsToEvents(live.steps, live.intensity, Platform.OS, live.speed).map((event, index) => ({
      ...event,
      block: live.steps[index]?.block,
    }));
  }
  return patternEvents(live.shape, live.intensity, live.speed);
}

function step(token: number, index: number): void {
  if (token !== generation || !running) return;
  const events = currentEvents();
  const event = events[index % events.length];
  if (event.block === 'hold' || (live.steps.length === 0 && live.shape === 'steady')) {
    holdSteady();
    return;
  }
  if (event.block) playBlock(event.block, event.durationMs, event.level);
  else playCue(live.shape, event.durationMs, event.level, index % events.length);
  loopTimer = setTimeout(() => step(token, index + 1), Math.max(eventSpanMs(event), 1));
}

function holdSteady(): void {
  stopIosBuzzChain();
  Vibration.cancel();
  const motor = loadNativeMotor();
  if (live.intensity <= 0) return;
  if (Platform.OS === 'android' && motor?.hasAmplitudeControl()) {
    motor.playHold(androidAmplitude(live.intensity));
    return;
  }
  if (Platform.OS === 'ios') {
    Vibration.vibrate([0, 100], true);
    return;
  }
  if (Platform.OS === 'android') {
    Vibration.vibrate(60 * 60 * 1000);
    return;
  }
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(10000);
  }
}

export function startWaveMotor(shape: Shape, intensity: number, speed = 50, steps: UserStep[] = []): void {
  generation += 1;
  const token = generation;
  running = true;
  live = { shape, intensity, speed, steps };
  clearLoop();
  stopIosBuzzChain();
  Vibration.cancel();
  if (steps.length === 0 && shape === 'steady') {
    holdSteady();
    return;
  }
  if (steps.some((item) => item.block === 'hold') && steps.length === 1) {
    holdSteady();
    return;
  }
  step(token, 0);
}

export function retuneWaveMotor(shape: Shape, intensity: number, speed = 50, steps: UserStep[] = live.steps): void {
  const previous = live.shape;
  const previousIntensity = live.intensity;
  const previousSpeed = live.speed;
  const previousHold = live.steps.length === 1 && live.steps[0]?.block === 'hold';
  live = { shape, intensity, speed, steps };
  if (!running) {
    startWaveMotor(shape, intensity, speed, steps);
    return;
  }
  const nextHold = steps.length === 1 && steps[0]?.block === 'hold';
  const gradedHold = Platform.OS === 'android' && (loadNativeMotor()?.hasAmplitudeControl() ?? false);
  if ((steps.length === 0 && shape === 'steady') || nextHold) {
    if ((previous !== 'steady' && !previousHold) || (gradedHold && previousIntensity !== intensity)) holdSteady();
    return;
  }
  if (previous === 'steady' || previousHold || previousIntensity !== intensity || previousSpeed !== speed) {
    generation += 1;
    clearLoop();
    stopIosBuzzChain();
    Vibration.cancel();
    loadNativeMotor()?.cancel();
    step(generation, 0);
  }
}

export function cancelWaveMotor(): void {
  generation += 1;
  running = false;
  clearLoop();
  stopIosBuzzChain();
  Vibration.cancel();
  loadNativeMotor()?.cancel();
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(0);
  }
}

export function userSequenceIsRunning(): boolean {
  return running && live.steps.length > 0;
}

AppState.addEventListener('change', (next) => {
  if (next === 'background') cancelWaveMotor();
});
