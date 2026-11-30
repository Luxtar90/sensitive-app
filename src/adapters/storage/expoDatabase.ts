import * as SQLite from 'expo-sqlite';

import { SqlDatabase } from '@/adapters/storage/sql';

export async function openExpoDatabase(): Promise<SqlDatabase> {
  const db = await SQLite.openDatabaseAsync('sensitive.db');
  return {
    execAsync: (source) => db.execAsync(source),
    runAsync: (source, ...params) => db.runAsync(source, ...params),
    getAllAsync: (source, ...params) => db.getAllAsync(source, ...params),
    withTransactionAsync: (task) => db.withTransactionAsync(task),
  };
}
