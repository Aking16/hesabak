import { Pressable, View } from 'react-native';

import { AppText } from './app-text';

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

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  disabled = false,
  testID,
  className,
}: SegmentedControlProps<T>) {
  return (
    <View
      testID={testID}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      className={[
        'flex-row gap-1 rounded-control bg-surface-sunken p-1',
        disabled ? 'opacity-50' : undefined,
        className,
      ]
        .filter(Boolean)
        .join(' ')}>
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
            className={[
              'min-h-11 flex-1 items-center justify-center rounded-chip px-3 py-2',
              selected ? 'bg-surface-raised border border-border' : 'bg-transparent',
            ].join(' ')}>
            <AppText role="label" tone={selected ? 'primary' : 'muted'}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
