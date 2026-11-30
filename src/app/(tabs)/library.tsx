import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { PlayingStop } from '@/components/ui/PlayingStop';
import { PresetCard } from '@/components/ui/PresetCard';
import { Screen } from '@/components/ui/Screen';
import { StartPattern } from '@/components/haptic/StartPattern';
import { Shape } from '@/domain/preset';
import { BuildBlock } from '@/domain/userPattern';
import { interruptWavePreview } from '@/features/feedback/play';
import { catalogTitle } from '@/features/patterns/presetTitle';
import { useUiMock } from '@/stores/uiMock';
import { colors, radius, spacing, touch } from '@/theme/tokens';

const filters = ['all', 'soft', 'intense', 'rhythm'] as const;
type Filter = (typeof filters)[number];

const groups: Record<Exclude<Filter, 'all'>, Shape[]> = {
  soft: ['wave', 'flat'],
  intense: ['pulse', 'steady'],
  rhythm: ['rhythm'],
};

export default function LibraryScreen() {
  const { t } = useTranslation();
  const presets = useUiMock((state) => state.presets);
  const notice = useUiMock((state) => state.notice);
  const createPreset = useUiMock((state) => state.createPreset);
  const toggleFavorite = useUiMock((state) => state.toggleFavorite);
  const removePreset = useUiMock((state) => state.removePreset);
  const setPreview = useUiMock((state) => state.setPreview);
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return presets.filter((preset) => {
      if (filter !== 'all' && !groups[filter].includes(preset.shape)) return false;
      const name = catalogTitle(preset, (key) => t(key)).toLowerCase();
      return needle.length === 0 || name.includes(needle);
    });
  }, [filter, presets, query, t]);

  const create = (block?: BuildBlock) => {
    const id = createPreset(t('library.newName'));
    if (!id) return;
    router.push(block ? `/editor/${id}?guide=1&block=${block}` : `/editor/${id}?guide=1`);
  };

  return (
    <Screen showStatus={false} style={styles.screen}>
      <View style={styles.header}>
        <AppText accessibilityRole="header" style={styles.title}>
          {t('library.title')}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('library.searchLabel')}
          accessibilityState={{ expanded: searching }}
          onPress={() => setSearching((open) => !open)}
          style={({ pressed }) => [styles.searchButton, pressed && styles.pressed]}>
          <Icon name="search" color={colors.text} size={20} />
        </Pressable>
      </View>
      {presets.length > 0 ? <AppText variant="muted">{t('library.intro')}</AppText> : null}
      <PlayingStop />
      {searching && presets.length > 0 ? (
        <TextInput
          accessibilityLabel={t('library.searchLabel')}
          placeholder={t('library.searchPlaceholder')}
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          autoFocus
          style={styles.search}
        />
      ) : null}
      {presets.length > 0 ? (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={styles.filters}>
        {filters.map((item) => {
          const selected = filter === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setFilter(item)}
              style={[styles.chip, selected ? styles.chipOn : styles.chipOff]}>
              <AppText variant="label" style={selected ? styles.chipTextOn : styles.chipTextOff}>
                {t(`library.filters.${item}`)}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
      ) : null}
      {notice ? (
        <AppText accessibilityRole="alert" variant="muted">
          {t(notice)}
        </AppText>
      ) : null}
      {presets.length === 0 ? <StartPattern onStart={create} /> : null}
      {presets.length > 0 && visible.length === 0 ? <EmptyState title={t('library.emptyTitle')} body={t('library.emptyBody')} /> : null}
      {visible.map((preset) => (
        <PresetCard
          key={preset.id}
          preset={preset}
          displayName={catalogTitle(preset, (key) => t(key))}
          onPress={() => router.push(`/preset/${preset.id}`)}
          onFavorite={() => toggleFavorite(preset.id)}
          onDelete={() => setPendingDelete(preset.id)}
        />
      ))}
      {presets.length > 0 ? (
        <Pressable accessibilityRole="button" onPress={() => create()} style={({ pressed }) => [styles.create, pressed && styles.pressed]}>
          <AppText variant="label" style={styles.createText}>
            {t('library.create')}
          </AppText>
        </Pressable>
      ) : null}
      <ConfirmDialog
        visible={pendingDelete !== null}
        title={t('library.deleteTitle')}
        body={t('library.deleteBody')}
        confirmLabel={t('library.deleteConfirm')}
        cancelLabel={t('library.deleteCancel')}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          interruptWavePreview();
          setPreview('idle');
          removePreset(pendingDelete);
          setPendingDelete(null);
        }}
      />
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
  searchButton: {
    width: touch.min,
    height: touch.min,
    borderRadius: touch.min / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  search: {
    minHeight: touch.min,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    fontSize: 17,
  },
  filterRow: {
    flexGrow: 0,
    maxHeight: 48,
  },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
  },
  chipOn: {
    backgroundColor: colors.primary,
  },
  chipOff: {
    backgroundColor: colors.surface,
  },
  chipTextOn: {
    color: colors.text,
  },
  chipTextOff: {
    color: colors.muted,
  },
  create: {
    minHeight: touch.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createText: {
    color: colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
});
