import { NormalizedSlider } from '@/components/haptic/NormalizedSlider';

type SliderProps = {
  label: string;
  value: number;
  disabled?: boolean;
  tone?: 'primary' | 'accent';
  onChange: (value: number) => void;
  onCommit: (value: number) => void;
};

export function SpeedSlider(props: SliderProps) {
  return <NormalizedSlider {...props} />;
}
