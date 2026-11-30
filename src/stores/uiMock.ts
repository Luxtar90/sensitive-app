import { create } from 'zustand';

import {
  commit,
  persistClear,
  persistDeletePreset,
  persistPreset,
  persistSettings,
  readPersisted,
  setStorageFailureHandler,
} from '@/adapters/storage/persist';
import i18n from '@/i18n';
import { createVisualPreset, VisualPreset } from '@/domain/preset';
import { Language, StoredSettings } from '@/domain/settings';
import { Capability } from '@/domain/feedback';

export type { VisualPreset, Shape } from '@/domain/preset';
export type { Language } from '@/domain/settings';
export type { Capability } from '@/domain/feedback';
export type PreviewState = 'idle' | 'previewing' | 'stopped' | 'error';
export type LibraryView = 'ready' | 'loading' | 'error' | 'empty';

interface UiMockState {
  ready: boolean;
  onboarded: boolean;
  feedbackEnabled: boolean;
  reduceMotion: boolean;
  language: Language;
  lockEnabled: boolean;
  unlocked: boolean;
  capability: Capability;
  preview: PreviewState;
  notice: string | null;
  libraryView: LibraryView;
  presets: VisualPreset[];
  applyHydration: (presets: VisualPreset[], settings: StoredSettings) => void;
  failHydration: (notice: string) => void;
  replacePersisted: (presets: VisualPreset[], settings: StoredSettings) => void;
  completeOnboarding: (feedbackEnabled: boolean) => void;
  setFeedbackEnabled: (enabled: boolean) => void;
  setReduceMotion: (enabled: boolean) => void;
  setLanguage: (language: Language) => void;
  setLockEnabled: (lockEnabled: boolean) => void;
  setUnlocked: (unlocked: boolean) => void;
  setCapability: (capability: Capability) => void;
  setPreview: (preview: PreviewState) => void;
  setNotice: (notice: string | null) => void;
  setLibraryView: (libraryView: LibraryView) => void;
  toggleFavorite: (id: string) => void;
  updatePreset: (
    id: string,
    patch: Pick<VisualPreset, 'name' | 'shape' | 'visualIntensity' | 'speed'> & { steps?: VisualPreset['steps'] },
  ) => void;
  createPreset: (name: string) => string | null;
  removePreset: (id: string) => void;
  resetSession: () => void;
}

const ephemeralDefaults = {
  capability: 'unknown' as const,
  preview: 'idle' as const,
  libraryView: 'ready' as const,
};

function currentSettings(state: UiMockState): StoredSettings {
  return {
    onboarded: state.onboarded,
    feedbackEnabled: state.feedbackEnabled,
    reduceMotion: state.reduceMotion,
    language: state.language,
    lockEnabled: state.lockEnabled,
  };
}

export const useUiMock = create<UiMockState>((set, get) => ({
  ready: false,
  onboarded: false,
  feedbackEnabled: true,
  reduceMotion: false,
  language: 'es',
  lockEnabled: false,
  unlocked: true,
  notice: null,
  presets: [],
  ...ephemeralDefaults,
  applyHydration: (presets, settings) =>
    set({
      ready: true,
      presets,
      onboarded: settings.onboarded,
      feedbackEnabled: settings.feedbackEnabled,
      reduceMotion: settings.reduceMotion,
      language: settings.language,
      lockEnabled: settings.lockEnabled,
      unlocked: !settings.lockEnabled,
    }),
  failHydration: (notice) =>
    set({ ready: true, notice, presets: [], onboarded: false, lockEnabled: false, unlocked: true }),
  replacePersisted: (presets, settings) =>
    set((state) => ({
      presets,
      onboarded: settings.onboarded,
      feedbackEnabled: settings.feedbackEnabled,
      reduceMotion: settings.reduceMotion,
      language: settings.language,
      lockEnabled: settings.lockEnabled,
      unlocked: settings.lockEnabled ? state.unlocked : true,
    })),
  completeOnboarding: (feedbackEnabled) => {
    set({ onboarded: true, feedbackEnabled });
    commit(() => persistSettings(currentSettings(get())));
  },
  setFeedbackEnabled: (feedbackEnabled) => {
    set({ feedbackEnabled });
    commit(() => persistSettings(currentSettings(get())));
  },
  setReduceMotion: (reduceMotion) => {
    set({ reduceMotion });
    commit(() => persistSettings(currentSettings(get())));
  },
  setLanguage: (language) => {
    set({ language });
    commit(() => persistSettings(currentSettings(get())));
  },
  setLockEnabled: (lockEnabled) => {
    set({ lockEnabled, unlocked: lockEnabled ? get().unlocked : true });
    commit(() => persistSettings(currentSettings(get())));
  },
  setUnlocked: (unlocked) => set({ unlocked }),
  setCapability: (capability) => set({ capability }),
  setPreview: (preview) => set({ preview }),
  setNotice: (notice) => set({ notice }),
  setLibraryView: (libraryView) => set({ libraryView }),
  toggleFavorite: (id) => {
    const updatedAt = new Date().toISOString();
    let changed: VisualPreset | undefined;
    set((state) => ({
      presets: state.presets.map((preset) => {
        if (preset.id !== id) return preset;
        changed = { ...preset, favorite: !preset.favorite, updatedAt };
        return changed;
      }),
    }));
    if (!changed) return;
    const preset = changed;
    commit(() => persistPreset(preset));
  },
  updatePreset: (id, patch) => {
    let changed: VisualPreset | undefined;
    set((state) => ({
      presets: state.presets.map((preset) => {
        if (preset.id !== id) return preset;
        changed = { ...preset, ...patch, updatedAt: new Date().toISOString() };
        return changed;
      }),
    }));
    if (!changed) return;
    const preset = changed;
    commit(() => persistPreset(preset));
  },
  createPreset: (name) => {
    const preset = createVisualPreset(name);
    if (!preset) return null;
    set((state) => ({ presets: [...state.presets, preset] }));
    commit(() => persistPreset(preset));
    return preset.id;
  },
  removePreset: (id) => {
    set((state) => ({ presets: state.presets.filter((preset) => preset.id !== id) }));
    commit(() => persistDeletePreset(id));
  },
  resetSession: () => {
    set({
      onboarded: false,
      feedbackEnabled: true,
      reduceMotion: false,
      language: 'es',
      lockEnabled: false,
      unlocked: true,
      presets: [],
      ...ephemeralDefaults,
    });
    commit(() => persistClear());
  },
}));

setStorageFailureHandler(async () => {
  try {
    const stored = await readPersisted();
    await i18n.changeLanguage(stored.settings.language);
    useUiMock.getState().replacePersisted(stored.presets, stored.settings);
  } catch {
    // Keep the in-memory copy when the database cannot be read.
  }
  useUiMock.setState({ notice: 'errors.storage' });
});
