import { forwardRef, useState } from 'react';
import {
  Pressable,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import { tv } from 'tailwind-variants';

import { useTheme } from '@/hooks/use-theme';
import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import { useOptionalI18n, useT } from '@/lib/i18n';
import { typographyMetrics } from '@/theme/typography';

import { AppText, type AppTextRole } from './app-text';

const fieldContainerStyles = tv({
  base: 'w-full flex-row items-center gap-2 rounded-control border bg-surface-sunken px-3 min-h-11 android:min-h-12',
  variants: {
    state: {
      default: 'border-border-strong',
      focused: 'border-primary',
      invalid: 'border-expense',
      disabled: 'border-border opacity-50',
    },
  },
  defaultVariants: {
    state: 'default',
  },
});

export type TextFieldProps = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  label: string;
  error?: string;
  helper?: string;
  secure?: boolean;
  suffix?: string;
  className?: string;
  inputClassName?: string;
  /** Typography role for the input text; follows the app font-size setting. */
  textRole?: AppTextRole;
  /** Content rendered inside the field frame after the input (e.g. reveal button). */
  trailing?: React.ReactNode;
};

export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextField(
  {
    label,
    error,
    helper,
    secure = false,
    suffix,
    className,
    inputClassName,
    textRole = 'body',
    trailing,
    editable = true,
    onFocus,
    onBlur,
    ...inputProps
  },
  ref
) {
  const t = useT();
  const colors = useTheme();
  const appearance = useOptionalAppearance();
  const i18n = useOptionalI18n();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const invalid = Boolean(error);
  const state = !editable ? 'disabled' : invalid ? 'invalid' : focused ? 'focused' : 'default';
  const metrics = typographyMetrics(
    textRole,
    appearance?.fontScale ?? 'medium',
    i18n?.locale ?? 'en'
  );

  return (
    <View className={['gap-2', className].filter(Boolean).join(' ')}>
      <AppText role="label" tone="default">
        {label}
      </AppText>
      <View className={fieldContainerStyles({ state })}>
        <TextInput
          ref={ref}
          {...inputProps}
          editable={editable}
          accessibilityLabel={label}
          aria-label={label}
          aria-invalid={invalid}
          accessibilityHint={error ?? helper}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          secureTextEntry={secure && !revealed}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          className={[
            'flex-1 py-2 font-vazir text-body text-text',
            inputClassName,
          ]
            .filter(Boolean)
            .join(' ')}
          style={metrics}
        />
        {suffix ? (
          <AppText role="label" tone="muted">
            {suffix}
          </AppText>
        ) : null}
        {secure ? (
          <Pressable
            onPress={() => setRevealed((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={revealed ? t('common.hidePassword') : t('common.showPassword')}
            hitSlop={8}
            className="min-h-11 min-w-11 items-center justify-center px-1">
            <AppText role="caption" tone="muted">
              {revealed ? t('common.hide') : t('common.show')}
            </AppText>
          </Pressable>
        ) : null}
        {trailing}
      </View>
      {error ? (
        <AppText
          role="caption"
          tone="expense"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : helper ? (
        <AppText role="caption" tone="muted">
          {helper}
        </AppText>
      ) : null}
    </View>
  );
});
