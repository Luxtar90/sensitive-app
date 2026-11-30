import { Shape } from '@/domain/preset';
import { patternEvents } from '@/domain/hapticPattern';

export type WaveBeat = { waitMs: number; durationMs: number };

export function buildWaveBeats(shape: Shape, intensity: number, speed = 50): WaveBeat[] {
  return patternEvents(shape, intensity, speed).map((event) => ({
    waitMs: event.silenceMs,
    durationMs: event.durationMs,
  }));
}

export function vibrationPattern(shape: Shape, intensity: number, os: 'ios' | 'android', speed = 50): number[] {
  const beats = buildWaveBeats(shape, intensity, speed);
  if (os === 'ios') return beats.map((beat) => beat.waitMs);
  return beats.flatMap((beat) => [beat.waitMs, beat.durationMs]);
}

export async function runWaveBeats(
  beats: WaveBeat[],
  play: (durationMs: number) => Promise<void>,
  cancelled: () => boolean,
  wait: (ms: number) => Promise<void>,
): Promise<'done' | 'interrupted'> {
  for (const beat of beats) {
    if (cancelled()) return 'interrupted';
    if (beat.waitMs > 0) {
      await wait(beat.waitMs);
      if (cancelled()) return 'interrupted';
    }
    await play(beat.durationMs);
  }
  return cancelled() ? 'interrupted' : 'done';
}
