import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { AppIcon, icon, type AppIconName } from './app-icon';
import { AppText } from './app-text';
import { SegmentedControl, type SegmentedOption } from './segmented-control';

const PREVIOUS_CHEVRON = icon('chevron.backward', 'chevron_left');
const NEXT_CHEVRON = icon('chevron.forward', 'chevron_right');

export type PeriodSwitcherProps<T extends string> = {
  /** Period segments (day / week / month …), rendered in the given order. */
  options: readonly SegmentedOption<T>[];
  value: T;
  onPeriodChange: (value: T) => void;
  /** Formatted period name shown between the navigation buttons. Wraps, never truncates. */
  periodLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  /** Defaults to `true`. When false the previous button is disabled and announced as such. */
  canGoPrevious?: boolean;
  /** Defaults to `true`. When false the next button is disabled and announced as such. */
  canGoNext?: boolean;
  /** Translated accessibility label for the previous-period button. */
  previousLabel: string;
  /** Translated accessibility label for the next-period button. */
  nextLabel: string;
  /** Optional action slot beside the segments (for example a filter IconButton). */
  trailing?: ReactNode;
  /** Accessibility label for the segment group. */
  accessibilityLabel?: string;
  testID?: string;
  className?: string;
};

type PeriodNavButtonProps = {
  iconName: AppIconName;
  accessibilityLabel: string;
  onPress: () => void;
  disabled: boolean;
  testID?: string;
};

/**
 * Ghost 44-pt chevron target. `IconButton` does not expose `mirrorInRtl` yet, so
 * the chevron is rendered through `AppIcon` directly to keep RTL mirroring local
 * to the symbol (never the button or the row).
 */
function PeriodNavButton({
  iconName,
  accessibilityLabel,
  onPress,
  disabled,
  testID,
}: PeriodNavButtonProps) {
  const reduceMotion = useReducedMotion();

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      hitSlop={4}
      className={[
        'min-h-11 min-w-11 items-center justify-center rounded-full bg-transparent android:min-h-12 android:min-w-12',
        disabled ? 'opacity-50' : undefined,
      ]
        .filter(Boolean)
        .join(' ')}
      style={({ pressed }) => {
        if (!pressed || disabled) return null;
        return reduceMotion ? { opacity: 0.85 } : { transform: [{ scale: 0.97 }] };
      }}>
      <AppIcon name={iconName} size={22} tone="default" mirrorInRtl />
    </Pressable>
  );
}

/**
 * Ledger period header: a segmented Day/Week/Month control with an optional
 * trailing action, plus previous/next navigation around the formatted period
 * label. All copy arrives through props; the component owns only layout and
 * state semantics.
 */
export function PeriodSwitcher<T extends string>({
  options,
  value,
  onPeriodChange,
  periodLabel,
  onPrevious,
  onNext,
  canGoPrevious = true,
  canGoNext = true,
  previousLabel,
  nextLabel,
  trailing,
  accessibilityLabel,
  testID,
  className,
}: PeriodSwitcherProps<T>) {
  return (
    <View
      testID={testID}
      className={['gap-3', className].filter(Boolean).join(' ')}>
      <View className="flex-row items-center gap-2">
        <View className="flex-1">
          <SegmentedControl
            options={options}
            value={value}
            onChange={onPeriodChange}
            accessibilityLabel={accessibilityLabel}
            testID={testID ? `${testID}-segments` : undefined}
          />
        </View>
        {trailing ? <View className="shrink-0">{trailing}</View> : null}
      </View>

      <View className="flex-row items-center gap-2">
        <PeriodNavButton
          testID={testID ? `${testID}-previous` : undefined}
          iconName={PREVIOUS_CHEVRON}
          accessibilityLabel={previousLabel}
          onPress={onPrevious}
          disabled={!canGoPrevious}
        />
        <View className="flex-1 items-center px-1">
          <AppText
            testID={testID ? `${testID}-label` : undefined}
            role="label"
            align="center"
            accessibilityLiveRegion="polite">
            {periodLabel}
          </AppText>
        </View>
        <PeriodNavButton
          testID={testID ? `${testID}-next` : undefined}
          iconName={NEXT_CHEVRON}
          accessibilityLabel={nextLabel}
          onPress={onNext}
          disabled={!canGoNext}
        />
      </View>
    </View>
  );
}
