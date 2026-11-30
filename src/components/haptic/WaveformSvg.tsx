import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { cycleDurationMs, patternEvents, PatternEvent, waveformPath, waveformPoints } from '@/domain/hapticPattern';
import { Shape } from '@/domain/preset';
import { colors } from '@/theme/tokens';

export type WaveformVisualizerProps = {
  shape: Shape;
  visualIntensity: number;
  speed?: number;
  active?: boolean;
  height?: number;
  events?: PatternEvent[];
};

export function WaveformSvg({
  shape,
  visualIntensity,
  speed = 50,
  active = false,
  height = 120,
  events,
}: WaveformVisualizerProps) {
  const [width, setWidth] = useState(320);
  const resolved = useMemo(
    () => events ?? patternEvents(shape, visualIntensity, speed),
    [events, shape, visualIntensity, speed],
  );
  const points = useMemo(() => waveformPoints(resolved, width, height), [resolved, width, height]);
  const path = waveformPath(points);
  const head = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(head);
    head.value = 0;
    if (!active) return undefined;
    head.value = withRepeat(
      withTiming(Math.max(width - 2, 0), {
        duration: Math.max(cycleDurationMs(resolved), 1),
        easing: Easing.linear,
      }),
      -1,
      false,
    );
    return () => {
      cancelAnimation(head);
    };
  }, [active, resolved, head, width]);

  const playhead = useAnimatedStyle(() => ({
    transform: [{ translateX: head.value }],
  }));

  return (
    <View style={[styles.frame, { height }]} onLayout={(event) => setWidth(Math.max(event.nativeEvent.layout.width, 1))}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Path d={path} stroke={colors.primary} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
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
