import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

import { GradientFill } from './gradient-fill';

export type ProgressBarTone = 'primary' | 'income' | 'warning' | 'expense';

export type ProgressBarProps = {
  /** Progress from 0 to 1 (values outside are clamped). */
  progress: number;
  tone?: ProgressBarTone;
  accessibilityLabel: string;
  accessibilityValueText?: string;
  className?: string;
};

const BAR_DURATION_MS = 420;

export function ProgressBar({
  progress,
  tone = 'primary',
  accessibilityLabel,
  accessibilityValueText,
  className,
}: ProgressBarProps) {
  const colors = useTheme();
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, progress));
  const animated = useSharedValue(clamped);

  useEffect(() => {
    if (reduceMotion) {
      animated.value = clamped;
      return;
    }
    animated.value = withTiming(clamped, {
      duration: BAR_DURATION_MS,
      easing: Easing.out(Easing.cubic),
    });
  }, [animated, clamped, reduceMotion]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${animated.value * 100}%`,
  }));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clamped * 100),
        ...(accessibilityValueText ? { text: accessibilityValueText } : {}),
      }}
      className={[
        'h-2.5 w-full overflow-hidden rounded-pill border border-hairline bg-glass-sunken',
        className,
      ]
        .filter(Boolean)
        .join(' ')}>
      <Animated.View
        style={[
          { height: '100%', overflow: 'hidden', borderRadius: 999 },
          fillStyle,
        ]}>
        {tone === 'primary' ? (
          <GradientFill tone="primary" style={{ flex: 1 }} />
        ) : (
          <View style={{ flex: 1, backgroundColor: colors[tone] }} />
        )}
      </Animated.View>
    </View>
  );
}
