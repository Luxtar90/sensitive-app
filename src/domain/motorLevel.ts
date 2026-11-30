export type IosImpact = 'soft' | 'light' | 'medium' | 'heavy' | 'rigid';

export function androidAmplitude(level: number): number {
  const clamped = Math.min(100, Math.max(0, Math.round(level)));
  if (clamped <= 0) return 0;
  return Math.max(1, Math.round((clamped / 100) * 255));
}

export function iosImpactFor(block: 'soft' | 'strong', level: number): IosImpact | null {
  if (level <= 0) return null;
  const steps: IosImpact[] = ['soft', 'light', 'medium', 'heavy', 'rigid'];
  const index = Math.min(4, Math.floor((Math.min(100, level) - 1) / 20));
  return steps[block === 'strong' ? Math.min(4, index + 1) : index];
}

export function iosPulseCount(level: number): number {
  if (level <= 0) return 0;
  if (level < 35) return 1;
  if (level < 70) return 2;
  return 3;
}

export function feltDurationMs(blockMs: number, level: number): number {
  const clamped = Math.min(100, Math.max(0, Math.round(level)));
  if (clamped <= 0) return 0;
  const low = Math.max(30, Math.round(blockMs * 0.4));
  const high = Math.max(low + 80, Math.round(blockMs * 2.8), 360);
  return Math.round(low + ((high - low) * clamped) / 100);
}
