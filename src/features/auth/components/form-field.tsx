import { forwardRef, useState, type ComponentPropsWithRef } from 'react';
import {
  Pressable,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { Input, InputField } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useT } from '@/lib/i18n';

export type FormFieldRef = TextInputInstance;

type InputFieldRefProp = ComponentPropsWithRef<typeof InputField>['ref'];

export type FormFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  secure?: boolean;
};

export const FormField = forwardRef<FormFieldRef, FormFieldProps>(function FormField(
  { label, error, secure = false, ...inputProps },
  ref
) {
  const t = useT();
  const [revealed, setRevealed] = useState(false);
  // gluestack types InputField's ref against an outdated TextInput type; the
  // ref is forwarded unchanged to the React Native TextInput instance.
  const inputFieldRef = ref as unknown as InputFieldRefProp;

  return (
    <View className="gap-2">
      <Text size="sm" bold className="text-foreground">
        {label}
      </Text>
      <Input isInvalid={Boolean(error)} className="min-h-11">
        <InputField
          ref={inputFieldRef}
          {...inputProps}
          accessibilityLabel={label}
          aria-label={label}
          secureTextEntry={secure && !revealed}
        />
        {secure ? (
          <Pressable
            onPress={() => setRevealed((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={
              revealed ? t('common.hidePassword') : t('common.showPassword')
            }
            hitSlop={8}
            className="min-h-11 min-w-11 items-center justify-center px-1">
            <Text size="xs" className="text-muted-foreground">
              {revealed ? t('common.hide') : t('common.show')}
            </Text>
          </Pressable>
        ) : null}
      </Input>
      {error ? (
        <Text
          size="xs"
          className="text-destructive"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
});
