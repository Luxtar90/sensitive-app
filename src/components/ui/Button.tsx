import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Icon, type IconName } from '@/components/ui/Icon';
import { colors, radius, spacing, touch } from '@/theme/tokens';

type ButtonProps = {
  children: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: IconName;
  pill?: boolean;
  accessibilityHint?: string;
};

export function Button({
  children,
  onPress,
  disabled = false,
  selected = false,
  variant = 'primary',
  icon,
  pill = false,
  accessibilityHint,
}: ButtonProps) {
  const iconColor = variant === 'secondary' ? colors.text : colors.onPrimary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pill && styles.pill,
        selected && styles.selected,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}>
      <View style={styles.row}>
        {icon ? <Icon name={icon} color={iconColor} size={18} /> : null}
        <AppText variant="label" style={variant === 'secondary' ? styles.secondaryLabel : styles.primaryLabel}>
          {children}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touch.min,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  pill: {
    borderRadius: radius.pill,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.muted,
  },
  selected: {
    borderWidth: 2,
    borderColor: colors.text,
  },
  danger: {
    backgroundColor: colors.accent,
  },
  primaryLabel: {
    color: colors.onPrimary,
    textAlign: 'center',
  },
  secondaryLabel: {
    color: colors.text,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.8,
  },
});
