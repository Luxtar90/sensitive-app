import { isPresetNameKey, PresetNameKey, VisualPreset } from '@/domain/preset';

export function presetTitle(preset: Pick<VisualPreset, 'name'>, translate: (key: PresetNameKey) => string) {
  return isPresetNameKey(preset.name) ? translate(preset.name) : preset.name;
}

export function catalogTitle(preset: Pick<VisualPreset, 'name' | 'shape'>, translate: (key: string) => string) {
  if (isPresetNameKey(preset.name)) return translate(`shapes.${preset.shape}`);
  return preset.name;
}
