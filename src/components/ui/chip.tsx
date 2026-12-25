import { Pressable, View } from 'react-native';

import { AppIcon, type AppIconName, type AppIconTone } from './app-icon';
import { AppText } from './app-text';
import { GradientFillAbsolute } from './gradient-fill';

export type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  removeAccessibilityLabel?: string;
  icon?: AppIconName;
  disabled?: boolean;
  testID?: string;
  className?: string;
};

export function Chip({
  label,
  selected = false,
  onPress,
  onRemove,
  removeAccessibilityLabel,
  icon,
  disabled = false,
  testID,
  className,
}: ChipProps) {
  const tone: AppIconTone = selected ? 'onGradient' : 'muted';
  const content = (
    <>
      {icon ? <AppIcon name={icon} size={16} tone={tone} /> : null}
      <AppText role="label" tone={selected ? 'onGradient' : 'default'}>
        {label}
      </AppText>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={removeAccessibilityLabel ?? label}
          hitSlop={8}
          className="-me-1 min-h-11 min-w-11 items-center justify-center">
          <AppIcon name={{ ios: 'xmark', android: 'close', web: 'close' }} size={14} tone={tone} />
        </Pressable>
      ) : null}
    </>
  );

  const containerClass = [
    'relative min-h-11 flex-row items-center gap-1.5 overflow-hidden rounded-pill border px-3 py-1.5',
    selected ? 'border-transparent' : 'border-border-strong bg-glass-raised',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (!onPress) {
    return (
      <View testID={testID} className={containerClass}>
        {selected ? <GradientFillAbsolute tone="primary" /> : null}
        {content}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={label}
      className={[containerClass, disabled ? 'opacity-50' : undefined].filter(Boolean).join(' ')}>
      {selected ? <GradientFillAbsolute tone="primary" /> : null}
      {content}
    </Pressable>
  );
}
