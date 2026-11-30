/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { MemoryDatabase } from '@/adapters/storage/memoryDatabase';
import { SCHEMA_SQL, migrate } from '@/adapters/storage/migrations';
import { clearUserData, listPresets, loadSettings, savePreset, saveSettings } from '@/adapters/storage/repository';
import { seedPresets } from '@/domain/preset';

const custom = {
  ...seedPresets[0],
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Costa',
  visualIntensity: 70,
  favorite: true,
  updatedAt: '2026-11-29T12:00:00.000Z',
};

describe('sqlite repository', () => {
  it('describes the preset checks in the migration', () => {
    assert.match(SCHEMA_SQL, /visual_intensity BETWEEN 0 AND 100/);
    assert.match(SCHEMA_SQL, /favorite IN \(0, 1\)/);
    assert.match(SCHEMA_SQL, /CREATE TABLE IF NOT EXISTS settings/);
  });

  it('applies the seed migration once', async () => {
    const db = new MemoryDatabase();
    await migrate(db);
    await migrate(db);
    const presets = await listPresets(db);
    assert.equal(presets.length, 3);
    assert.deepEqual(
      presets.map((preset) => preset.id),
      seedPresets.map((preset) => preset.id),
    );
    assert.equal(db.migrations.get(1), '2026-11-29T00:00:00.000Z');
  });

  it('rejects invalid presets without inserting them', async () => {
    const db = new MemoryDatabase();
    const rejected = await savePreset(db, { ...custom, visualIntensity: 101, name: '' });
    assert.deepEqual(rejected, { ok: false, code: 'UNKNOWN' });
    assert.equal((await listPresets(db)).length, 0);
  });

  it('saves a valid preset and skips a corrupt row on read', async () => {
    const db = new MemoryDatabase();
    const saved = await savePreset(db, custom);
    assert.deepEqual(saved, { ok: true });
    await db.runAsync(
      'INSERT INTO presets (id, name, shape, visual_intensity, favorite, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      'not-a-uuid',
      'Roto',
      'wave',
      10,
      0,
      '2026-11-29T12:00:00.000Z',
    );
    const presets = await listPresets(db);
    assert.equal(presets.length, 1);
    assert.equal(presets[0]?.name, 'Costa');
  });

  it('stores preferences and ignores invalid language or lock values', async () => {
    const db = new MemoryDatabase();
    const saved = await saveSettings(db, {
      onboarded: true,
      feedbackEnabled: false,
      reduceMotion: true,
      language: 'en',
      lockEnabled: true,
    });
    assert.deepEqual(saved, { ok: true });
    assert.equal((await loadSettings(db)).lockEnabled, true);
    await db.runAsync(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      'language',
      'fr',
    );
    const settings = await loadSettings(db);
    assert.equal(settings.onboarded, true);
    assert.equal(settings.feedbackEnabled, false);
    assert.equal(settings.reduceMotion, true);
    assert.equal(settings.language, 'es');
    assert.equal(settings.lockEnabled, true);
    await db.runAsync(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      'lock_enabled',
      'maybe',
    );
    const afterInvalidLock = await loadSettings(db);
    assert.equal(afterInvalidLock.lockEnabled, false);
    assert.equal(afterInvalidLock.feedbackEnabled, false);
    assert.equal((await listPresets(db)).length, 0);
  });

  it('deletes presets and preferences and does not seed them again', async () => {
    const db = new MemoryDatabase();
    await migrate(db);
    await saveSettings(db, {
      onboarded: true,
      feedbackEnabled: true,
      reduceMotion: false,
      language: 'en',
    });
    await clearUserData(db);
    assert.equal((await listPresets(db)).length, 0);
    assert.equal((await loadSettings(db)).onboarded, false);
    assert.equal((await loadSettings(db)).language, 'es');
    await migrate(db);
    assert.equal((await listPresets(db)).length, 0);
    assert.equal(db.presets.size, 0);
    assert.equal(db.settings.size, 0);
  });

  it('rolls back a failed transaction', async () => {
    const db = new MemoryDatabase();
    await savePreset(db, custom);
    await assert.rejects(
      db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM presets');
        throw new Error('fail');
      }),
    );
    assert.equal((await listPresets(db)).length, 1);
  });

  it('rejects an intensity outside the check', async () => {
    const db = new MemoryDatabase();
    await assert.rejects(
      db.runAsync(
        'INSERT INTO presets (id, name, shape, visual_intensity, favorite, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        custom.id,
        custom.name,
        custom.shape,
        101,
        1,
        custom.updatedAt,
      ),
    );
    assert.equal(db.presets.size, 0);
  });
});
