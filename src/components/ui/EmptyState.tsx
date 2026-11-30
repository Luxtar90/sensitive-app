import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { colors, radius, spacing } from '@/theme/tokens';

type MessageProps = {
  title: string;
  body: string;
};

export function EmptyState({ title, body }: MessageProps) {
  return (
    <View style={styles.box} accessibilityRole="text">
      <AppText variant="label">{title}</AppText>
      <AppText variant="body">{body}</AppText>
    </View>
  );
}

export function ErrorState({ title, body }: MessageProps) {
  return (
    <View style={styles.box} accessibilityRole="alert">
      <AppText variant="label">{title}</AppText>
      <AppText variant="body">{body}</AppText>
    </View>
  );
}

export function LoadingState({ label }: { label: string }) {
  const { t } = useTranslation();
  const reduceMotion = useReduceMotion();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(pulse);
      pulse.value = 1;
      return;
    }
    pulse.value = withRepeat(withTiming(1.06, { duration: 1600 }), -1, true);
    return () => {
      cancelAnimation(pulse);
    };
  }, [pulse, reduceMotion]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View style={styles.loading} accessibilityRole="progressbar" accessibilityLabel={label}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.mark}>
        <Animated.View style={[styles.halo, haloStyle]} />
        <View style={styles.ring} />
        <View style={styles.core} />
      </View>
      <AppText variant="display" style={styles.brand}>
        {t('brand.name')}
      </AppText>
      <AppText variant="muted" style={styles.caption}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  loading: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  mark: {
    width: 148,
    height: 148,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  halo: {
    position: 'absolute',
    width: 148,
    height: 148,
    borderRadius: 74,
    borderWidth: 1,
    borderColor: colors.primaryRing,
    backgroundColor: colors.primaryGlow,
  },
  ring: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.accentGlow,
  },
  core: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  brand: {
    textAlign: 'center',
  },
  caption: {
    textAlign: 'center',
  },
});
