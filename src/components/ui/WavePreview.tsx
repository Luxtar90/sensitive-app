import { useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, StyleSheet, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PatternPreview } from '@/components/haptic/PatternPreview';
import { WaveformVisualizerProps } from '@/components/haptic/WaveformVisualizer';
import { AppText } from '@/components/ui/AppText';
import { shouldAnimatePreview } from '@/features/preview/motion';
import { Shape, useUiMock } from '@/stores/uiMock';
import { colors, radius, spacing } from '@/theme/tokens';

type WavePreviewProps = {
  shape: Shape;
  visualIntensity: number;
  speed?: number;
  variant?: 'card' | 'line';
  events?: WaveformVisualizerProps['events'];
};

export function WavePreview({ shape, visualIntensity, speed = 50, variant = 'card', events }: WavePreviewProps) {
  const { t } = useTranslation();
  const preview = useUiMock((state) => state.preview);
  const preference = useUiMock((state) => state.reduceMotion);
  const focused = useIsFocused();
  const [systemReduce, setSystemReduce] = useState(false);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const reduceMotion = preference || systemReduce;
  const moving = shouldAnimatePreview({
    preview,
    focused,
    reduceMotion,
    appActive,
  });
  const label = `${t(`shapes.${shape}`)}. ${t(`previewState.${preview}`)}. ${t('presets.intensity', { value: visualIntensity })}`;

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setSystemReduce(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setSystemReduce(enabled);
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      setAppActive(next === 'active');
    });
    return () => subscription.remove();
  }, []);

  const figure = (
    <PatternPreview
      bare={variant === 'line'}
      shape={shape}
      visualIntensity={visualIntensity}
      speed={speed}
      events={events}
      active={moving}
      height={variant === 'line' ? 72 : 120}
    />
  );

  if (variant === 'line') {
    return (
      <View accessibilityElementsHidden importantForAccessibility="no" style={styles.line}>
        {figure}
      </View>
    );
  }

  return (
    <View accessibilityRole="image" accessibilityLabel={label} style={styles.frame}>
      {figure}
      <AppText variant="muted">{label}</AppText>
      {reduceMotion ? <AppText variant="muted">{t('settings.motionOn')}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  line: {
    width: '100%',
  },
});
