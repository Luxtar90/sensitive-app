import { ReactNode } from 'react';
import { StyleSheet, Text, TextProps } from 'react-native';

import { colors } from '@/theme/tokens';

type Variant = 'display' | 'title' | 'body' | 'muted' | 'label';

type AppTextProps = TextProps & {
  children: ReactNode;
  variant?: Variant;
};

export function AppText({ children, variant = 'body', style, ...props }: AppTextProps) {
  return (
    <Text {...props} style={[styles.base, styles[variant], style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.text,
  },
  display: {
    fontSize: 36,
    fontWeight: '700',
    lineHeight: 44,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
  },
  body: {
    fontSize: 17,
    lineHeight: 24,
  },
  muted: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
});
