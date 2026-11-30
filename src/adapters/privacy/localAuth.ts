import * as LocalAuthentication from 'expo-local-authentication';

import { classifyAuthError, LockAttempt } from '@/domain/lock';

export async function readLockAvailable(): Promise<boolean> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) return false;
    return await LocalAuthentication.isEnrolledAsync();
  } catch {
    return false;
  }
}

export async function authenticateLock(labels: { prompt: string; cancel: string }): Promise<LockAttempt> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: labels.prompt,
      cancelLabel: labels.cancel,
      disableDeviceFallback: false,
    });
    if (result.success) return { success: true };
    const notice = classifyAuthError(result.error);
    if (notice === 'cancelled') return { success: false, error: 'user_cancel' };
    if (notice === 'unavailable') return { success: false, error: 'unavailable' };
    return { success: false, error: 'failed' };
  } catch {
    return { success: false, error: 'unavailable' };
  }
}
