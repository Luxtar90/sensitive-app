import { migrate } from '@/adapters/storage/migrations';
import { openExpoDatabase } from '@/adapters/storage/expoDatabase';
import { SqlDatabase } from '@/adapters/storage/sql';

let opening: Promise<SqlDatabase> | null = null;

export function getDatabase(): Promise<SqlDatabase> {
  opening ??= openExpoDatabase()
    .then(async (db) => {
      await migrate(db);
      return db;
    })
    .catch((error: unknown) => {
      opening = null;
      throw error;
    });
  return opening;
}
