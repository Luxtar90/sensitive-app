import { Pressable, Platform, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PatternPreview } from '@/components/haptic/PatternPreview';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { VisualPreset } from '@/stores/uiMock';
import { stepsToEvents } from '@/domain/userPattern';
import { colors, radius, spacing, touch } from '@/theme/tokens';

type PresetCardProps = {
  preset: VisualPreset;
  displayName: string;
  onPress: () => void;
  onFavorite: () => void;
  onDelete?: () => void;
};

export function PresetCard({ preset, displayName, onPress, onFavorite, onDelete }: PresetCardProps) {
  const { t } = useTranslation();
  const summary = `${displayName}. ${t(`library.blurb.${preset.shape}`)}. ${t('library.level', { value: preset.visualIntensity })}`;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={summary}
        onPress={onPress}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
        <View style={styles.thumb}>
          <PatternPreview
            bare
            shape={preset.shape}
            visualIntensity={preset.visualIntensity}
            speed={preset.speed}
            height={36}
            events={preset.steps.length > 0 ? stepsToEvents(preset.steps, preset.visualIntensity, Platform.OS, preset.speed) : undefined}
          />
        </View>
        <View style={styles.copy}>
          <AppText variant="label">{displayName}</AppText>
          <AppText variant="muted" style={styles.blurb}>
            {t(`library.blurb.${preset.shape}`)}
          </AppText>
          <AppText variant="muted" style={styles.level}>
            {t('library.level', { value: preset.visualIntensity })}
          </AppText>
        </View>
      </Pressable>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={preset.favorite ? t('preset.unfavorite') : t('preset.favorite')}
          accessibilityState={{ selected: preset.favorite }}
          hitSlop={8}
          onPress={onFavorite}
          style={styles.heart}>
          <Icon name="heart" color={preset.favorite ? colors.accent : colors.muted} filled={preset.favorite} size={22} />
        </Pressable>
        {onDelete ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('library.delete', { name: displayName })}
            hitSlop={8}
            onPress={onDelete}
            style={styles.heart}>
            <Icon name="trash" color={colors.muted} size={20} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  thumb: {
    width: 72,
    height: 52,
    borderRadius: radius.sm,
    overflow: 'hidden',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xs,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  blurb: {
    fontSize: 14,
    lineHeight: 18,
  },
  level: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.primary,
  },
  actions: {
    alignItems: 'center',
  },
  heart: {
    width: touch.min,
    height: touch.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
