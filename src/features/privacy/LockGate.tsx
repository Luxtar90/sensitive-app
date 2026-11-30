import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { requestUnlock } from '@/features/privacy/lock';
import { LockNotice, releaseLock } from '@/domain/lock';
import { useUiMock } from '@/stores/uiMock';
import { colors } from '@/theme/tokens';

function lockMessage(notice: LockNotice | null, t: (key: string) => string): string {
  if (notice === 'cancelled') return t('lock.cancelled');
  if (notice === 'unavailable') return t('lock.unavailable');
  if (notice === 'failed') return t('lock.failed');
  return t('lock.body');
}

export function LockGate() {
  const { t } = useTranslation();
  const setLockEnabled = useUiMock((state) => state.setLockEnabled);
  const setUnlocked = useUiMock((state) => state.setUnlocked);
  const [notice, setNotice] = useState<LockNotice | null>(null);
  const [busy, setBusy] = useState(false);

  const unlock = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const decision = await requestUnlock({
        prompt: t('lock.prompt'),
        cancel: t('lock.cancel'),
      });
      if (decision.unlocked) setUnlocked(true);
      else setNotice(decision.notice);
    } finally {
      setBusy(false);
    }
  };

  const release = () => {
    const released = releaseLock();
    setLockEnabled(released.lockEnabled);
    setUnlocked(released.unlocked);
  };

  return (
    <View accessibilityViewIsModal style={styles.cover}>
      <Screen title={t('lock.title')}>
        <AppText variant="body">{lockMessage(notice, t)}</AppText>
        <Button disabled={busy} onPress={() => void unlock()}>
          {t('lock.unlock')}
        </Button>
        <Button variant="secondary" onPress={release}>
          {t('lock.release')}
        </Button>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background,
    zIndex: 2,
  },
});
