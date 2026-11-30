import { authenticateLock, readLockAvailable } from '@/adapters/privacy/localAuth';
import { decideEnable, decideUnlock, EnableDecision, UnlockDecision } from '@/domain/lock';

type LockLabels = { prompt: string; cancel: string };

export async function requestLockEnable(labels: LockLabels): Promise<EnableDecision> {
  const available = await readLockAvailable();
  if (!available) return decideEnable({ available: false, attempt: null });
  return decideEnable({ available: true, attempt: await authenticateLock(labels) });
}

export async function requestUnlock(labels: LockLabels): Promise<UnlockDecision> {
  const available = await readLockAvailable();
  if (!available) return decideUnlock({ success: false, error: 'unavailable' });
  return decideUnlock(await authenticateLock(labels));
}
