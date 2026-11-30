import i18n from '@/i18n';
import { getDatabase } from '@/adapters/storage/database';
import { listPresets, loadSettings } from '@/adapters/storage/repository';
import { useUiMock } from '@/stores/uiMock';

export async function hydrate(): Promise<void> {
  try {
    const db = await getDatabase();
    const presets = await listPresets(db);
    const settings = await loadSettings(db);
    await i18n.changeLanguage(settings.language);
    useUiMock.getState().applyHydration(presets, settings);
  } catch {
    useUiMock.getState().failHydration(i18n.t('errors.storage'));
  }
}
