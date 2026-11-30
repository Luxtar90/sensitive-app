import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { PlayingStop } from '@/components/ui/PlayingStop';
import { PresetCard } from '@/components/ui/PresetCard';
import { Screen } from '@/components/ui/Screen';
import { catalogTitle } from '@/features/patterns/presetTitle';
import { useUiMock } from '@/stores/uiMock';
import { colors, spacing, touch } from '@/theme/tokens';

export default function FavoritesScreen() {
  const { t } = useTranslation();
  const presets = useUiMock((state) => state.presets);
  const toggleFavorite = useUiMock((state) => state.toggleFavorite);
  const favorites = presets.filter((preset) => preset.favorite);

  return (
    <Screen showStatus={false} style={styles.screen}>
      <View style={styles.header}>
        <AppText accessibilityRole="header" style={styles.title}>
          {t('favorites.title')}
        </AppText>
        <View style={styles.mark}>
          <Icon name="heart" color={colors.accent} filled size={20} />
        </View>
      </View>
      <AppText variant="muted">{t('favorites.intro')}</AppText>
      <PlayingStop />
      {favorites.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyMark}>
            <Icon name="heart" color={colors.muted} size={28} />
          </View>
          <AppText variant="label">{t('favorites.emptyTitle')}</AppText>
          <AppText variant="muted" style={styles.emptyBody}>
            {t('favorites.emptyBody')}
          </AppText>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/library')}
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
            <AppText variant="label" style={styles.linkText}>
              {t('tabs.library')}
            </AppText>
          </Pressable>
        </View>
      ) : (
        favorites.map((preset) => (
          <PresetCard
            key={preset.id}
            preset={preset}
            displayName={catalogTitle(preset, (key) => t(key))}
            onPress={() => router.push(`/preset/${preset.id}`)}
            onFavorite={() => toggleFavorite(preset.id)}
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: {
    minHeight: touch.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 40,
  },
  mark: {
    width: touch.min,
    height: touch.min,
    borderRadius: touch.min / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
  },
  emptyMark: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
  },
  emptyBody: {
    textAlign: 'center',
  },
  link: {
    minHeight: touch.min,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  linkText: {
    color: colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
});
