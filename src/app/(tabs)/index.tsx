import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { IntensitySlider } from '@/components/haptic/IntensitySlider';
import { SpeedSlider } from '@/components/haptic/SpeedSlider';
import { StartPattern } from '@/components/haptic/StartPattern';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { WavePreview } from '@/components/ui/WavePreview';
import { interruptStandardFeedback } from '@/domain/feedback';
import { strengthHintKey } from '@/adapters/feedback/expoHaptics';
import { stepsToEvents, type BuildBlock } from '@/domain/userPattern';
import { beginWavePreview, followWavePreview, interruptWavePreview, loadCapability, releaseWaveOnBlur } from '@/features/feedback/play';
import { catalogTitle } from '@/features/patterns/presetTitle';
import { useUiMock, type Shape } from '@/stores/uiMock';
import { colors, radius, spacing, touch } from '@/theme/tokens';

const dialSize = 268;
const dialStroke = 12;

export default function HomeScreen() {
  const { t } = useTranslation();
  const preview = useUiMock((state) => state.preview);
  const setPreview = useUiMock((state) => state.setPreview);
  const feedbackEnabled = useUiMock((state) => state.feedbackEnabled);
  const notice = useUiMock((state) => state.notice);
  const setNotice = useUiMock((state) => state.setNotice);
  const presets = useUiMock((state) => state.presets);
  const updatePreset = useUiMock((state) => state.updatePreset);
  const createPreset = useUiMock((state) => state.createPreset);
  const built = presets.filter((preset) => preset.steps.length > 0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const sample = built.find((preset) => preset.id === selectedId) ?? built[0];
  const [draftIntensity, setDraftIntensity] = useState<number | null>(null);
  const [draftSpeed, setDraftSpeed] = useState<number | null>(null);
  const intensity = draftIntensity ?? sample?.visualIntensity ?? 0;
  const speed = draftSpeed ?? sample?.speed ?? 50;
  const capability = loadCapability();
  const playing = preview === 'previewing';

  const scrubTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const retune = (shape: Shape, visualIntensity: number, nextSpeed: number) => {
    if (!feedbackEnabled || !sample) return;
    if (scrubTimer.current) clearTimeout(scrubTimer.current);
    scrubTimer.current = setTimeout(() => {
      const already = useUiMock.getState().preview === 'previewing';
      setPreview('previewing');
      if (already) {
        followWavePreview({ shape, visualIntensity, speed: nextSpeed, steps: sample.steps ?? [] });
        return;
      }
      beginWavePreview({
        shape,
        visualIntensity,
        speed: nextSpeed,
        steps: sample.steps ?? [],
        feedbackEnabled,
        appActive: AppState.currentState === 'active',
        capability,
      });
    }, 80);
  };

  useFocusEffect(
    useCallback(() => {
      return () => {
        interruptStandardFeedback();
        if (releaseWaveOnBlur()) setPreview('idle');
      };
    }, [setPreview]),
  );

  const play = () => {
    if (!feedbackEnabled || !sample) return;
    setPreview('previewing');
    const result = beginWavePreview({
      shape: sample.shape,
      visualIntensity: intensity,
      speed,
      steps: sample.steps ?? [],
      feedbackEnabled,
      appActive: AppState.currentState === 'active',
      capability,
    });
    if (result.ok) {
      setNotice(null);
      return;
    }
    setNotice(
      result.code === 'UNSUPPORTED'
        ? 'home.feedbackUnsupported'
        : result.code === 'INTERRUPTED'
          ? 'home.feedbackInterrupted'
          : 'home.feedbackFailed',
    );
  };

  const stop = () => {
    interruptWavePreview();
    interruptStandardFeedback();
    setPreview('stopped');
    setNotice(null);
  };

  const choose = (id: string) => {
    const next = built.find((preset) => preset.id === id);
    if (!next) return;
    setSelectedId(id);
    setDraftIntensity(null);
    setDraftSpeed(null);
    if (useUiMock.getState().preview !== 'previewing' || !feedbackEnabled) return;
    followWavePreview({
      shape: next.shape,
      visualIntensity: next.visualIntensity,
      speed: next.speed,
      steps: next.steps,
    });
  };

  const create = (block: BuildBlock) => {
    const id = createPreset(t('library.newName'));
    if (id) router.push(`/editor/${id}?guide=1&block=${block}`);
  };

  const save = (patch: { shape?: Shape; visualIntensity?: number; speed?: number }) => {
    if (!sample) return;
    const nextShape = patch.shape ?? sample.shape;
    const nextIntensity = patch.visualIntensity ?? intensity;
    const nextSpeed = patch.speed ?? speed;
    updatePreset(sample.id, { name: sample.name, shape: nextShape, visualIntensity: nextIntensity, speed: nextSpeed });
    retune(nextShape, nextIntensity, nextSpeed);
  };

  return (
    <Screen quiet showStatus={false} style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.side} />
        <View style={styles.brand}>
          <Icon name="wave" color={colors.accent} size={28} />
          <AppText accessibilityRole="header" style={styles.word}>
            {t('brand.name')}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('tabs.settings')}
          onPress={() => router.push('/settings')}
          style={({ pressed }) => [styles.shield, pressed && styles.pressed]}>
          <Icon name="shield" color={playing ? colors.primary : colors.muted} size={20} />
        </Pressable>
      </View>

      {sample ? (
        <>
          <View style={styles.stage}>
            <IntensityDial value={intensity} label={t('home.intensityTitle')}>
              <WavePreview
                variant="line"
                shape={sample.shape}
                visualIntensity={intensity}
                speed={speed}
                events={sample.steps.length > 0 ? stepsToEvents(sample.steps, intensity, Platform.OS, speed) : undefined}
              />
              <AppText style={styles.percent}>{t('home.percent', { value: intensity })}</AppText>
              <AppText variant="muted" style={styles.dialLabel}>
                {t('home.intensityTitle')}
              </AppText>
            </IntensityDial>
            <View style={styles.cluster}>
              <RoundButton
                icon="clock"
                label={`${t('home.speedTitle')} ${speed}`}
                onPress={() => {
                  const next = nextSpeed(speed);
                  setDraftSpeed(null);
                  save({ speed: next });
                }}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('home.demo')}
                accessibilityHint={feedbackEnabled ? undefined : t('home.demoBlocked')}
                accessibilityState={{ disabled: !feedbackEnabled }}
                disabled={!feedbackEnabled}
                onPress={play}
                style={({ pressed }) => [styles.play, !feedbackEnabled && styles.disabled, pressed && styles.pressed]}>
                <Icon name="play" color={colors.text} size={30} />
              </Pressable>
              <RoundButton icon="stop" label={t('home.stop')} onPress={stop} />
            </View>
          </View>

          {!feedbackEnabled ? <AppText variant="muted">{t('home.demoBlocked')}</AppText> : null}

          <View accessibilityRole="radiogroup" accessibilityLabel={t('home.patternNow')} style={styles.builtList}>
            {built.map((preset) => {
              const selected = preset.id === sample.id;
              const title = catalogTitle(preset, (key) => t(key));
              return (
                <Pressable
                  key={preset.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${title}. ${t('home.patternNow')}`}
                  accessibilityState={{ selected }}
                  onPress={() => choose(preset.id)}
                  style={({ pressed }) => [styles.pattern, selected && styles.patternOn, pressed && styles.pressed]}>
                  <View style={styles.patternMark}>
                    <Icon name="wave" color={colors.accent} size={20} />
                  </View>
                  <View style={styles.patternCopy}>
                    <AppText variant="label">{title}</AppText>
                    <AppText variant="muted">
                      {selected ? t('home.patternNow') : t('home.builtSteps', { count: preset.steps.length })}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={styles.cardTitle}>
                <Icon name="wave" color={colors.primary} size={18} />
                <AppText variant="label">{t('home.intensityTitle')}</AppText>
              </View>
              <AppText variant="label" style={styles.cardValue}>
                {t('home.percent', { value: intensity })}
              </AppText>
            </View>
            <IntensitySlider
              tone="primary"
              label={`${t('home.intensityTitle')} ${intensity}. ${t(strengthHintKey())}`}
              value={intensity}
              onChange={(visualIntensity) => {
                setDraftIntensity(visualIntensity);
                retune(sample.shape, visualIntensity, speed);
              }}
              onCommit={(visualIntensity) => {
                setDraftIntensity(null);
                save({ visualIntensity });
              }}
            />
            <AppText variant="muted">{t(strengthHintKey())}</AppText>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={styles.cardTitle}>
                <Icon name="clock" color={colors.accent} size={18} />
                <AppText variant="label">{t('home.speedTitle')}</AppText>
              </View>
              <AppText variant="label" style={styles.speedValue}>
                {t('home.percent', { value: speed })}
              </AppText>
            </View>
            <SpeedSlider
              tone="accent"
              label={`${t('home.speedTitle')} ${speed}. ${t('editor.intervalHint')}`}
              value={speed}
              onChange={(next) => {
                setDraftSpeed(next);
                retune(sample.shape, intensity, next);
              }}
              onCommit={(next) => {
                setDraftSpeed(null);
                save({ speed: next });
              }}
            />
          </View>

          {notice ? (
            <AppText variant="muted" accessibilityRole="alert">
              {t(notice)}
            </AppText>
          ) : null}
        </>
      ) : (
        <StartPattern onStart={create} />
      )}
    </Screen>
  );
}

function nextSpeed(current: number): number {
  const steps = [25, 50, 75, 100];
  return steps.find((step) => step > current) ?? steps[0];
}

function IntensityDial({ value, label, children }: { value: number; label: string; children: ReactNode }) {
  const radius = (dialSize - dialStroke) / 2;
  const center = dialSize / 2;
  const circ = 2 * Math.PI * radius;
  const gap = circ * 0.2;
  const usable = circ - gap;
  const dash = (Math.min(100, Math.max(0, value)) / 100) * usable;
  const rotation = 90 + ((gap / circ) * 360) / 2;
  const end = ((rotation * Math.PI) / 180) + (dash / circ) * Math.PI * 2;
  const dotX = center + radius * Math.cos(end);
  const dotY = center + radius * Math.sin(end);

  return (
    <View accessibilityRole="image" accessibilityLabel={`${label} ${value}`} style={styles.dial}>
      <Svg width={dialSize} height={dialSize}>
        <Defs>
          <LinearGradient id="intensityArc" x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.primary} />
            <Stop offset="1" stopColor={colors.accent} />
          </LinearGradient>
        </Defs>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={colors.primaryRing}
          strokeWidth={dialStroke}
          fill="none"
          strokeDasharray={`${usable} ${gap}`}
          strokeLinecap="round"
          rotation={rotation}
          originX={center}
          originY={center}
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="url(#intensityArc)"
          strokeWidth={dialStroke}
          fill="none"
          strokeDasharray={`${Math.max(dash, 1)} ${circ}`}
          strokeLinecap="round"
          rotation={rotation}
          originX={center}
          originY={center}
        />
        <Circle cx={dotX} cy={dotY} r={7} fill={colors.text} />
      </Svg>
      <View pointerEvents="none" style={styles.dialCore}>
        {children}
      </View>
    </View>
  );
}

function RoundButton({ icon, label, onPress }: { icon: 'clock' | 'stop'; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
      <Icon name={icon} color={colors.text} size={22} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
  },
  side: {
    width: touch.min,
  },
  brand: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  word: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '700',
    textTransform: 'capitalize',
    paddingRight: 2,
  },
  shield: {
    width: touch.min,
    height: touch.min,
    borderRadius: touch.min / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  stage: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  dial: {
    width: dialSize,
    height: dialSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialCore: {
    position: 'absolute',
    width: 168,
    alignItems: 'center',
    gap: 2,
  },
  percent: {
    color: colors.text,
    fontSize: 42,
    fontWeight: '700',
    lineHeight: 46,
    textAlign: 'center',
  },
  dialLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  cluster: {
    marginTop: -28,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  round: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primaryRing,
  },
  play: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderWidth: 6,
    borderColor: colors.background,
    shadowColor: colors.primary,
    shadowOpacity: 0.55,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  disabled: {
    opacity: 0.4,
  },
  pattern: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  patternMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentGlow,
  },
  patternCopy: {
    flex: 1,
    gap: 2,
  },
  patternOn: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  builtList: {
    gap: spacing.sm,
  },
  create: {
    minHeight: touch.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createText: {
    color: colors.primary,
  },
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cardTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardValue: {
    color: colors.primary,
  },
  speedValue: {
    color: colors.accent,
  },
  pressed: {
    opacity: 0.75,
  },
});
