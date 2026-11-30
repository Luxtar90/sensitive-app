import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { PatternPreview } from '@/components/haptic/PatternPreview';
import { WaveformVisualizerProps } from '@/components/haptic/WaveformVisualizer';
import { AppText } from '@/components/ui/AppText';
import { Shape } from '@/domain/preset';
import { colors, radius, spacing } from '@/theme/tokens';

type PatternCardProps = {
  title: string;
  shape: Shape;
  visualIntensity: number;
  speed?: number;
  events?: WaveformVisualizerProps['events'];
  detail?: string;
  children?: ReactNode;
};

export function PatternCard({ title, shape, visualIntensity, speed = 50, events, detail, children }: PatternCardProps) {
  return (
    <View style={styles.card}>
      <AppText variant="label">{title}</AppText>
      {detail ? <AppText variant="muted">{detail}</AppText> : null}
      <PatternPreview bare shape={shape} visualIntensity={visualIntensity} speed={speed} events={events} height={64} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
});
