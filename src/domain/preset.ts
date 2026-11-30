import { z } from 'zod';

export const presetNameKeys = ['presets.wave', 'presets.pulse', 'presets.rhythm'] as const;

export type PresetNameKey = (typeof presetNameKeys)[number];

export const shapeSchema = z.enum(['wave', 'pulse', 'rhythm', 'steady', 'flat']);

export type Shape = z.infer<typeof shapeSchema>;

export const presetSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(60),
  shape: shapeSchema,
  visualIntensity: z.number().int().min(0).max(100),
  speed: z.number().int().min(0).max(100),
  favorite: z.boolean(),
  updatedAt: z.iso.datetime(),
  steps: z
    .array(
      z.object({
        block: z.enum(['soft', 'strong', 'buzz', 'hold']),
        silenceMs: z.number().int().min(0).max(2000),
      }),
    )
    .max(8)
    .default([]),
});

export type VisualPreset = z.infer<typeof presetSchema>;

const nameKeySet = new Set<string>(presetNameKeys);

export function isPresetNameKey(name: string): name is PresetNameKey {
  return nameKeySet.has(name);
}

function randomId(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID();
  const bytes = new Uint8Array(16);
  for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function createVisualPreset(name: string, updatedAt = new Date().toISOString()): VisualPreset | null {
  const parsed = presetSchema.safeParse({
    id: randomId(),
    name,
    shape: 'wave',
    visualIntensity: 40,
    speed: 50,
    favorite: false,
    updatedAt,
  });
  return parsed.success ? parsed.data : null;
}

export const seedPresets: VisualPreset[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'presets.wave',
    shape: 'wave',
    visualIntensity: 40,
    speed: 40,
    favorite: false,
    updatedAt: '2026-11-29T00:00:00.000Z',
    steps: [],
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'presets.pulse',
    shape: 'pulse',
    visualIntensity: 55,
    speed: 50,
    favorite: false,
    updatedAt: '2026-11-29T00:00:00.000Z',
    steps: [],
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'presets.rhythm',
    shape: 'rhythm',
    visualIntensity: 30,
    speed: 70,
    favorite: false,
    updatedAt: '2026-11-29T00:00:00.000Z',
    steps: [],
  },
];
