import { Platform, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { hapticProfile } from '@/domain/hapticPattern';
import { colors, radius, spacing } from '@/theme/tokens';

export function DeviceCapabilities() {
  const { t } = useTranslation();
  const profile = hapticProfile(Platform.OS);
  const lines = [
    t('device.amplitudeOff'),
    profile.requestedDurationHonored ? t('device.durationOn') : t('device.durationOff'),
    profile.customEffects ? t('device.customOn') : t('device.customOff'),
    t('device.noHold'),
    profile.cancelStopsCurrentBuzz ? t('device.cancelOn') : t('device.cancelOff'),
    t('device.notSynced'),
  ];

  return (
    <View accessibilityRole="text" style={styles.box}>
      <AppText variant="label">{t('device.title')}</AppText>
      {lines.map((line) => (
        <AppText key={line} variant="muted">
          {line}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
});
