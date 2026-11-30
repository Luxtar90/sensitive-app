import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { WaveformSvg, type WaveformVisualizerProps } from '@/components/haptic/WaveformSvg';
import { cycleDurationMs, patternEvents, waveformPath, waveformPoints } from '@/domain/hapticPattern';
import { colors } from '@/theme/tokens';

type SkiaPath = {
  isEmpty?: () => boolean;
};

type SkiaApi = {
  Canvas: ComponentType<{ style?: { width: number; height: number }; children?: ReactNode }>;
  Path: ComponentType<{
    path: SkiaPath;
    style: 'stroke';
    strokeWidth: number;
    color: string;
    strokeCap: 'round';
    strokeJoin: 'round';
  }>;
  Skia: {
    Path: {
      MakeFromSVGString: (path: string) => SkiaPath | null;
      Make: () => SkiaPath;
    };
  };
};

function loadSkia(): SkiaApi | null {
  try {
    return require('@shopify/react-native-skia') as SkiaApi;
  } catch {
    return null;
  }
}

const skia = loadSkia();

export function WaveformVisualizer(props: WaveformVisualizerProps) {
  if (!skia) return <WaveformSvg {...props} />;
  return <SkiaWaveform {...props} api={skia} />;
}

function SkiaWaveform({
  shape,
  visualIntensity,
  speed = 50,
  active = false,
  height = 120,
  events: customEvents,
  api,
}: WaveformVisualizerProps & { api: SkiaApi }) {
  const [width, setWidth] = useState(320);
  const events = useMemo(
    () => customEvents ?? patternEvents(shape, visualIntensity, speed),
    [customEvents, shape, visualIntensity, speed],
  );
  const path = useMemo(() => waveformPath(waveformPoints(events, width, height)), [events, width, height]);
  const skPath = useMemo(() => api.Skia.Path.MakeFromSVGString(path) ?? api.Skia.Path.Make(), [api, path]);
  const head = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(head);
    head.value = 0;
    if (!active) return undefined;
    head.value = withRepeat(
      withTiming(Math.max(width - 2, 0), {
        duration: Math.max(cycleDurationMs(events), 1),
        easing: Easing.linear,
      }),
      -1,
      false,
    );
    return () => {
      cancelAnimation(head);
    };
  }, [active, events, head, width]);

  const playhead = useAnimatedStyle(() => ({
    transform: [{ translateX: head.value }],
  }));
  const { Canvas, Path } = api;

  return (
    <View style={[styles.frame, { height }]} onLayout={(event) => setWidth(Math.max(event.nativeEvent.layout.width, 1))}>
      <Canvas style={{ width, height }}>
        <Path path={skPath} style="stroke" strokeWidth={3} color={colors.primary} strokeCap="round" strokeJoin="round" />
      </Canvas>
      <Animated.View pointerEvents="none" style={[styles.playhead, { height }, playhead]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    overflow: 'hidden',
  },
  playhead: {
    position: 'absolute',
    top: 0,
    width: 2,
    backgroundColor: colors.accent,
  },
});
