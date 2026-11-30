import { z } from 'zod';

export const languageSchema = z.enum(['es', 'en']);

export type Language = z.infer<typeof languageSchema>;

export const settingsSchema = z.object({
  onboarded: z.boolean(),
  feedbackEnabled: z.boolean(),
  reduceMotion: z.boolean(),
  language: languageSchema,
  lockEnabled: z.boolean().default(false),
});

export type StoredSettings = z.infer<typeof settingsSchema>;

export const defaultSettings: StoredSettings = {
  onboarded: false,
  feedbackEnabled: true,
  reduceMotion: false,
  language: 'es',
  lockEnabled: false,
};

export function parseSettings(rows: { key: string; value: string }[]): StoredSettings {
  const values = new Map(rows.map((row) => [row.key, row.value]));
  const flag = (key: string, fallback: boolean) => {
    const value = values.get(key);
    if (value === '1') return true;
    if (value === '0') return false;
    return fallback;
  };
  const language = languageSchema.safeParse(values.get('language'));
  return {
    onboarded: flag('onboarded', defaultSettings.onboarded),
    feedbackEnabled: flag('feedback_enabled', defaultSettings.feedbackEnabled),
    reduceMotion: flag('reduce_motion', defaultSettings.reduceMotion),
    language: language.success ? language.data : defaultSettings.language,
    lockEnabled: flag('lock_enabled', defaultSettings.lockEnabled),
  };
}
