import { Alert, AppState, Linking, Platform } from 'react-native';

import { cancelWaveMotor, expoHapticPort, retuneWaveMotor, startWaveMotor, userSequenceIsRunning } from '@/adapters/feedback/expoHaptics';
import { Capability, classifyCapability, decideFeedback, FeedbackResult, interruptStandardFeedback, requestStandardFeedback } from '@/domain/feedback';
import { Shape } from '@/domain/preset';
import { UserStep } from '@/domain/userPattern';
import { useUiMock } from '@/stores/uiMock';

export { interruptStandardFeedback };

let vibrationAllowed = false;

const iosSoundSettings = ['App-Prefs:root=Sounds', 'App-prefs:root=Sounds', 'prefs:root=Sounds'];

export type VibrateChoice = 'allowed' | 'denied' | 'settings';
export type SettingsDestination = 'sounds' | 'app';

export async function openVibrateSettings(): Promise<SettingsDestination> {
  if (Platform.OS === 'android') {
    try {
      await Linking.sendIntent('android.settings.SOUND_SETTINGS');
      return 'sounds';
    } catch {
      await Linking.openSettings();
      return 'app';
    }
  }
  if (Platform.OS === 'ios') {
    for (const url of iosSoundSettings) {
      try {
        await Linking.openURL(url);
        return 'sounds';
      } catch {
        continue;
      }
    }
  }
  await Linking.openSettings();
  return 'app';
}

export function requestVibrateAccess(copy: {
  title: string;
  message: string;
  allow: string;
  deny: string;
  settings: string;
}): Promise<VibrateChoice> {
  if (Platform.OS === 'web') return Promise.resolve('allowed');
  if (vibrationAllowed) return Promise.resolve('allowed');
  return new Promise((resolve) => {
    Alert.alert(
      copy.title,
      copy.message,
      [
        { text: copy.deny, style: 'cancel', onPress: () => resolve('denied') },
        { text: copy.settings, onPress: () => resolve('settings') },
        {
          text: copy.allow,
          onPress: () => {
            vibrationAllowed = true;
            resolve('allowed');
          },
        },
      ],
      { cancelable: true, onDismiss: () => resolve('denied') },
    );
  });
}

export function loadCapability(): Capability {
  const canVibrate =
    Platform.OS === 'web' && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  return classifyCapability({
    os: Platform.OS,
    canVibrate: Platform.OS === 'web' ? canVibrate : null,
  });
}

export function playStandardTap(input: {
  feedbackEnabled: boolean;
  appActive: boolean;
  capability: Capability;
}): Promise<FeedbackResult> {
  return requestStandardFeedback({ ...input, port: expoHapticPort });
}

let waveAttempt = 0;
let backgroundWatch: { remove: () => void } | null = null;

function stopHardware(): void {
  waveAttempt += 1;
  backgroundWatch?.remove();
  backgroundWatch = null;
  cancelWaveMotor();
}

export function interruptWavePreview(): void {
  stopHardware();
  if (useUiMock.getState().preview === 'previewing') {
    useUiMock.getState().setPreview('stopped');
  }
}

export function releaseWaveOnBlur(): boolean {
  if (userSequenceIsRunning()) return false;
  interruptWavePreview();
  return true;
}

export function beginWavePreview(input: {
  shape: Shape;
  visualIntensity: number;
  speed: number;
  steps?: UserStep[];
  feedbackEnabled: boolean;
  appActive: boolean;
  capability: Capability;
}): FeedbackResult {
  const decision = decideFeedback(input);
  if (decision === 'skip' || decision === 'visual') {
    stopHardware();
    return decision === 'skip'
      ? { ok: true, effect: 'none' }
      : { ok: false, code: input.appActive ? 'UNSUPPORTED' : 'INTERRUPTED', effect: 'visual' };
  }
  waveAttempt += 1;
  backgroundWatch?.remove();
  backgroundWatch = AppState.addEventListener('change', (next) => {
    if (next === 'background') interruptWavePreview();
  });
  try {
    startWaveMotor(input.shape, input.visualIntensity, input.speed, input.steps ?? []);
  } catch {
    return { ok: false, code: 'UNKNOWN', effect: 'visual' };
  }
  return { ok: true, effect: 'standard' };
}

export function followWavePreview(input: {
  shape: Shape;
  visualIntensity: number;
  speed: number;
  steps?: UserStep[];
}): void {
  if (useUiMock.getState().preview !== 'previewing') return;
  retuneWaveMotor(input.shape, input.visualIntensity, input.speed, input.steps ?? []);
}

export async function playWavePreview(input: {
  shape: Shape;
  visualIntensity: number;
  speed: number;
  feedbackEnabled: boolean;
  appActive: boolean;
  capability: Capability;
}): Promise<FeedbackResult> {
  return beginWavePreview(input);
}
