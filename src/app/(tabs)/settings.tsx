import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon, type IconName } from '@/components/ui/Icon';
import { PlayingStop } from '@/components/ui/PlayingStop';
import { Screen } from '@/components/ui/Screen';
import { interruptWavePreview, openVibrateSettings } from '@/features/feedback/play';
import { requestLockEnable } from '@/features/privacy/lock';
import i18n from '@/i18n';
import { Language, useUiMock } from '@/stores/uiMock';
import { colors, radius, spacing, touch } from '@/theme/tokens';

const version = Constants.expoConfig?.version ?? '1.0.0';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const language = useUiMock((state) => state.language);
  const setLanguage = useUiMock((state) => state.setLanguage);
  const reduceMotion = useUiMock((state) => state.reduceMotion);
  const setReduceMotion = useUiMock((state) => state.setReduceMotion);
  const feedbackEnabled = useUiMock((state) => state.feedbackEnabled);
  const setFeedbackEnabled = useUiMock((state) => state.setFeedbackEnabled);
  const notice = useUiMock((state) => state.notice);
  const setNotice = useUiMock((state) => state.setNotice);
  const resetSession = useUiMock((state) => state.resetSession);
  const lockEnabled = useUiMock((state) => state.lockEnabled);
  const setLockEnabled = useUiMock((state) => state.setLockEnabled);
  const setUnlocked = useUiMock((state) => state.setUnlocked);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [lockBusy, setLockBusy] = useState(false);

  const chooseLanguage = (next: Language) => {
    setLanguage(next);
    void i18n.changeLanguage(next);
  };

  const toggleFeedback = (next: boolean) => {
    setFeedbackEnabled(next);
    if (!next) {
      interruptWavePreview();
      useUiMock.getState().setPreview('stopped');
    }
  };

  const toggleLock = async (next: boolean) => {
    if (lockBusy || next === lockEnabled) return;
    if (!next) {
      setLockEnabled(false);
      setUnlocked(true);
      setNotice('settings.lockOffNotice');
      return;
    }
    setLockBusy(true);
    try {
      const decision = await requestLockEnable({
        prompt: t('lock.prompt'),
        cancel: t('lock.cancel'),
      });
      if (decision.lockEnabled) {
        setUnlocked(true);
        setLockEnabled(true);
        setNotice('settings.lockOnNotice');
      } else if (decision.notice === 'cancelled') {
        setLockEnabled(false);
        setNotice('settings.lockCancelled');
      } else if (decision.notice === 'unavailable') {
        setLockEnabled(false);
        setNotice('settings.lockUnavailable');
      } else {
        setLockEnabled(false);
        setNotice('settings.lockFailed');
      }
    } finally {
      setLockBusy(false);
    }
  };

  return (
    <Screen showStatus={false} style={styles.screen}>
      <AppText accessibilityRole="header" style={styles.title}>
        {t('settings.title')}
      </AppText>
      <PlayingStop />

      <View style={styles.identity}>
        <View style={styles.logo}>
          <Icon name="wave" color={colors.text} size={26} />
        </View>
        <View style={styles.identityCopy}>
          <AppText variant="label" style={styles.word}>
            {t('brand.name')}
          </AppText>
          <AppText variant="muted">{t('settings.version', { version })}</AppText>
        </View>
      </View>
      <AppText variant="muted">{t('settings.aboutBody')}</AppText>

      <Group title={t('settings.general')}>
        <Row icon="moon" title={t('settings.appearance')} value={t('settings.appearanceValue')} divided={false} />
        <Row
          icon="globe"
          title={t('settings.language')}
          value={language === 'es' ? t('settings.spanish') : t('settings.english')}
          onPress={() => chooseLanguage(language === 'es' ? 'en' : 'es')}
        />
        <Row
          icon="vibrate"
          title={t('settings.vibrationTitle')}
          value={feedbackEnabled ? t('settings.vibrationOn') : t('settings.vibrationOff')}
          switchValue={feedbackEnabled}
          onSwitch={toggleFeedback}
        />
        <Row
          icon="settings"
          title={t('settings.systemVibration')}
          onPress={() => {
            void openVibrateSettings().then((where) => {
              if (where === 'app') setNotice('home.vibrateSettingsApp');
            });
          }}
        />
        <Row icon="clock" title={t('settings.motion')} switchValue={reduceMotion} onSwitch={setReduceMotion} />
      </Group>

      <Group title={t('settings.privacy')}>
        <Row
          icon="fingerprint"
          title={t('settings.lock')}
          detail={lockEnabled ? t('settings.lockOn') : t('settings.lockBody')}
          switchValue={lockEnabled}
          switchDisabled={lockBusy}
          onSwitch={(next) => void toggleLock(next)}
          divided={false}
        />
      </Group>

      <Group title={t('settings.more')}>
        <Row icon="slash" title={t('settings.delete')} danger onPress={() => setConfirmDelete(true)} divided={false} />
      </Group>

      {notice ? (
        <AppText accessibilityRole="alert" variant="muted">
          {t(notice)}
        </AppText>
      ) : null}

      <ConfirmDialog
        visible={confirmDelete}
        title={t('settings.deleteTitle')}
        body={t('settings.deleteBody')}
        confirmLabel={t('settings.deleteConfirm')}
        cancelLabel={t('settings.deleteCancel')}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          resetSession();
          void i18n.changeLanguage('es');
          useUiMock.getState().setNotice('settings.deleted');
        }}
      />
    </Screen>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="muted" style={styles.sectionLabel}>
        {title}
      </AppText>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({
  icon,
  title,
  value,
  detail,
  onPress,
  switchValue,
  onSwitch,
  switchDisabled = false,
  danger = false,
  divided = true,
}: {
  icon: IconName;
  title: string;
  value?: string;
  detail?: string;
  onPress?: () => void;
  switchValue?: boolean;
  onSwitch?: (next: boolean) => void;
  switchDisabled?: boolean;
  danger?: boolean;
  divided?: boolean;
}) {
  const body = (
    <>
      <View style={styles.iconBox}>
        <Icon name={icon} color={danger ? colors.danger : colors.primary} size={18} />
      </View>
      <View style={styles.copy}>
        <AppText variant="label" style={danger ? styles.danger : undefined}>
          {title}
        </AppText>
        {detail ? (
          <AppText variant="muted" style={styles.detail}>
            {detail}
          </AppText>
        ) : null}
      </View>
      {value ? (
        <AppText variant="muted" style={styles.value}>
          {value}
        </AppText>
      ) : null}
      {onSwitch ? (
        <Switch
          accessibilityLabel={title}
          value={switchValue}
          disabled={switchDisabled}
          onValueChange={onSwitch}
          trackColor={{ false: colors.background, true: colors.primary }}
          thumbColor={colors.text}
        />
      ) : null}
      {onPress && !onSwitch ? <Icon name="chevron" color={colors.muted} size={18} /> : null}
    </>
  );

  if (!onPress) {
    return <View style={[styles.row, !divided && styles.rowFirst]}>{body}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${title}. ${value}` : title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, !divided && styles.rowFirst, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 40,
  },
  identity: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  identityCopy: {
    flex: 1,
    gap: 2,
  },
  word: {
    fontSize: 18,
    lineHeight: 24,
    textTransform: 'capitalize',
  },
  section: {
    gap: spacing.sm,
  },
  sectionLabel: {
    marginLeft: spacing.xs,
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  row: {
    minHeight: touch.min + 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.background,
  },
  rowFirst: {
    borderTopWidth: 0,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  detail: {
    fontSize: 13,
    lineHeight: 18,
  },
  value: {
    fontSize: 14,
  },
  danger: {
    color: colors.danger,
  },
  pressed: {
    opacity: 0.75,
  },
});
