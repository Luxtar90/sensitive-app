import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { AppState, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PatternCard } from '@/components/haptic/PatternCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { presetTitle } from '@/features/patterns/presetTitle';
import { stepsToEvents } from '@/domain/userPattern';
import { beginWavePreview, interruptWavePreview, loadCapability, releaseWaveOnBlur } from '@/features/feedback/play';
import { useUiMock } from '@/stores/uiMock';

export default function PresetDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const preset = useUiMock((state) => state.presets.find((item) => item.id === id));
  const toggleFavorite = useUiMock((state) => state.toggleFavorite);
  const setPreview = useUiMock((state) => state.setPreview);
  const setNotice = useUiMock((state) => state.setNotice);
  const notice = useUiMock((state) => state.notice);
  const feedbackEnabled = useUiMock((state) => state.feedbackEnabled);
  const capability = useMemo(() => loadCapability(), []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        if (releaseWaveOnBlur()) setPreview('idle');
      };
    }, [setPreview]),
  );

  if (!preset || typeof id !== 'string') {
    return (
      <Screen title={t('preset.title')} showStatus={false} edges={['left', 'right']}>
        <Stack.Screen options={{ title: t('preset.title') }} />
        <ErrorState title={t('preset.missingTitle')} body={t('preset.missingBody')} />
        <Button variant="secondary" onPress={() => router.replace('/library')}>
          {t('preset.back')}
        </Button>
      </Screen>
    );
  }

  const name = presetTitle(preset, (key) => t(key));

  return (
    <Screen title={name} showStatus={false} edges={['left', 'right']}>
      <Stack.Screen options={{ title: t('preset.title') }} />
      <PatternCard
        title={name}
        detail={t('preset.visualOnly')}
        shape={preset.shape}
        visualIntensity={preset.visualIntensity}
        speed={preset.speed}
        events={preset.steps.length > 0 ? stepsToEvents(preset.steps, preset.visualIntensity, Platform.OS, preset.speed) : undefined}
      />
      <Button
        onPress={() => {
          setPreview('previewing');
          const result = beginWavePreview({
            shape: preset.shape,
            visualIntensity: preset.visualIntensity,
            speed: preset.speed,
            steps: preset.steps,
            feedbackEnabled,
            appActive: AppState.currentState === 'active',
            capability,
          });
          if (result.ok && result.effect === 'standard') setNotice('editor.waveSent');
          else if (result.ok) setNotice('home.demoBlocked');
          else if (result.code === 'UNSUPPORTED') setNotice('home.feedbackUnsupported');
          else setNotice('home.feedbackFailed');
        }}>
        {t('home.preview')}
      </Button>
      <Button
        variant="secondary"
        onPress={() => {
          interruptWavePreview();
          setPreview('stopped');
          setNotice('home.previewStopped');
        }}>
        {t('home.stop')}
      </Button>
      {notice ? (
        <AppText accessibilityRole="alert" variant="body">
          {t(notice)}
        </AppText>
      ) : null}
      <Button onPress={() => toggleFavorite(preset.id)}>
        {preset.favorite ? t('preset.unfavorite') : t('preset.favorite')}
      </Button>
      <Button variant="secondary" onPress={() => router.push(`/editor/${preset.id}`)}>
        {t('preset.edit')}
      </Button>
    </Screen>
  );
}
