/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createVisualPreset, presetSchema, seedPresets } from '@/domain/preset';

const valid = seedPresets[0];

describe('preset schema', () => {
  it('accepts a seed preset and trims the name', () => {
    const parsed = presetSchema.safeParse({ ...valid, name: '  Onda  ' });
    assert.equal(parsed.success, true);
    if (parsed.success) assert.equal(parsed.data.name, 'Onda');
  });

  it('rejects an empty name', () => {
    const parsed = presetSchema.safeParse({ ...valid, name: '   ' });
    assert.equal(parsed.success, false);
  });

  it('rejects a name longer than 60 characters', () => {
    const parsed = presetSchema.safeParse({ ...valid, name: 'a'.repeat(61) });
    assert.equal(parsed.success, false);
  });

  it('rejects intensity outside 0..100 and non-integers', () => {
    assert.equal(presetSchema.safeParse({ ...valid, visualIntensity: 101 }).success, false);
    assert.equal(presetSchema.safeParse({ ...valid, visualIntensity: -1 }).success, false);
    assert.equal(presetSchema.safeParse({ ...valid, visualIntensity: 1.5 }).success, false);
  });

  it('rejects an unknown shape', () => {
    const parsed = presetSchema.safeParse({ ...valid, shape: 'spiral' });
    assert.equal(parsed.success, false);
  });

  it('rejects an id that is not a UUID and a date that is not ISO', () => {
    assert.equal(presetSchema.safeParse({ ...valid, id: 'wave' }).success, false);
    assert.equal(presetSchema.safeParse({ ...valid, updatedAt: 'ayer' }).success, false);
  });

  it('creates a visual preset and rejects a blank name', () => {
    const created = createVisualPreset('  Costa  ', '2026-11-29T12:00:00.000Z');
    assert.ok(created);
    assert.equal(created?.name, 'Costa');
    assert.equal(created?.shape, 'wave');
    assert.equal(created?.visualIntensity, 40);
    assert.equal(created?.favorite, false);
    assert.equal(createVisualPreset('   '), null);
  });
});
