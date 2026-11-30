import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Capability } from '@/domain/feedback';
import { colors, radius, spacing, touch } from '@/theme/tokens';

const marks: Record<Capability, IconName> = {
  supported: 'check',
  unsupported: 'slash',
  unknown: 'ring',
};

export function CapabilityBadge({ value }: { value: Capability }) {
  const { t } = useTranslation();
  const label = `${t('home.capabilityLegend')}. ${t(`capability.${value}`)}. ${t(`capability.detail.${value}`)}`;

  return (
    <View accessibilityRole="text" accessibilityLabel={label} style={styles.group}>
      <View accessibilityElementsHidden importantForAccessibility="no" style={styles.mark}>
        <Icon name={marks[value]} color={colors.primary} size={20} />
      </View>
      <View style={styles.copy}>
        <AppText variant="label">{t('home.capabilityLegend')}</AppText>
        <AppText variant="body">{t(`capability.${value}`)}</AppText>
        <AppText variant="muted">{t(`capability.detail.${value}`)}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    minHeight: touch.min,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  mark: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
});
