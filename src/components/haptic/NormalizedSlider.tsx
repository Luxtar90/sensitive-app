import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing, touch } from '@/theme/tokens';

type NormalizedSliderProps = {
  label: string;
  value: number;
  disabled?: boolean;
  tone?: 'primary' | 'accent';
  onChange: (value: number) => void;
  onCommit: (value: number) => void;
};

export function NormalizedSlider({ label, value, disabled = false, tone, onChange, onCommit }: NormalizedSliderProps) {
  const box = useRef<ComponentRef<typeof View>>(null);
  const width = useRef(1);
  const originX = useRef(0);
  const latest = useRef(value);
  const changeRef = useRef(onChange);
  const commitRef = useRef(onCommit);
  const disabledRef = useRef(disabled);
  const [trackWidth, setTrackWidth] = useState(1);

  useEffect(() => {
    changeRef.current = onChange;
    commitRef.current = onCommit;
    disabledRef.current = disabled;
    latest.current = value;
  });

  const levelAt = (x: number) => {
    const next = Math.round((x / width.current) * 100);
    return Math.min(100, Math.max(0, next));
  };

  const publish = (pageX: number) => {
    if (disabledRef.current) return;
    const next = levelAt(pageX - originX.current);
    latest.current = next;
    changeRef.current(next);
  };

  const readBox = (pageX: number) => {
    const node = box.current;
    if (!node) {
      publish(pageX);
      return;
    }
    node.measureInWindow((x, _y, measured) => {
      originX.current = x;
      if (measured > 0) width.current = measured;
      publish(pageX);
    });
  };

  const thumb = 28;
  const left = (Math.max(trackWidth - thumb, 0) * value) / 100;

  return (
    <View
      ref={box}
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      accessibilityValue={{ min: 0, max: 100, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => {
        if (disabledRef.current) return;
        const next = event.nativeEvent.actionName === 'increment' ? Math.min(100, value + 5) : Math.max(0, value - 5);
        changeRef.current(next);
        commitRef.current(next);
      }}
      onLayout={(event) => {
        const next = Math.max(event.nativeEvent.layout.width, 1);
        width.current = next;
        setTrackWidth(next);
      }}
      onStartShouldSetResponder={() => !disabledRef.current}
      onMoveShouldSetResponder={() => !disabledRef.current}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event) => readBox(event.nativeEvent.pageX)}
      onResponderMove={(event) => publish(event.nativeEvent.pageX)}
      onResponderRelease={() => {
        if (!disabledRef.current) commitRef.current(latest.current);
      }}
      onResponderTerminate={() => {
        if (!disabledRef.current) commitRef.current(latest.current);
      }}
      style={[styles.slider, disabled && styles.disabled]}>
      <View pointerEvents="none" style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${value}%`, backgroundColor: tone === 'accent' ? colors.accent : colors.primary },
          ]}
        />
      </View>
      <View
        pointerEvents="none"
        style={[
          styles.thumb,
          { left },
          tone
            ? { backgroundColor: colors.text, borderColor: tone === 'accent' ? colors.accent : colors.primary }
            : null,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  slider: {
    minHeight: touch.min,
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  disabled: {
    opacity: 0.45,
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  thumb: {
    position: 'absolute',
    top: (touch.min - 28) / 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.text,
  },
});
