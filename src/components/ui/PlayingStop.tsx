import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { interruptWavePreview } from '@/features/feedback/play';
import { useUiMock } from '@/stores/uiMock';

export function PlayingStop() {
  const { t } = useTranslation();
  const preview = useUiMock((state) => state.preview);
  if (preview !== 'previewing') return null;
  return (
    <Button
      variant="secondary"
      onPress={() => {
        interruptWavePreview();
        useUiMock.getState().setNotice(null);
      }}>
      {t('home.stop')}
    </Button>
  );
}
