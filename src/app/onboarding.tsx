import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { useUiMock } from '@/stores/uiMock';
import { colors, radius, spacing } from '@/theme/tokens';

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const notice = useUiMock((state) => state.notice);
  const completeOnboarding = useUiMock((state) => state.completeOnboarding);
  const [feedbackEnabled, setFeedbackEnabled] = useState(true);

  return (
    <Screen title={t('onboarding.title')} edges={['top', 'left', 'right', 'bottom']}>
      <AppText variant="muted">{t('brand.slogan')}</AppText>
      {notice ? (
        <AppText accessibilityRole="alert" variant="body">
          {t(notice)}
        </AppText>
      ) : null}
      <Section title={t('onboarding.purposeTitle')} body={t('onboarding.purposeBody')} />
      <Section title={t('onboarding.limitsTitle')} body={t('onboarding.limitsBody')} />
      <Section title={t('onboarding.privacyTitle')} body={t('onboarding.privacyBody')} />
      <View accessibilityRole="radiogroup" accessibilityLabel={t('onboarding.feedbackLabel')} style={styles.group}>
        <AppText variant="label">{t('onboarding.feedbackLabel')}</AppText>
        <AppText variant="muted">{t('onboarding.feedbackHint')}</AppText>
        <Choice
          label={t('onboarding.feedbackOn')}
          selected={feedbackEnabled}
          onPress={() => setFeedbackEnabled(true)}
        />
        <Choice
          label={t('onboarding.feedbackOff')}
          selected={!feedbackEnabled}
          onPress={() => setFeedbackEnabled(false)}
        />
      </View>
      <Button onPress={() => completeOnboarding(feedbackEnabled)}>{t('onboarding.start')}</Button>
    </Screen>
  );
}

function Section({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.section}>
      <AppText variant="label">{title}</AppText>
      <AppText variant="body">{body}</AppText>
    </View>
  );
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Button variant={selected ? 'primary' : 'secondary'} selected={selected} onPress={onPress}>
      {label}
    </Button>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  group: {
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
});
