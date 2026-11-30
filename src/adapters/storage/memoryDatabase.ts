import { SqlDatabase, SqlRunResult, SqlValue } from '@/adapters/storage/sql';

export interface PresetRow {
  id: string;
  name: string;
  shape: string;
  visual_intensity: number;
  speed: number;
  favorite: number;
  updated_at: string;
  steps?: string;
}

interface Snapshot {
  presets: [string, PresetRow][];
  settings: [string, string][];
  migrations: [number, string][];
}

export class MemoryDatabase implements SqlDatabase {
  presets = new Map<string, PresetRow>();
  settings = new Map<string, string>();
  migrations = new Map<number, string>();

  async execAsync(source: string): Promise<void> {
    if (!source.includes('CREATE TABLE')) {
      throw new Error('UNSUPPORTED_SQL');
    }
  }

  async runAsync(source: string, ...params: SqlValue[]): Promise<SqlRunResult> {
    const sql = normalize(source);
    if (sql.startsWith('ALTER TABLE presets ADD COLUMN speed') || sql.startsWith('ALTER TABLE presets ADD COLUMN steps')) {
      return { changes: 0 };
    }
    if (sql.startsWith('INSERT INTO presets')) {
      const withSteps = params.length >= 8;
      const withSpeed = params.length >= 7;
      const id = params[0];
      const name = params[1];
      const shape = params[2];
      const intensity = params[3];
      const speed = withSpeed ? params[4] : 50;
      const favorite = withSteps ? params[5] : withSpeed ? params[5] : params[4];
      const updatedAt = withSteps ? params[6] : withSpeed ? params[6] : params[5];
      const steps = withSteps ? params[7] : '[]';
      if (typeof intensity !== 'number' || !Number.isInteger(intensity) || intensity < 0 || intensity > 100) {
        throw new Error('CHECK');
      }
      if (typeof speed !== 'number' || !Number.isInteger(speed) || speed < 0 || speed > 100) {
        throw new Error('CHECK');
      }
      if (favorite !== 0 && favorite !== 1) {
        throw new Error('CHECK');
      }
      this.presets.set(String(id), {
        id: String(id),
        name: String(name),
        shape: String(shape),
        visual_intensity: intensity,
        speed,
        favorite,
        updated_at: String(updatedAt),
        steps: String(steps),
      });
      return { changes: 1 };
    }
    if (sql.startsWith('INSERT INTO settings')) {
      this.settings.set(String(params[0]), String(params[1]));
      return { changes: 1 };
    }
    if (sql.startsWith('INSERT INTO schema_migrations')) {
      this.migrations.set(Number(params[0]), String(params[1]));
      return { changes: 1 };
    }
    if (sql.startsWith('DELETE FROM presets WHERE id')) {
      this.presets.delete(String(params[0]));
      return { changes: 1 };
    }
    if (sql === 'DELETE FROM presets') {
      const changes = this.presets.size;
      this.presets.clear();
      return { changes };
    }
    if (sql === 'DELETE FROM settings') {
      const changes = this.settings.size;
      this.settings.clear();
      return { changes };
    }
    throw new Error(`UNSUPPORTED_SQL ${sql}`);
  }

  async getAllAsync<T>(source: string): Promise<T[]> {
    const sql = normalize(source);
    if (sql.startsWith('SELECT id, name, shape, visual_intensity, speed, favorite, updated_at')) {
      return [...this.presets.values()] as T[];
    }
    if (sql.startsWith('SELECT key, value FROM settings')) {
      return [...this.settings.entries()].map(([key, value]) => ({ key, value })) as T[];
    }
    if (sql.startsWith('SELECT version FROM schema_migrations')) {
      return [...this.migrations.keys()].map((version) => ({ version })) as T[];
    }
    throw new Error(`UNSUPPORTED_SQL ${sql}`);
  }

  async withTransactionAsync(task: () => Promise<void>): Promise<void> {
    const snapshot = this.capture();
    try {
      await task();
    } catch (error) {
      this.restore(snapshot);
      throw error;
    }
  }

  private capture(): Snapshot {
    return {
      presets: [...this.presets.entries()].map(([id, row]) => [id, { ...row }]),
      settings: [...this.settings.entries()],
      migrations: [...this.migrations.entries()],
    };
  }

  private restore(snapshot: Snapshot) {
    this.presets = new Map(snapshot.presets);
    this.settings = new Map(snapshot.settings);
    this.migrations = new Map(snapshot.migrations);
  }
}

function normalize(source: string) {
  return source.replace(/\s+/g, ' ').trim();
}
