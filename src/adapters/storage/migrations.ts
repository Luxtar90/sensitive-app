import { seedPresets } from '@/domain/preset';
import { SqlDatabase } from '@/adapters/storage/sql';
import { savePreset } from '@/adapters/storage/repository';

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY NOT NULL,
  applied_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS presets (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  shape TEXT NOT NULL,
  visual_intensity INTEGER NOT NULL CHECK (visual_intensity BETWEEN 0 AND 100),
  speed INTEGER NOT NULL DEFAULT 50 CHECK (speed BETWEEN 0 AND 100),
  favorite INTEGER NOT NULL CHECK (favorite IN (0, 1)),
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
`;

export async function migrate(db: SqlDatabase): Promise<void> {
  await db.execAsync(SCHEMA_SQL);
  try {
    await db.runAsync('ALTER TABLE presets ADD COLUMN speed INTEGER NOT NULL DEFAULT 50');
  } catch {
    // The column is already present.
  }
  try {
    await db.runAsync("ALTER TABLE presets ADD COLUMN steps TEXT NOT NULL DEFAULT '[]'");
  } catch {
    // The column is already present.
  }
  await db.withTransactionAsync(async () => {
    const versions = await db.getAllAsync<{ version: number }>('SELECT version FROM schema_migrations');
    if (versions.some((row) => row.version === 1)) return;
    for (const preset of seedPresets) {
      const saved = await savePreset(db, preset);
      if (!saved.ok) {
        throw new Error('STORAGE_ERROR');
      }
    }
    await db.runAsync(
      'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)',
      1,
      '2026-11-29T00:00:00.000Z',
    );
  });
}
