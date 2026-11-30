import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { BuildBlock, offeredBlocks } from '@/domain/userPattern';
import { colors, radius, spacing } from '@/theme/tokens';

type BlockChoicesProps = {
  onPick: (block: BuildBlock) => void;
  layout?: 'row' | 'stack';
};

function deviceKey(): 'ios' | 'android' | 'web' | 'other' {
  if (Platform.OS === 'ios' || Platform.OS === 'android' || Platform.OS === 'web') return Platform.OS;
  return 'other';
}

const CARD = 148;

const fill: Record<BuildBlock, `${number}%`> = {
  soft: '28%',
  strong: '52%',
  buzz: '78%',
  hold: '100%',
};

export function BlockChoices({ onPick, layout = 'row' }: BlockChoicesProps) {
  const { t } = useTranslation();
  const os = deviceKey();
  const stacked = layout === 'stack';

  const cards = offeredBlocks(Platform.OS).map((block) => {
    const name = t(`editor.blocks.${os}.${block}`);
    const hint = t(`home.startHint.${os}.${block}`);
    const tone = block === 'buzz' || block === 'hold' ? colors.primary : colors.accent;
    return (
      <Pressable
        key={block}
        accessibilityRole="button"
        accessibilityLabel={`${name}. ${hint}`}
        onPress={() => onPick(block)}
        style={({ pressed }) => [stacked ? styles.stackCard : styles.card, pressed && styles.pressed]}>
        <View
          style={[
            styles.stage,
            stacked && styles.stackStage,
            { backgroundColor: block === 'buzz' || block === 'hold' ? colors.primaryGlow : colors.accentGlow },
          ]}>
          <View style={styles.track}>
            <View style={[styles.bar, { width: fill[block], backgroundColor: tone }]} />
          </View>
        </View>
        <View style={stacked ? styles.copy : undefined}>
          <AppText variant="label" numberOfLines={2} style={stacked ? styles.stackName : styles.name}>
            {name}
          </AppText>
          <AppText variant="muted" numberOfLines={3} style={stacked ? styles.stackHint : styles.hint}>
            {hint}
          </AppText>
        </View>
      </Pressable>
    );
  });

  if (stacked) return <View style={styles.stack}>{cards}</View>;

  return (
    <ScrollView
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToInterval={CARD + spacing.md}
      snapToAlignment="start"
      disableIntervalMomentum
      style={styles.scroller}
      contentContainerStyle={styles.row}>
      {cards}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroller: {
    flexGrow: 0,
    height: 188,
  },
  row: {
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  card: {
    width: CARD,
    height: 180,
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primaryRing,
  },
  stage: {
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  track: {
    width: '100%',
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  bar: {
    height: 8,
    borderRadius: radius.pill,
  },
  name: {
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 20,
  },
  hint: {
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.82,
  },
  stack: {
    gap: spacing.sm,
  },
  stackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primaryRing,
  },
  stackStage: {
    width: 88,
    flexShrink: 0,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  stackName: {
    textAlign: 'left',
    fontSize: 16,
    lineHeight: 20,
  },
  stackHint: {
    textAlign: 'left',
    fontSize: 13,
    lineHeight: 18,
  },
});
