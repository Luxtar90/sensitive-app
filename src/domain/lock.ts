export type LockAttempt =
  | { success: true }
  | { success: false; error: 'user_cancel' | 'unavailable' | 'failed' };

export type LockNotice = 'cancelled' | 'unavailable' | 'failed';

export type EnableDecision = { lockEnabled: true } | { lockEnabled: false; notice: LockNotice };

export type UnlockDecision = { unlocked: true } | { unlocked: false; notice: LockNotice };

export function classifyAuthError(error: string): LockNotice {
  if (error === 'user_cancel' || error === 'system_cancel' || error === 'app_cancel') return 'cancelled';
  if (error === 'not_available' || error === 'not_enrolled' || error === 'passcode_not_set') return 'unavailable';
  return 'failed';
}

export function decideEnable(input: { available: boolean; attempt: LockAttempt | null }): EnableDecision {
  if (!input.available) return { lockEnabled: false, notice: 'unavailable' };
  if (input.attempt?.success) return { lockEnabled: true };
  if (!input.attempt) return { lockEnabled: false, notice: 'failed' };
  return { lockEnabled: false, notice: classifyAttempt(input.attempt) };
}

export function decideUnlock(attempt: LockAttempt): UnlockDecision {
  if (attempt.success) return { unlocked: true };
  return { unlocked: false, notice: classifyAttempt(attempt) };
}

export function releaseLock(): { lockEnabled: false; unlocked: true } {
  return { lockEnabled: false, unlocked: true };
}

function classifyAttempt(attempt: { success: false; error: 'user_cancel' | 'unavailable' | 'failed' }): LockNotice {
  if (attempt.error === 'user_cancel') return 'cancelled';
  if (attempt.error === 'unavailable') return 'unavailable';
  return 'failed';
}
