import { AppErrorCode } from '@/domain/errors';
import { presetSchema, VisualPreset } from '@/domain/preset';
import { parseSettings, settingsSchema, StoredSettings } from '@/domain/settings';
import { SqlDatabase } from '@/adapters/storage/sql';

interface PresetRow {
  id: string;
  name: string;
  shape: string;
  visual_intensity: number;
  speed: number;
  favorite: number;
  updated_at: string;
  steps?: string;
}

export type SaveResult = { ok: true } | { ok: false; code: AppErrorCode };

export async function listPresets(db: SqlDatabase): Promise<VisualPreset[]> {
  const rows = await db.getAllAsync<PresetRow>(
    'SELECT id, name, shape, visual_intensity, speed, favorite, updated_at, steps FROM presets',
  );
  const presets: VisualPreset[] = [];
  for (const row of rows) {
    const parsed = presetSchema.safeParse(rowToPreset(row));
    if (parsed.success) presets.push(parsed.data);
  }
  return presets;
}

export async function savePreset(db: SqlDatabase, input: unknown): Promise<SaveResult> {
  const parsed = presetSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: 'UNKNOWN' };
  await db.runAsync(
    `INSERT INTO presets (id, name, shape, visual_intensity, speed, favorite, updated_at, steps)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       shape = excluded.shape,
       visual_intensity = excluded.visual_intensity,
       speed = excluded.speed,
       favorite = excluded.favorite,
       updated_at = excluded.updated_at,
       steps = excluded.steps`,
    parsed.data.id,
    parsed.data.name,
    parsed.data.shape,
    parsed.data.visualIntensity,
    parsed.data.speed,
    parsed.data.favorite ? 1 : 0,
    parsed.data.updatedAt,
    JSON.stringify(parsed.data.steps),
  );
  return { ok: true };
}

export async function loadSettings(db: SqlDatabase): Promise<StoredSettings> {
  const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings');
  return parseSettings(rows);
}

export async function saveSettings(db: SqlDatabase, input: unknown): Promise<SaveResult> {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: 'UNKNOWN' };
  const pairs: [string, string][] = [
    ['onboarded', parsed.data.onboarded ? '1' : '0'],
    ['feedback_enabled', parsed.data.feedbackEnabled ? '1' : '0'],
    ['reduce_motion', parsed.data.reduceMotion ? '1' : '0'],
    ['language', parsed.data.language],
    ['lock_enabled', parsed.data.lockEnabled ? '1' : '0'],
  ];
  await db.withTransactionAsync(async () => {
    for (const [key, value] of pairs) {
      await db.runAsync(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
        key,
        value,
      );
    }
  });
  return { ok: true };
}

export async function deletePreset(db: SqlDatabase, id: string): Promise<void> {
  await db.runAsync('DELETE FROM presets WHERE id = ?', id);
}

export async function clearUserData(db: SqlDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM presets');
    await db.runAsync('DELETE FROM settings');
  });
}

function rowToPreset(row: PresetRow): unknown {
  return {
    id: row.id,
    name: row.name,
    shape: row.shape,
    visualIntensity: row.visual_intensity,
    speed: row.speed,
    favorite: row.favorite === 1 ? true : row.favorite === 0 ? false : row.favorite,
    updatedAt: row.updated_at,
    steps: parseSteps(row.steps),
  };
}

function parseSteps(value: string | undefined): unknown {
  if (!value) return [];
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}
