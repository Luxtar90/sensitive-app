/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  BRIEF_LIMIT_MS,
  cycleDurationMs,
  effectFor,
  eventSpanMs,
  hapticProfile,
  patternEvents,
  waveformPath,
  waveformPoints,
} from '@/domain/hapticPattern';
import { Shape } from '@/domain/preset';

const shapes: Shape[] = ['wave', 'pulse', 'rhythm', 'steady', 'flat'];

describe('haptic pattern model', () => {
  it('keeps every demo inside one brief cycle', () => {
    for (const shape of shapes) {
      for (const level of [0, 50, 100]) {
        for (const speed of [0, 50, 100]) {
          const events = patternEvents(shape, level, speed);
          assert.ok(events.length >= 1);
          assert.ok(cycleDurationMs(events) <= BRIEF_LIMIT_MS);
          assert.ok(cycleDurationMs(events) > 0);
        }
      }
    }
  });

  it('changes visual amplitude with the normalized level and not the event timing', () => {
    for (const shape of shapes) {
      const low = patternEvents(shape, 0, 40);
      const high = patternEvents(shape, 100, 40);
      assert.deepEqual(
        low.map((event) => event.durationMs),
        high.map((event) => event.durationMs),
      );
      assert.deepEqual(
        low.map((event) => event.silenceMs),
        high.map((event) => event.silenceMs),
      );
      assert.ok(high.every((event, index) => event.level > low[index].level));
      const lowSpan = amplitudeSpan(waveformPoints(low));
      const highSpan = amplitudeSpan(waveformPoints(high));
      assert.ok(highSpan > lowSpan);
    }
  });

  it('changes only the silence when the interval control moves', () => {
    const slow = patternEvents('pulse', 40, 0);
    const fast = patternEvents('pulse', 40, 100);
    assert.ok(fast[0].silenceMs < slow[0].silenceMs);
    assert.equal(fast[0].durationMs, slow[0].durationMs);
    assert.equal(fast[0].level, slow[0].level);
    const flatSlow = patternEvents('flat', 40, 0);
    const flatFast = patternEvents('flat', 40, 100);
    assert.ok(flatFast[0].silenceMs < flatSlow[0].silenceMs);
    assert.equal(flatFast[0].durationMs, flatSlow[0].durationMs);
    assert.equal(flatFast[0].level, flatSlow[0].level);
    assert.equal(flatSlow.length, 1);
  });

  it('draws each shape from its events without a second formula', () => {
    const wave = patternEvents('wave', 50, 50);
    const rhythm = patternEvents('rhythm', 50, 50);
    const steady = patternEvents('steady', 50, 50);
    assert.equal(wave.length, 3);
    assert.equal(new Set(wave.map((event) => event.silenceMs)).size, 1);
    assert.equal(rhythm.length, 3);
    assert.ok(Math.max(...rhythm.map((event) => event.silenceMs)) - Math.min(...rhythm.map((event) => event.silenceMs)) >= 200);
    assert.equal(steady.length, 1);
    assert.equal(steady[0].silenceMs, 0);
    assert.equal(patternEvents('pulse', 50, 50).length, 1);
    const points = waveformPoints(wave);
    assert.equal(waveformPath(points), waveformPath(waveformPoints(wave)));
    assert.equal(points[0].y, points[3].y);
    assert.ok(points[1].y < points[0].y);
  });

  it('reports fixed amplitude on iOS and Android', () => {
    const ios = hapticProfile('ios');
    const android = hapticProfile('android');
    assert.equal(ios.amplitudeControl, false);
    assert.equal(ios.requestedDurationHonored, false);
    assert.equal(ios.customEffects, false);
    assert.equal(ios.continuousHold, false);
    assert.equal(ios.cancelStopsCurrentBuzz, false);
    assert.equal(android.amplitudeControl, false);
    assert.equal(android.requestedDurationHonored, true);
    assert.equal(android.customEffects, true);
    assert.equal(android.continuousHold, false);
    assert.equal(android.cancelStopsCurrentBuzz, true);
    assert.equal(hapticProfile('web').amplitudeControl, false);
  });

  it('uses a different hardware effect per pattern and keeps the slider off the motor', () => {
    const iosWave = [0, 1, 2].map((index) => effectFor('wave', index, 'ios'));
    assert.deepEqual(iosWave, ['tick', 'buzz', 'tap']);
    assert.equal(effectFor('pulse', 0, 'ios'), 'tap');
    assert.equal(effectFor('flat', 0, 'ios'), 'buzz');
    assert.equal(effectFor('steady', 0, 'ios'), 'hold');
    assert.equal(effectFor('steady', 0, 'android'), 'hold');
    assert.notEqual(effectFor('pulse', 0, 'android'), effectFor('wave', 0, 'android'));
    const wave = patternEvents('wave', 80, 10);
    assert.equal(
      wave.reduce((total, event) => total + eventSpanMs(event), 0),
      cycleDurationMs(wave),
    );
    assert.equal(new Set(wave.map((event) => event.durationMs)).size, 3);
    assert.equal(effectFor('wave', 2, 'ios'), effectFor('wave', 2, 'ios'));
    for (const speed of [0, 100]) {
      assert.equal(effectFor('pulse', 0, 'ios'), 'tap');
      assert.equal(patternEvents('pulse', 10, speed)[0].durationMs, patternEvents('pulse', 90, speed)[0].durationMs);
    }
  });
});

function amplitudeSpan(points: { y: number }[]): number {
  const values = points.map((point) => point.y);
  return Math.max(...values) - Math.min(...values);
}
