/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { androidAmplitude, feltDurationMs, iosImpactFor, iosPulseCount } from '@/domain/motorLevel';
import { stepsToEvents } from '@/domain/userPattern';

describe('motor level and pace', () => {
  it('maps Android amplitude only inside the 1 to 255 range the system accepts', () => {
    assert.equal(androidAmplitude(0), 0);
    assert.equal(androidAmplitude(100), 255);
    assert.equal(androidAmplitude(50), 128);
    assert.ok(androidAmplitude(1) >= 1);
    assert.ok(androidAmplitude(1) < androidAmplitude(50));
  });

  it('steps the iPhone tap with the intensity and keeps a soft block lighter than a strong one', () => {
    assert.equal(iosImpactFor('soft', 0), null);
    assert.equal(iosImpactFor('soft', 10), 'soft');
    assert.equal(iosImpactFor('soft', 45), 'medium');
    assert.equal(iosImpactFor('soft', 90), 'rigid');
    assert.equal(iosImpactFor('strong', 10), 'light');
    assert.equal(iosImpactFor('strong', 90), 'rigid');
    assert.equal(iosPulseCount(10), 1);
    assert.equal(iosPulseCount(45), 2);
    assert.equal(iosPulseCount(90), 3);
  });

  it('makes a higher percent a clearly longer hit and keeps speed on the silence', () => {
    const low = feltDurationMs(40, 15);
    const high = feltDurationMs(40, 90);
    assert.ok(high > low * 2);
    const steps = [{ block: 'soft' as const, silenceMs: 600 }];
    const slow = stepsToEvents(steps, 40, 'android', 0);
    const mid = stepsToEvents(steps, 40, 'android', 50);
    const fast = stepsToEvents(steps, 40, 'android', 100);
    assert.equal(mid[0].silenceMs, 600);
    assert.ok(fast[0].silenceMs < mid[0].silenceMs / 2);
    assert.ok(slow[0].silenceMs > mid[0].silenceMs * 2);
    assert.equal(slow[0].durationMs, fast[0].durationMs);
    assert.ok(stepsToEvents(steps, 90, 'android', 50)[0].durationMs > stepsToEvents(steps, 15, 'android', 50)[0].durationMs);
    assert.equal(stepsToEvents([{ block: 'hold', silenceMs: 1200 }], 70, 'ios', 100)[0].silenceMs, 0);
  });
});