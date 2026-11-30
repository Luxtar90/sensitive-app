/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { nextSilence, offeredBlocks, stepsToEvents } from '@/domain/userPattern';

describe('user built pattern', () => {
  it('offers the blocks each phone can actually request', () => {
    assert.deepEqual(offeredBlocks('ios'), ['soft', 'strong', 'buzz', 'hold']);
    assert.deepEqual(offeredBlocks('android'), ['soft', 'strong', 'buzz', 'hold']);
    assert.deepEqual(offeredBlocks('other'), ['buzz']);
  });

  it('keeps strength out of the block and lets the person choose the gap', () => {
    const steps = [
      { block: 'soft' as const, silenceMs: 250 },
      { block: 'buzz' as const, silenceMs: 1200 },
    ];
    const low = stepsToEvents(steps, 10, 'android');
    const high = stepsToEvents(steps, 90, 'android');
    assert.ok(high[0].durationMs > low[0].durationMs);
    assert.equal(low[0].silenceMs, high[0].silenceMs);
    assert.ok(low[1].durationMs > low[0].durationMs);
    assert.ok(stepsToEvents([{ block: 'buzz', silenceMs: 250 }], 40, 'ios')[0].durationMs > stepsToEvents([{ block: 'soft', silenceMs: 250 }], 40, 'ios')[0].durationMs);
    assert.equal(stepsToEvents([{ block: 'hold', silenceMs: 1200 }], 40, 'ios')[0].silenceMs, 0);
    assert.equal(nextSilence(250), 600);
    assert.equal(nextSilence(1200), 250);
  });
});
