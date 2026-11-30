import { Shape } from '@/domain/preset';

export const BRIEF_LIMIT_MS = 2500;

export type PatternEvent = {
  durationMs: number;
  silenceMs: number;
  level: number;
};

export type WavePoint = { x: number; y: number };

export type HapticProfile = {
  os: 'ios' | 'android' | 'web' | 'other';
  amplitudeControl: false;
  customEffects: boolean;
  requestedDurationHonored: boolean;
  continuousHold: false;
  cancelStopsCurrentBuzz: boolean;
};

function clampUnit(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

function scaleGap(base: number, pace: number, floor: number): number {
  return Math.max(floor, Math.round(base - ((base - floor) * pace) / 100));
}

export function patternEvents(shape: Shape, intensity: number, speed = 50): PatternEvent[] {
  const level = clampUnit(intensity);
  const pace = clampUnit(speed);
  if (shape === 'flat') {
    return [{ durationMs: 480, silenceMs: scaleGap(900, pace, 500), level }];
  }
  if (shape === 'pulse') {
    return [{ durationMs: 70, silenceMs: scaleGap(1600, pace, 800), level }];
  }
  if (shape === 'rhythm') {
    const tick = scaleGap(420, pace, 280);
    const rest = scaleGap(900, pace, 640);
    return [
      { durationMs: 180, silenceMs: tick, level },
      { durationMs: 180, silenceMs: tick, level },
      { durationMs: 180, silenceMs: rest, level },
    ];
  }
  if (shape === 'steady') {
    return [{ durationMs: 1000, silenceMs: 0, level }];
  }
  const gap = scaleGap(560, pace, 380);
  return [80, 160, 280].map((durationMs) => ({ durationMs, silenceMs: gap, level }));
}

export function cycleDurationMs(events: PatternEvent[]): number {
  return events.reduce((total, event) => total + event.durationMs + event.silenceMs, 0);
}

export function waveformPoints(events: PatternEvent[], width = 320, height = 140): WavePoint[] {
  const total = cycleDurationMs(events) || 1;
  const mid = height / 2;
  const points: WavePoint[] = [];
  let elapsed = 0;
  for (const event of events) {
    const amplitude = 4 + (event.level / 100) * (height * 0.35);
    const x0 = (elapsed / total) * width;
    elapsed += event.durationMs;
    const x1 = (elapsed / total) * width;
    elapsed += event.silenceMs;
    const x2 = (elapsed / total) * width;
    points.push(
      { x: round(x0), y: round(mid) },
      { x: round(x0), y: round(mid - amplitude) },
      { x: round(x1), y: round(mid - amplitude) },
      { x: round(x1), y: round(mid) },
      { x: round(x2), y: round(mid) },
    );
  }
  return points;
}

export function waveformPath(points: WavePoint[]): string {
  return points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x} ${point.y}`).join(' ');
}

export function hapticProfile(os: string): HapticProfile {
  if (os === 'ios') {
    return {
      os: 'ios',
      amplitudeControl: false,
      customEffects: false,
      requestedDurationHonored: false,
      continuousHold: false,
      cancelStopsCurrentBuzz: false,
    };
  }
  if (os === 'android') {
    return {
      os: 'android',
      amplitudeControl: false,
      customEffects: true,
      requestedDurationHonored: true,
      continuousHold: false,
      cancelStopsCurrentBuzz: true,
    };
  }
  if (os === 'web') {
    return {
      os: 'web',
      amplitudeControl: false,
      customEffects: true,
      requestedDurationHonored: true,
      continuousHold: false,
      cancelStopsCurrentBuzz: true,
    };
  }
  return {
    os: 'other',
    amplitudeControl: false,
    customEffects: false,
    requestedDurationHonored: false,
    continuousHold: false,
    cancelStopsCurrentBuzz: false,
  };
}

export type HapticEffect = 'tick' | 'tap' | 'buzz' | 'hold';

export function effectFor(shape: Shape, index: number, os: string): HapticEffect {
  if (shape === 'steady') return 'hold';
  if (os === 'ios') {
    if (shape === 'pulse' || (shape === 'rhythm' && index % 3 === 2) || (shape === 'wave' && index % 3 === 2)) {
      return 'tap';
    }
    if (shape === 'flat' || (shape === 'wave' && index % 3 === 1)) return 'buzz';
    return 'tick';
  }
  if (shape === 'pulse' || shape === 'rhythm') return 'tick';
  return 'buzz';
}

export function eventSpanMs(event: PatternEvent): number {
  return event.durationMs + event.silenceMs;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
