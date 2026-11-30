/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildWaveBeats, runWaveBeats, vibrationPattern } from '@/domain/waveFeedback';

describe('wave preview beats', () => {
  it('schedules one brief cycle and keeps timing independent from amplitude', () => {
    const pulse = buildWaveBeats('pulse', 50, 50);
    const wave = buildWaveBeats('wave', 50, 50);
    const rhythm = buildWaveBeats('rhythm', 50, 50);
    const steady = buildWaveBeats('steady', 50, 50);
    const flat = buildWaveBeats('flat', 50, 50);
    assert.equal(pulse.length, 1);
    assert.equal(wave.length, 3);
    assert.equal(rhythm.length, 3);
    assert.equal(steady.length, 1);
    assert.equal(steady[0].waitMs, 0);
    assert.equal(flat.length, 1);
    assert.ok(flat[0].waitMs > 0);
    const weak = buildWaveBeats('pulse', 0, 40);
    const strong = buildWaveBeats('pulse', 100, 40);
    assert.equal(strong[0].durationMs, weak[0].durationMs);
    assert.equal(strong[0].waitMs, weak[0].waitMs);
    const slow = buildWaveBeats('pulse', 40, 0);
    const fast = buildWaveBeats('pulse', 40, 100);
    assert.ok(fast[0].waitMs < slow[0].waitMs);
    assert.equal(fast[0].durationMs, slow[0].durationMs);
    assert.equal(vibrationPattern('wave', 40, 'android').length, 6);
    assert.equal(vibrationPattern('rhythm', 40, 'android').length, 6);
    assert.equal(vibrationPattern('pulse', 40, 'ios').length, 1);
  });

  it('stops before the next beat when the preview is interrupted', async () => {
    const played: number[] = [];
    let stop = false;
    const outcome = await runWaveBeats(
      buildWaveBeats('wave', 50),
      async (durationMs) => {
        played.push(durationMs);
        stop = true;
      },
      () => stop,
      async () => undefined,
    );
    assert.equal(outcome, 'interrupted');
    assert.equal(played.length, 1);
  });
});
