import { AppErrorCode } from '@/domain/errors';

export type Capability = 'supported' | 'unsupported' | 'unknown';

export type FeedbackResult =
  | { ok: true; effect: 'none' | 'standard' }
  | { ok: false; code: Extract<AppErrorCode, 'UNSUPPORTED' | 'INTERRUPTED' | 'UNKNOWN'>; effect: 'visual' };

export interface HapticPort {
  impactOnce(): Promise<void>;
}

export function classifyCapability(env: { os: string; canVibrate: boolean | null }): Capability {
  if (env.os === 'web' && env.canVibrate === false) return 'unsupported';
  return 'unknown';
}

export function shouldResumeFeedback(): boolean {
  return false;
}

export function decideFeedback(input: {
  feedbackEnabled: boolean;
  appActive: boolean;
  capability: Capability;
}): 'skip' | 'visual' | 'standard' {
  if (!input.feedbackEnabled) return 'skip';
  if (!input.appActive || input.capability === 'unsupported') return 'visual';
  return 'standard';
}

type FeedbackRequest = {
  feedbackEnabled: boolean;
  appActive: boolean;
  capability: Capability;
  port: HapticPort;
};

export function createFeedbackSession() {
  let attempt = 0;
  return {
    interrupt() {
      attempt += 1;
    },
    async request(input: FeedbackRequest): Promise<FeedbackResult> {
      const token = attempt;
      const decision = decideFeedback(input);
      if (decision === 'skip') return { ok: true, effect: 'none' };
      if (decision === 'visual') {
        return {
          ok: false,
          code: input.appActive ? 'UNSUPPORTED' : 'INTERRUPTED',
          effect: 'visual',
        };
      }
      if (token !== attempt) return { ok: false, code: 'INTERRUPTED', effect: 'visual' };
      try {
        await input.port.impactOnce();
      } catch {
        if (token !== attempt) return { ok: false, code: 'INTERRUPTED', effect: 'visual' };
        return { ok: false, code: 'UNKNOWN', effect: 'visual' };
      }
      if (token !== attempt) return { ok: false, code: 'INTERRUPTED', effect: 'visual' };
      return { ok: true, effect: 'standard' };
    },
  };
}

const standardFeedback = createFeedbackSession();

export function interruptStandardFeedback(): void {
  standardFeedback.interrupt();
}

export function requestStandardFeedback(input: FeedbackRequest): Promise<FeedbackResult> {
  return standardFeedback.request(input);
}

