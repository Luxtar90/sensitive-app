import { StyleSheet } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName = 'home' | 'library' | 'heart' | 'settings' | 'play' | 'stop' | 'ring' | 'check' | 'slash' | 'wave' | 'shield' | 'clock' | 'chevron' | 'search' | 'moon' | 'globe' | 'vibrate' | 'fingerprint' | 'trash';

type IconProps = {
  name: IconName;
  color: string;
  size?: number;
  filled?: boolean;
};

export function Icon({ name, color, size = 22, filled = false }: IconProps) {
  return (
    <Svg
      accessibilityElementsHidden
      importantForAccessibility="no"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={styles.icon}>
      {paths(name, color, filled)}
    </Svg>
  );
}

function paths(name: IconName, color: string, filled: boolean) {
  const stroke = { stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (name === 'home') {
    return <Path d="M4 11.5 12 4.5l8 7V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-8.5Z" {...stroke} />;
  }
  if (name === 'library') {
    return (
      <>
        <Rect x="4" y="4" width="7" height="7" rx="1.5" {...stroke} />
        <Rect x="13" y="4" width="7" height="7" rx="1.5" {...stroke} />
        <Rect x="4" y="13" width="7" height="7" rx="1.5" {...stroke} />
        <Rect x="13" y="13" width="7" height="7" rx="1.5" {...stroke} />
      </>
    );
  }
  if (name === 'trash') {
    return (
      <>
        <Path d="M5 8h14" {...stroke} />
        <Path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8" {...stroke} />
        <Path d="M7.2 8.5 8 18.2a1 1 0 0 0 1 .8h6a1 1 0 0 0 1-.8l.8-9.7" {...stroke} />
      </>
    );
  }
  if (name === 'heart') {
    return (
      <Path
        d="M12 19s-6.2-3.8-6.2-8A3.4 3.4 0 0 1 12 8.6 3.4 3.4 0 0 1 18.2 11c0 4.2-6.2 8-6.2 8Z"
        {...stroke}
        fill={filled ? color : 'none'}
      />
    );
  }
  if (name === 'settings') {
    return (
      <>
        <Circle cx="12" cy="12" r="3" {...stroke} />
        <Path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" {...stroke} />
      </>
    );
  }
  if (name === 'play') {
    return <Path d="M8 6.5v11l9-5.5-9-5.5Z" fill={color} />;
  }
  if (name === 'stop') {
    return <Rect x="7" y="7" width="10" height="10" rx="2" fill={color} />;
  }
  if (name === 'check') {
    return <Path d="M6 12.5 10 16.5 18 8" {...stroke} />;
  }
  if (name === 'slash') {
    return (
      <>
        <Circle cx="12" cy="12" r="7.5" {...stroke} />
        <Path d="M7.5 16.5 16.5 7.5" {...stroke} />
      </>
    );
  }
  if (name === 'wave') {
    return <Path d="M2.5 13c1.6-4.2 2.8-4.2 4.4 0s2.8 4.2 4.4 0 2.8-4.2 4.4 0 2.8 4.2 4.4 0" {...stroke} />;
  }
  if (name === 'shield') {
    return <Path d="M12 3.5 19 6.4v5.3c0 4.1-2.7 7-7 8.8-4.3-1.8-7-4.7-7-8.8V6.4L12 3.5Z" {...stroke} />;
  }
  if (name === 'clock') {
    return (
      <>
        <Circle cx="12" cy="12" r="7.5" {...stroke} />
        <Path d="M12 8.2V12l2.6 1.8" {...stroke} />
      </>
    );
  }
  if (name === 'chevron') {
    return <Path d="M9 6.5 15 12 9 17.5" {...stroke} />;
  }
  if (name === 'search') {
    return (
      <>
        <Circle cx="11" cy="11" r="6" {...stroke} />
        <Path d="M15.6 15.6 20 20" {...stroke} />
      </>
    );
  }
  if (name === 'moon') {
    return <Path d="M16 4.2A6.8 6.8 0 1 0 19.8 14 5.4 5.4 0 0 1 16 4.2Z" {...stroke} />;
  }
  if (name === 'globe') {
    return (
      <>
        <Circle cx="12" cy="12" r="7.5" {...stroke} />
        <Path d="M4.5 12h15M12 4.5c1.8 2 2.6 5 2.6 7.5S13.8 17.5 12 19.5C10.2 17.5 9.4 14.5 9.4 12S10.2 6.5 12 4.5Z" {...stroke} />
      </>
    );
  }
  if (name === 'vibrate') {
    return (
      <>
        <Rect x="8" y="5.5" width="8" height="13" rx="2" {...stroke} />
        <Path d="M5 9.5v5M19 9.5v5" {...stroke} />
      </>
    );
  }
  if (name === 'fingerprint') {
    return (
      <>
        <Path d="M12 11.2v2.8c0 1.8-.8 3.2-2.2 4.2" {...stroke} />
        <Path d="M8.8 10.6a3.2 3.2 0 0 1 6.4.6c0 1.1-.2 2.1-.6 3" {...stroke} />
        <Path d="M6.8 14c.3-2.4.1-4.4-.2-6" {...stroke} />
        <Path d="M17.2 13.2c-.2 1.8-.1 3.2.4 4.6" {...stroke} />
      </>
    );
  }
  return <Circle cx="12" cy="12" r="7.5" {...stroke} />;
}

const styles = StyleSheet.create({
  icon: {
    flexShrink: 0,
  },
});
