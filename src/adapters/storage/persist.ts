import { getDatabase } from '@/adapters/storage/database';
import { clearUserData, deletePreset, listPresets, loadSettings, savePreset, saveSettings } from '@/adapters/storage/repository';
import { VisualPreset } from '@/domain/preset';
import { StoredSettings } from '@/domain/settings';

let chain: Promise<void> = Promise.resolve();
let onFailure: () => Promise<void> | void = () => undefined;

export function setStorageFailureHandler(handler: () => Promise<void> | void) {
  onFailure = handler;
}

export function commit(work: () => Promise<void>): void {
  const run = chain.then(work, work);
  chain = run.then(
    () => undefined,
    () => onFailure(),
  );
}

export async function persistPreset(preset: VisualPreset): Promise<void> {
  const db = await getDatabase();
  const saved = await savePreset(db, preset);
  if (!saved.ok) {
    throw new Error(saved.code);
  }
}

export async function persistSettings(settings: StoredSettings): Promise<void> {
  const db = await getDatabase();
  const saved = await saveSettings(db, settings);
  if (!saved.ok) {
    throw new Error(saved.code);
  }
}

export async function persistDeletePreset(id: string): Promise<void> {
  const db = await getDatabase();
  await deletePreset(db, id);
}

export async function persistClear(): Promise<void> {
  const db = await getDatabase();
  await clearUserData(db);
}

export async function readPersisted(): Promise<{ presets: VisualPreset[]; settings: StoredSettings }> {
  const db = await getDatabase();
  return {
    presets: await listPresets(db),
    settings: await loadSettings(db),
  };
}
