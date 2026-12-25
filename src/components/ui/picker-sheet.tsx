import { Host, Picker } from '@expo/ui';
import { useState } from 'react';
import { View } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useI18n } from '@/lib/i18n';
import { getNativeColors, resolveScheme } from '@/theme/native-colors';

import { AppBottomSheet } from './bottom-sheet';
import { Button } from './button';

export type PickerOption<T extends string | number = string> = {
  label: string;
  value: T;
};

export type PickerSheetProps<T extends string | number = string> = {
  visible: boolean;
  onDismiss: () => void;
  title: string;
  options: readonly PickerOption<T>[];
  selectedValue: T;
  onConfirm: (value: T) => void;
  confirmLabel?: string;
  testID?: string;
};

export function PickerSheet<T extends string | number = string>({
  visible,
  onDismiss,
  title,
  options,
  selectedValue,
  onConfirm,
  confirmLabel,
  testID,
}: PickerSheetProps<T>) {
  const { t, isRtl } = useI18n();
  const scheme = useColorScheme();
  const colors = getNativeColors(scheme);
  const [pending, setPending] = useState<T>(selectedValue);
  const [wasVisible, setWasVisible] = useState(visible);

  // Reset the draft selection whenever the sheet opens (render-phase sync).
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setPending(selectedValue);
  }

  return (
    <AppBottomSheet visible={visible} onDismiss={onDismiss} title={title} testID={testID}>
      <Host
        colorScheme={resolveScheme(scheme)}
        seedColor={colors.primary}
        layoutDirection={isRtl ? 'rightToLeft' : 'leftToRight'}
        matchContents={{ vertical: true }}
        style={{ width: '100%' }}>
        <Picker
          selectedValue={pending}
          onValueChange={(value) => setPending(value as T)}
          appearance="wheel"
          accessibilityLabel={title}>
          {options.map((option) => (
            <Picker.Item key={String(option.value)} label={option.label} value={option.value} />
          ))}
        </Picker>
      </Host>
      <View className="flex-row gap-3">
        <Button variant="secondary" className="flex-1" onPress={onDismiss}>
          {t('common.cancel')}
        </Button>
        <Button
          className="flex-1"
          onPress={() => {
            onConfirm(pending);
            onDismiss();
          }}>
          {confirmLabel ?? t('common.done')}
        </Button>
      </View>
    </AppBottomSheet>
  );
}
