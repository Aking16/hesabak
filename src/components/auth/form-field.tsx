'use client';
import { useState } from 'react';
import { View, type TextInputProps } from 'react-native';

import { Input, InputField, InputSlot } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useT } from '@/lib/i18n';

type FormFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  secure?: boolean;
};

export function FormField({ label, error, secure = false, ...inputProps }: FormFieldProps) {
  const t = useT();
  const [revealed, setRevealed] = useState(false);

  return (
    <View className="gap-2">
      <Text size="sm" bold className="text-foreground">
        {label}
      </Text>
      <Input isInvalid={!!error}>
        <InputField {...inputProps} secureTextEntry={secure && !revealed} />
        {secure ? (
          <InputSlot
            onPress={() => setRevealed((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={revealed ? t('common.hidePassword') : t('common.showPassword')}>
            <Text size="xs" className="text-muted-foreground">
              {revealed ? t('common.hide') : t('common.show')}
            </Text>
          </InputSlot>
        ) : null}
      </Input>
      {error ? (
        <Text size="xs" className="text-destructive">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
