import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, StyleSheet, View } from 'react-native';

import { interruptStandardFeedback } from '@/domain/feedback';
import { interruptWavePreview } from '@/features/feedback/play';
import { hydrate } from '@/adapters/storage/session';
import { LoadingState } from '@/components/ui/EmptyState';
import { LockGate } from '@/features/privacy/LockGate';
import '@/i18n';
import { useUiMock } from '@/stores/uiMock';
import { colors } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync();

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    primary: colors.primary,
    border: colors.surface,
    notification: colors.accent,
  },
};

export default function RootLayout() {
  const ready = useUiMock((state) => state.ready);
  const onboarded = useUiMock((state) => state.onboarded);
  const lockEnabled = useUiMock((state) => state.lockEnabled);
  const unlocked = useUiMock((state) => state.unlocked);
  const { t } = useTranslation();

  useEffect(() => {
    void hydrate().finally(() => {
      SplashScreen.hideAsync().catch(() => undefined);
    });
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'background') return;
      interruptWavePreview();
      interruptStandardFeedback();
      const state = useUiMock.getState();
      state.setPreview('idle');
      if (state.lockEnabled) state.setUnlocked(false);
    });
    return () => subscription.remove();
  }, []);

  if (!ready) {
    return (
      <View style={styles.boot}>
        <StatusBar style="light" />
        <LoadingState label={t('states.loading')} />
      </View>
    );
  }

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style="light" />
      <View style={styles.root}>
        <Stack
          screenOptions={{
            headerShadowVisible: false,
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { color: colors.text },
            contentStyle: { backgroundColor: colors.background },
          }}>
          <Stack.Protected guard={!onboarded} redirectTo="/(tabs)">
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          </Stack.Protected>
          <Stack.Protected guard={onboarded} redirectTo="/onboarding">
            <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t('tabs.home') }} />
            <Stack.Screen name="preset/[id]" />
            <Stack.Screen name="editor/[id]" />
          </Stack.Protected>
        </Stack>
        {onboarded && lockEnabled && !unlocked ? <LockGate /> : null}
      </View>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
