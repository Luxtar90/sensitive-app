import { Stack, router, useFocusEffect, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform, StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { BlockChoices } from '@/components/haptic/BlockChoices';
import { strengthHintKey } from '@/adapters/feedback/expoHaptics';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { WavePreview } from '@/components/ui/WavePreview';
import { isPresetNameKey } from '@/domain/preset';
import { BuildBlock, nextSilence, offeredBlocks, stepsToEvents, UserStep } from '@/domain/userPattern';
import { beginWavePreview, followWavePreview, interruptWavePreview, loadCapability, releaseWaveOnBlur } from '@/features/feedback/play';
import { presetTitle } from '@/features/patterns/presetTitle';
import { Shape, useUiMock } from '@/stores/uiMock';
import { colors, radius, spacing, touch } from '@/theme/tokens';

const shapes: Shape[] = ['wave', 'pulse', 'rhythm', 'steady', 'flat'];

function deviceKey(): 'ios' | 'android' | 'web' | 'other' {
  if (Platform.OS === 'ios' || Platform.OS === 'android' || Platform.OS === 'web') return Platform.OS;
  return 'other';
}

function addBlock(steps: UserStep[], block: BuildBlock): UserStep[] {
  if (block === 'hold') return [{ block, silenceMs: 0 }];
  if (steps.some((step) => step.block === 'hold')) return [{ block, silenceMs: 600 }];
  if (steps.length >= 8) return steps;
  return [...steps, { block, silenceMs: 600 }];
}

export default function EditorScreen() {
  const { t } = useTranslation();
  const { id, guide, block } = useLocalSearchParams<{ id: string; guide?: string; block?: string | string[] }>();
  const guided = guide === '1';
  const preset = useUiMock((state) => state.presets.find((item) => item.id === id));
  const updatePreset = useUiMock((state) => state.updatePreset);
  const removePreset = useUiMock((state) => state.removePreset);
  const setNotice = useUiMock((state) => state.setNotice);
  const notice = useUiMock((state) => state.notice);
  const setPreview = useUiMock((state) => state.setPreview);
  const preview = useUiMock((state) => state.preview);
  const feedbackEnabled = useUiMock((state) => state.feedbackEnabled);
  const capability = useMemo(() => loadCapability(), []);
  const retune = (nextShape: Shape, nextIntensity: number, nextSpeed: number, nextSteps: UserStep[]) => {
    if (useUiMock.getState().preview !== 'previewing' || !feedbackEnabled) return;
    followWavePreview({ shape: nextShape, visualIntensity: nextIntensity, speed: nextSpeed, steps: nextSteps });
  };
  const initialName = preset ? presetTitle(preset, (key) => t(key)) : '';
  const [name, setName] = useState(initialName);
  const [shape, setShape] = useState<Shape>(preset?.shape ?? 'wave');
  const [intensity, setIntensity] = useState(preset?.visualIntensity ?? 40);
  const [speed, setSpeed] = useState(preset?.speed ?? 50);
  const [steps, setSteps] = useState<UserStep[]>(preset?.steps ?? []);
  const [phase, setPhase] = useState<'block' | 'gap' | 'more' | 'name'>('block');
  const [nameError, setNameError] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [discarded, setDiscarded] = useState(false);
  const repeatLeave = useRef<(() => void) | null>(null);
  const bootBlock = useRef(false);

  const dirty =
    preset !== undefined &&
    !discarded &&
    (guided ||
      name !== initialName ||
      shape !== preset.shape ||
      intensity !== preset.visualIntensity ||
      speed !== preset.speed ||
      JSON.stringify(steps) !== JSON.stringify(preset.steps ?? []));

  const disablePrevention = usePreventRemove(dirty, ({ repeat }) => {
    repeatLeave.current = repeat;
    setConfirmLeave(true);
  });

  useFocusEffect(
    useCallback(() => {
      return () => {
        if (releaseWaveOnBlur()) setPreview('idle');
      };
    }, [setPreview]),
  );

  useEffect(() => {
    if (!guided || bootBlock.current || !preset || preset.steps.length > 0) return;
    const choice = Array.isArray(block) ? block[0] : block;
    if (!choice || !offeredBlocks(Platform.OS).includes(choice as BuildBlock)) return;
    bootBlock.current = true;
    const next = addBlock([], choice as BuildBlock);
    setSteps(next);
    setPhase(choice === 'hold' ? 'more' : 'gap');
    if (!feedbackEnabled) return;
    setPreview('previewing');
    beginWavePreview({
      shape: preset.shape,
      visualIntensity: preset.visualIntensity,
      speed: preset.speed,
      steps: next,
      feedbackEnabled,
      appActive: AppState.currentState === 'active',
      capability,
    });
  }, [block, capability, feedbackEnabled, guided, preset, setPreview]);

  if (!preset || typeof id !== 'string') {
    return (
      <Screen title={t('editor.title')} showStatus={false} edges={['left', 'right']}>
        <Stack.Screen options={{ title: t('editor.title') }} />
        <ErrorState title={t('editor.missingTitle')} body={t('editor.missingBody')} />
      </Screen>
    );
  }

  const save = () => {
    const trimmed = name.trim();
    if (trimmed.length < 1 || trimmed.length > 60) {
      setNameError(true);
      return;
    }
    const storedName = isPresetNameKey(preset.name) && trimmed === t(preset.name) ? preset.name : trimmed;
    updatePreset(preset.id, { name: storedName, shape, visualIntensity: intensity, speed, steps });
    setNameError(false);
    setNotice('editor.saved');
    setDiscarded(true);
    disablePrevention();
    router.back();
  };

  const feel = (nextSteps: UserStep[]) => {
    if (!feedbackEnabled || nextSteps.length === 0) {
      interruptWavePreview();
      setPreview('idle');
      return;
    }
    setPreview('previewing');
    const result = beginWavePreview({
      shape,
      visualIntensity: intensity,
      speed,
      steps: nextSteps,
      feedbackEnabled,
      appActive: AppState.currentState === 'active',
      capability,
    });
    if (result.ok) setNotice(null);
    else if (result.code === 'INTERRUPTED') setNotice('home.feedbackInterrupted');
    else if (result.code === 'UNSUPPORTED') setNotice('home.feedbackUnsupported');
    else setNotice('home.feedbackFailed');
  };

  const abandon = () => {
    interruptWavePreview();
    setPreview('idle');
    if (guided && typeof id === 'string') removePreset(id);
    setDiscarded(true);
    disablePrevention();
    router.back();
  };

  if (guided) {
    const stepNumber = phase === 'block' ? 1 : phase === 'gap' ? 2 : phase === 'more' ? 3 : 4;
    const last = steps[steps.length - 1];
    return (
      <Screen showStatus={false} edges={['left', 'right']}>
        <Stack.Screen options={{ title: t('library.create') }} />
        <AppText variant="label">{t('editor.guideStep', { current: stepNumber, total: 4 })}</AppText>
        <AppText variant="muted">{t(`editor.device.${deviceKey()}`)}</AppText>
        {phase === 'block' ? (
          <>
            <AppText accessibilityRole="header" variant="label">
              {t('editor.guideBlockTitle')}
            </AppText>
            <AppText variant="muted">{t('editor.guideBlockBody')}</AppText>
            <BlockChoices
              onPick={(block) => {
                const next = addBlock(steps, block);
                if (next.length === steps.length && steps.length >= 8) {
                  setNotice('editor.guideLimit');
                  return;
                }
                setSteps(next);
                feel(next);
                setPhase(block === 'hold' ? 'more' : 'gap');
              }}
            />
          </>
        ) : null}
        {phase === 'gap' && last && last.block !== 'hold' ? (
          <>
            <AppText accessibilityRole="header" variant="label">
              {t('editor.guideGapTitle')}
            </AppText>
            <AppText variant="muted">{t('editor.guideGapBody')}</AppText>
            <View style={styles.group}>
              {[250, 600, 1200].map((gap) => (
                <Button
                  key={gap}
                  variant={last.silenceMs === gap ? 'primary' : 'secondary'}
                  selected={last.silenceMs === gap}
                  onPress={() => {
                    const next = steps.map((item, index) =>
                      index === steps.length - 1 ? { ...item, silenceMs: gap } : item,
                    );
                    setSteps(next);
                    feel(next);
                  }}>
                  {t('editor.gap', { value: gap })}
                </Button>
              ))}
            </View>
            <Button onPress={() => setPhase('more')}>{t('editor.guideNext')}</Button>
          </>
        ) : null}
        {phase === 'more' || phase === 'name' ? (
          <>
            <AppText accessibilityRole="header" variant="label">
              {t(phase === 'name' ? 'editor.guideNameTitle' : 'editor.guideMoreTitle')}
            </AppText>
            {phase === 'more' ? <AppText variant="muted">{t('editor.guideMoreBody')}</AppText> : null}
            <WavePreview
              shape={shape}
              visualIntensity={intensity}
              speed={speed}
              events={steps.length > 0 ? stepsToEvents(steps, intensity, Platform.OS, speed) : undefined}
            />
          </>
        ) : null}
        {steps.map((step, index) => (
          <View key={`${step.block}-${index}`} style={styles.stepper}>
            <AppText variant="body">{`${index + 1}. ${t(`editor.blocks.${deviceKey()}.${step.block}`)}`}</AppText>
            {step.block === 'hold' ? null : <AppText variant="muted">{t('editor.gap', { value: step.silenceMs })}</AppText>}
          </View>
        ))}
        {phase === 'more' ? (
          <>
            <Button
              onPress={() => {
                if (steps.length >= 8) {
                  setNotice('editor.guideLimit');
                  return;
                }
                setPhase('block');
              }}>
              {t('editor.guideAdd')}
            </Button>
            <Button variant="secondary" onPress={() => setPhase('name')}>
              {t('editor.guideName')}
            </Button>
          </>
        ) : null}
        {phase === 'name' ? (
          <>
            <TextInput
              accessibilityLabel={t('editor.nameLabel')}
              value={name}
              maxLength={60}
              onChangeText={setName}
              style={styles.input}
            />
            {nameError ? (
              <AppText accessibilityRole="alert" variant="body">
                {t('editor.nameError')}
              </AppText>
            ) : null}
            <Button onPress={save}>{t('editor.save')}</Button>
          </>
        ) : null}
        {preview === 'previewing' ? (
          <Button
            variant="secondary"
            onPress={() => {
              interruptWavePreview();
              setPreview('stopped');
            }}>
            {t('home.stop')}
          </Button>
        ) : null}
        {notice ? (
          <AppText accessibilityRole="alert" variant="body">
            {t(notice)}
          </AppText>
        ) : null}
        <Button variant="secondary" onPress={abandon}>
          {t('editor.cancel')}
        </Button>
        <ConfirmDialog
          visible={confirmLeave}
          title={t('editor.discardTitle')}
          body={t('editor.discardBody')}
          confirmLabel={t('editor.discardConfirm')}
          cancelLabel={t('editor.discardStay')}
          onCancel={() => setConfirmLeave(false)}
          onConfirm={() => {
            if (typeof id === 'string') removePreset(id);
            setDiscarded(true);
            setConfirmLeave(false);
            repeatLeave.current?.();
          }}
        />
      </Screen>
    );
  }

  return (
    <Screen showStatus={false} edges={['left', 'right']}>
      <Stack.Screen options={{ title: t('editor.title') }} />
      <AppText variant="muted">{t('editor.feelHint')}</AppText>
      <AppText variant="label">{t('editor.buildTitle')}</AppText>
      <AppText variant="muted">{t(`editor.device.${deviceKey()}`)}</AppText>
      <AppText variant="muted">{t('editor.buildHint')}</AppText>
      <BlockChoices
        onPick={(block) => {
          const next = addBlock(steps, block);
          setSteps(next);
          retune(shape, intensity, speed, next);
        }}
      />
      {steps.map((step, index) => (
        <View key={`${step.block}-${index}`} style={styles.stepper}>
          <AppText variant="body">{t(`editor.blocks.${deviceKey()}.${step.block}`)}</AppText>
          {step.block === 'hold' ? null : (
            <Button
              variant="secondary"
              onPress={() => {
                const next = steps.map((item, itemIndex) =>
                  itemIndex === index ? { ...item, silenceMs: nextSilence(item.silenceMs) } : item,
                );
                setSteps(next);
                retune(shape, intensity, speed, next);
              }}>
              {t('editor.gap', { value: step.silenceMs })}
            </Button>
          )}
          <Button
            variant="secondary"
            onPress={() => {
              const next = steps.filter((_, itemIndex) => itemIndex !== index);
              setSteps(next);
              retune(shape, intensity, speed, next);
            }}>
            {t('editor.remove')}
          </Button>
        </View>
      ))}
      {steps.length > 0 ? (
        <Button
          variant="secondary"
          onPress={() => {
            setSteps([]);
            retune(shape, intensity, speed, []);
          }}>
          {t('editor.clearBuild')}
        </Button>
      ) : null}
      <AppText variant="label">{t('editor.nameLabel')}</AppText>
      <TextInput
        accessibilityLabel={t('editor.nameLabel')}
        value={name}
        maxLength={60}
        onChangeText={setName}
        style={styles.input}
      />
      {nameError ? (
        <AppText accessibilityRole="alert" variant="body">
          {t('editor.nameError')}
        </AppText>
      ) : null}
      <AppText variant="label">{t('editor.shapeLabel')}</AppText>
      <View accessibilityRole="radiogroup" accessibilityLabel={t('editor.shapeLabel')} style={styles.group}>
        {shapes.map((option) => (
          <Button
            key={option}
            variant={shape === option ? 'primary' : 'secondary'}
            selected={shape === option}
            onPress={() => {
              setShape(option);
              retune(option, intensity, speed, steps);
            }}>
            {t(`shapes.${option}`)}
          </Button>
        ))}
      </View>
      <AppText variant="label">{t('editor.intensityLabel')}</AppText>
      <AppText variant="muted">{t(strengthHintKey())}</AppText>
      <AppText variant="body">{t('presets.intensity', { value: intensity })}</AppText>
      <View style={styles.stepper}>
        <IconButton
          label={t('editor.decrease')}
          onPress={() => {
            const next = Math.max(0, intensity - 10);
            setIntensity(next);
            retune(shape, next, speed, steps);
          }}
        />
        <IconButton
          label={t('editor.increase')}
          onPress={() => {
            const next = Math.min(100, intensity + 10);
            setIntensity(next);
            retune(shape, next, speed, steps);
          }}
        />
      </View>
      <AppText variant="label">{t('editor.speedLabel')}</AppText>
      <AppText variant="muted">{t('editor.intervalHint')}</AppText>
      <AppText variant="body">{t('presets.speed', { value: speed })}</AppText>
      <View style={styles.stepper}>
        <IconButton
          label={t('editor.decrease')}
          onPress={() => {
            const next = Math.max(0, speed - 10);
            setSpeed(next);
            retune(shape, intensity, next, steps);
          }}
        />
        <IconButton
          label={t('editor.increase')}
          onPress={() => {
            const next = Math.min(100, speed + 10);
            setSpeed(next);
            retune(shape, intensity, next, steps);
          }}
        />
      </View>
      <WavePreview
        shape={shape}
        visualIntensity={intensity}
        speed={speed}
        events={steps.length > 0 ? stepsToEvents(steps, intensity, Platform.OS, speed) : undefined}
      />
      <Button
        onPress={() => {
          setPreview('previewing');
          const result = beginWavePreview({
            shape,
            visualIntensity: intensity,
            speed,
            steps,
            feedbackEnabled,
            appActive: AppState.currentState === 'active',
            capability,
          });
          if (result.ok && result.effect === 'standard') setNotice('editor.waveSent');
          else if (result.ok) setNotice('home.demoBlocked');
          else if (result.code === 'INTERRUPTED') setNotice('home.feedbackInterrupted');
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
      <Button onPress={save}>{t('editor.save')}</Button>
      <Button variant="secondary" onPress={() => router.back()}>
        {t('editor.cancel')}
      </Button>
      <ConfirmDialog
        visible={confirmLeave}
        title={t('editor.discardTitle')}
        body={t('editor.discardBody')}
        confirmLabel={t('editor.discardConfirm')}
        cancelLabel={t('editor.discardStay')}
        onCancel={() => setConfirmLeave(false)}
        onConfirm={() => {
          setDiscarded(true);
          setConfirmLeave(false);
          repeatLeave.current?.();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: touch.min,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    fontSize: 17,
  },
  group: {
    gap: spacing.sm,
  },
  stepper: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
});
