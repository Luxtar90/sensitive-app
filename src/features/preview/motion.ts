type PreviewState = 'idle' | 'previewing' | 'stopped' | 'error';

export function shouldAnimatePreview(input: {
  preview: PreviewState;
  focused: boolean;
  reduceMotion: boolean;
  appActive: boolean;
}): boolean {
  return input.preview === 'previewing' && input.focused && input.appActive && !input.reduceMotion;
}
