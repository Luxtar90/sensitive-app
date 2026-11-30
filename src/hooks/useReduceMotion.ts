import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { useUiMock } from '@/stores/uiMock';

export function useReduceMotion() {
  const preference = useUiMock((state) => state.reduceMotion);
  const [systemReduce, setSystemReduce] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setSystemReduce(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystemReduce);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return preference || systemReduce;
}
