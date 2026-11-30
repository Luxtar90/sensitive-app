/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { shouldAnimatePreview } from '@/features/preview/motion';

const playing = {
  preview: 'previewing' as const,
  focused: true,
  reduceMotion: false,
  appActive: true,
};

describe('visual preview motion', () => {
  it('moves only while a focused, active preview is allowed', () => {
    assert.equal(shouldAnimatePreview(playing), true);
  });

  it('pauses when the screen is not visible', () => {
    assert.equal(shouldAnimatePreview({ ...playing, focused: false }), false);
  });

  it('pauses in the background', () => {
    assert.equal(shouldAnimatePreview({ ...playing, appActive: false }), false);
  });

  it('pauses when motion is reduced', () => {
    assert.equal(shouldAnimatePreview({ ...playing, reduceMotion: true }), false);
  });

  it('stays still unless the preview was started', () => {
    assert.equal(shouldAnimatePreview({ ...playing, preview: 'idle' }), false);
    assert.equal(shouldAnimatePreview({ ...playing, preview: 'stopped' }), false);
  });
});
