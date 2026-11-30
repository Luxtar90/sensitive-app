import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { WaveformVisualizer, WaveformVisualizerProps } from '@/components/haptic/WaveformVisualizer';
import { spacing } from '@/theme/tokens';

type PatternPreviewProps = WaveformVisualizerProps & {
  bare?: boolean;
};

export function PatternPreview({ bare = false, ...visual }: PatternPreviewProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.wrap}>
      <WaveformVisualizer {...visual} />
      {bare ? null : <AppText variant="muted">{t('device.notSynced')}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    gap: spacing.sm,
  },
});
