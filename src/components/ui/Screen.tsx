import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { colors, spacing } from '@/theme/tokens';

type ScreenProps = {
  children: ReactNode;
  title?: string;
  scroll?: boolean;
  edges?: Edge[];
  quiet?: boolean;
  showStatus?: boolean;
  style?: ViewStyle;
};

export function Screen({ children, title, scroll = true, edges = ['top', 'left', 'right'], quiet = false, showStatus = true, style }: ScreenProps) {
  const { t } = useTranslation();
  const body = (
    <View style={[styles.content, style]}>
      {showStatus ? (
        <AppText variant="muted" style={quiet ? styles.quiet : undefined}>
          {t('status.offline')}
        </AppText>
      ) : null}
      {title ? (
        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
      ) : null}
      {children}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.lg,
  },
  quiet: {
    fontSize: 13,
    lineHeight: 18,
  },
});
