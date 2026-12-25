import { Pressable, View } from 'react-native';

import { AppIcon, type AppIconName, type AppIconTone } from './app-icon';
import { AppText } from './app-text';

export type ChipProps = {
  label: string;
  /** Optional muted companion value shown after the label (e.g. a balance). */
  detail?: string;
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
  detail,
  selected = false,
  onPress,
  onRemove,
  removeAccessibilityLabel,
  icon,
  disabled = false,
  testID,
  className,
}: ChipProps) {
  const tone: AppIconTone = selected ? 'primary' : 'muted';
  const content = (
    <>
      {icon ? <AppIcon name={icon} size={16} tone={tone} /> : null}
      <AppText role="label" tone={selected ? 'primary' : 'default'}>
        {label}
      </AppText>
      {detail ? (
        <AppText role="caption" tone="muted" tabular>
          {detail}
        </AppText>
      ) : null}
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

  if (!onPress) {
    return (
      <View
        testID={testID}
        className={[
          'min-h-11 flex-row items-center gap-1.5 rounded-chip border px-3 py-1.5',
          selected ? 'border-primary bg-primary-soft' : 'border-border-strong bg-surface',
          className,
        ]
          .filter(Boolean)
          .join(' ')}>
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
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      className={[
        'min-h-11 flex-row items-center gap-1.5 rounded-chip border px-3 py-1.5',
        selected ? 'border-primary bg-primary-soft' : 'border-border-strong bg-surface',
        disabled ? 'opacity-50' : undefined,
        className,
      ]
        .filter(Boolean)
        .join(' ')}>
      {content}
    </Pressable>
  );
}
