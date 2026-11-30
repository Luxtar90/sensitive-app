/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { classifyAuthError, decideEnable, decideUnlock, releaseLock } from '@/domain/lock';

describe('optional lock', () => {
  it('keeps the lock off when the system cannot authenticate', () => {
    assert.equal(classifyAuthError('not_available'), 'unavailable');
    assert.equal(classifyAuthError('not_enrolled'), 'unavailable');
    assert.deepEqual(decideEnable({ available: false, attempt: null }), {
      lockEnabled: false,
      notice: 'unavailable',
    });
  });

  it('does not enable the lock when the prompt is cancelled', () => {
    assert.equal(classifyAuthError('user_cancel'), 'cancelled');
    assert.equal(classifyAuthError('system_cancel'), 'cancelled');
    assert.deepEqual(
      decideEnable({ available: true, attempt: { success: false, error: 'user_cancel' } }),
      { lockEnabled: false, notice: 'cancelled' },
    );
  });

  it('enables the lock only after a successful system prompt', () => {
    assert.deepEqual(decideEnable({ available: true, attempt: { success: true } }), { lockEnabled: true });
  });

  it('stays closed after cancel or a missing sensor, and release is a separate choice', () => {
    assert.deepEqual(decideUnlock({ success: false, error: 'user_cancel' }), {
      unlocked: false,
      notice: 'cancelled',
    });
    assert.deepEqual(decideUnlock({ success: false, error: 'unavailable' }), {
      unlocked: false,
      notice: 'unavailable',
    });
    assert.deepEqual(decideEnable({ available: true, attempt: { success: false, error: 'failed' } }), {
      lockEnabled: false,
      notice: 'failed',
    });
    assert.deepEqual(releaseLock(), { lockEnabled: false, unlocked: true });
  });

  it('opens only when the system confirms', () => {
    assert.deepEqual(decideUnlock({ success: true }), { unlocked: true });
  });
});
