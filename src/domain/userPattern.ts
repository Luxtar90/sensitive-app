import { feltDurationMs } from '@/domain/motorLevel';

export type BuildBlock = 'soft' | 'strong' | 'buzz' | 'hold';

export type UserStep = {
  block: BuildBlock;
  silenceMs: number;
};

const SILENCE = [250, 600, 1200] as const;

const DURATION_MS: Record<string, Record<BuildBlock, number>> = {
  ios: { soft: 40, strong: 50, buzz: 400, hold: 1000 },
  android: { soft: 40, strong: 140, buzz: 320, hold: 1000 },
  web: { soft: 40, strong: 140, buzz: 320, hold: 1000 },
};

export function offeredBlocks(os: string): BuildBlock[] {
  if (os === 'ios') return ['soft', 'strong', 'buzz', 'hold'];
  if (os === 'android' || os === 'web') return ['soft', 'strong', 'buzz', 'hold'];
  return ['buzz'];
}

export function nextSilence(current: number): number {
  return SILENCE.find((gap) => gap > current) ?? SILENCE[0];
}

export function pacedSilence(baseMs: number, speed: number): number {
  const pace = Math.min(100, Math.max(0, Math.round(speed)));
  const floor = Math.max(70, Math.round(baseMs * 0.22));
  const ceiling = Math.round(baseMs * 3.4);
  if (pace === 50) return baseMs;
  if (pace > 50) return Math.round(baseMs + ((floor - baseMs) * (pace - 50)) / 50);
  return Math.round(ceiling + ((baseMs - ceiling) * pace) / 50);
}

export function stepsToEvents(
  steps: UserStep[],
  intensity: number,
  os: string,
  speed = 50,
): { durationMs: number; silenceMs: number; level: number }[] {
  const level = Math.min(100, Math.max(0, Math.round(intensity)));
  const durations = DURATION_MS[os] ?? DURATION_MS.android;
  return steps.slice(0, 8).map((step) => ({
    durationMs: step.block === 'hold' ? durations.hold : feltDurationMs(durations[step.block], level),
    silenceMs: step.block === 'hold' ? 0 : pacedSilence(step.silenceMs, speed),
    level,
  }));
}
