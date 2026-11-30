/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  classifyCapability,
  createFeedbackSession,
  decideFeedback,
  shouldResumeFeedback,
} from '@/domain/feedback';

describe('standard UI feedback', () => {
  it('does not mark a motor as confirmed', () => {
    assert.equal(classifyCapability({ os: 'web', canVibrate: false }), 'unsupported');
    assert.equal(classifyCapability({ os: 'web', canVibrate: true }), 'unknown');
    assert.equal(classifyCapability({ os: 'ios', canVibrate: null }), 'unknown');
    assert.equal(classifyCapability({ os: 'android', canVibrate: null }), 'unknown');
  });

  it('never resumes a tap on its own', () => {
    assert.equal(shouldResumeFeedback(), false);
  });

  it('does not call hardware when feedback is off', async () => {
    const session = createFeedbackSession();
    const calls = [0];
    const result = await session.request({
      feedbackEnabled: false,
      appActive: true,
      capability: 'unknown',
      port: portOf(calls),
    });
    assert.deepEqual(result, { ok: true, effect: 'none' });
    assert.equal(calls[0], 0);
  });

  it('keeps the visual fallback and skips hardware when unsupported', async () => {
    const session = createFeedbackSession();
    const calls = [0];
    const result = await session.request({
      feedbackEnabled: true,
      appActive: true,
      capability: 'unsupported',
      port: portOf(calls),
    });
    assert.deepEqual(result, { ok: false, code: 'UNSUPPORTED', effect: 'visual' });
    assert.equal(calls[0], 0);
  });

  it('asks for one standard tap and does not repeat it', async () => {
    const session = createFeedbackSession();
    const calls = [0];
    const result = await session.request({
      feedbackEnabled: true,
      appActive: true,
      capability: 'unknown',
      port: portOf(calls),
    });
    assert.deepEqual(result, { ok: true, effect: 'standard' });
    assert.equal(calls[0], 1);
    assert.equal(decideFeedback({ feedbackEnabled: true, appActive: true, capability: 'unknown' }), 'standard');
  });

  it('does not start hardware when the app is already inactive', async () => {
    const session = createFeedbackSession();
    const calls = [0];
    const result = await session.request({
      feedbackEnabled: true,
      appActive: false,
      capability: 'unknown',
      port: portOf(calls),
    });
    assert.deepEqual(result, { ok: false, code: 'INTERRUPTED', effect: 'visual' });
    assert.equal(calls[0], 0);
  });

  it('does not fire a second tap when the attempt is interrupted', async () => {
    const session = createFeedbackSession();
    const calls = [0];
    const result = await session.request({
      feedbackEnabled: true,
      appActive: true,
      capability: 'unknown',
      port: {
        async impactOnce() {
          calls[0] += 1;
          session.interrupt();
        },
      },
    });
    assert.deepEqual(result, { ok: false, code: 'INTERRUPTED', effect: 'visual' });
    assert.equal(calls[0], 1);
  });
});

function portOf(calls: number[]) {
  return {
    async impactOnce() {
      calls[0] += 1;
    },
  };
}
