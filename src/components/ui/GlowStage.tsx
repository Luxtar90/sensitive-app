import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { WavePreview } from '@/components/ui/WavePreview';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useUiMock, type Shape } from '@/stores/uiMock';
import { colors } from '@/theme/tokens';

type GlowStageProps = {
  shape: Shape;
  visualIntensity: number;
  speed?: number;
};

export function GlowStage({ shape, visualIntensity, speed = 50 }: GlowStageProps) {
  const { t } = useTranslation();
  const preview = useUiMock((state) => state.preview);
  const reduceMotion = useReduceMotion();
  const live = preview === 'previewing' && !reduceMotion;
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!live) {
      cancelAnimation(scale);
      scale.value = 1;
      return;
    }
    scale.value = withRepeat(withTiming(1.05, { duration: 1400 }), -1, true);
    return () => {
      cancelAnimation(scale);
      scale.value = 1;
    };
  }, [live, scale]);

  const halo = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const label = `${t(`shapes.${shape}`)}. ${t(`previewState.${preview}`)}. ${t('presets.intensity', { value: visualIntensity })}`;
  const reach = 96 + Math.round((visualIntensity / 100) * 44);

  return (
    <View style={styles.wrap}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.stage}>
        <Animated.View style={[styles.halo, halo]} />
        <View
          style={[
            styles.ring,
            { width: reach, height: reach, borderRadius: reach / 2 },
          ]}
        />
        <View style={styles.core} />
        <View pointerEvents="none" style={styles.wave}>
          <WavePreview variant="line" shape={shape} visualIntensity={visualIntensity} speed={speed} />
        </View>
      </View>
      <AppText variant="muted" accessibilityRole="image" accessibilityLabel={label} style={styles.caption}>
        {t(`shapes.${shape}`)}
      </AppText>
      {reduceMotion ? (
        <AppText variant="muted" style={styles.caption}>
          {t('settings.motionOn')}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 8,
  },
  stage: {
    width: 152,
    height: 152,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 152,
    height: 152,
    borderRadius: 76,
    borderWidth: 1,
    borderColor: colors.primaryRing,
    backgroundColor: colors.primaryGlow,
  },
  ring: {
    position: 'absolute',
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 1,
    borderColor: colors.primaryRing,
    backgroundColor: colors.accentGlow,
  },
  core: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  wave: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: 40,
    height: 72,
  },
  caption: {
    textAlign: 'center',
  },
});
