import { Platform, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { BlockChoices } from '@/components/haptic/BlockChoices';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { BuildBlock } from '@/domain/userPattern';
import { colors, radius, spacing } from '@/theme/tokens';

type StartPatternProps = {
  onStart: (block: BuildBlock) => void;
};

function deviceKey(): 'ios' | 'android' | 'web' | 'other' {
  if (Platform.OS === 'ios' || Platform.OS === 'android' || Platform.OS === 'web') return Platform.OS;
  return 'other';
}

export function StartPattern({ onStart }: StartPatternProps) {
  const { t } = useTranslation();
  const os = deviceKey();
  const steps = [t('home.stepChoose'), t('home.stepFeel'), t('home.stepSave')];

  return (
    <View style={styles.wrap}>
      <View style={styles.mark}>
        <Icon name="wave" color={colors.accent} size={28} />
      </View>
      <AppText accessibilityRole="header" style={styles.title}>
        {t('home.startTitle')}
      </AppText>
      <AppText variant="muted" style={styles.body}>
        {t('home.startBody')}
      </AppText>
      <View style={styles.steps}>
        {steps.map((label, index) => (
          <View key={label} style={styles.step}>
            <AppText variant="label" style={styles.stepIndex}>
              {index + 1}
            </AppText>
            <AppText variant="muted" style={styles.stepLabel}>
              {label}
            </AppText>
          </View>
        ))}
      </View>
      <AppText variant="label">{t('home.startChoose')}</AppText>
      <AppText variant="muted">{t(`editor.device.${os}`)}</AppText>
      <BlockChoices layout="stack" onPick={onStart} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  mark: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: colors.accentGlow,
    borderWidth: 1,
    borderColor: colors.primaryRing,
  },
  title: {
    textAlign: 'center',
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
  },
  body: {
    textAlign: 'center',
  },
  steps: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  step: {
    flex: 1,
    minHeight: 72,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  stepIndex: {
    color: colors.accent,
  },
  stepLabel: {
    fontSize: 13,
    lineHeight: 18,
  },
});
