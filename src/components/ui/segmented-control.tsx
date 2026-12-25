import { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useOptionalI18n } from '@/lib/i18n';

import { AppText } from './app-text';
import { GradientFill } from './gradient-fill';

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  testID?: string;
};

export type SegmentedControlProps<T extends string> = {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  disabled?: boolean;
  testID?: string;
  className?: string;
};

const THUMB_DURATION_MS = 200;

/**
 * Hairline segmented rail with a primary-gradient thumb that slides between
 * equal-width segments. The thumb offset is mirrored for RTL, and Reduce
 * Motion snaps it into place instead of animating.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  disabled = false,
  testID,
  className,
}: SegmentedControlProps<T>) {
  const isRtl = useOptionalI18n()?.isRtl ?? false;
  const reduceMotion = useReducedMotion();
  const [containerWidth, setContainerWidth] = useState(0);
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const segmentWidth =
    containerWidth > 0 && options.length > 0
      ? containerWidth / options.length
      : 0;
  const thumbOffset = useSharedValue(0);

  useEffect(() => {
    if (segmentWidth <= 0) return;
    const physicalIndex = isRtl ? options.length - 1 - activeIndex : activeIndex;
    const target = physicalIndex * segmentWidth;
    thumbOffset.value = reduceMotion
      ? target
      : withTiming(target, {
          duration: THUMB_DURATION_MS,
          easing: Easing.out(Easing.cubic),
        });
  }, [activeIndex, isRtl, options.length, reduceMotion, segmentWidth, thumbOffset]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbOffset.value }],
  }));

  const handleLayout = (event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width);
  };

  return (
    <View
      testID={testID}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      onLayout={handleLayout}
      className={[
        'relative min-h-11 flex-row items-stretch overflow-hidden rounded-pill border border-hairline bg-glass-sunken',
        disabled ? 'opacity-50' : undefined,
        className,
      ]
        .filter(Boolean)
        .join(' ')}>
      {segmentWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          testID={testID ? `${testID}-thumb` : undefined}
          style={[
            styles.thumb,
            {
              left: 0,
              width: segmentWidth,
              borderRadius: 999,
            },
            thumbStyle,
          ]}>
          <GradientFill tone="primary" style={StyleSheet.absoluteFill} />
        </Animated.View>
      ) : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            testID={option.testID}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled }}
            accessibilityLabel={option.label}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            className="relative z-10 min-h-11 flex-1 items-center justify-center rounded-pill px-3 py-2">
            <AppText
              role="label"
              tone={selected ? 'onGradient' : 'muted'}
              className="font-vazir-semibold">
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    overflow: 'hidden',
  },
});
