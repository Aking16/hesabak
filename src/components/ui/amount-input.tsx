import { forwardRef } from 'react';
import type { TextInputInstance } from 'react-native';

import { useT } from '@/lib/i18n';

import { TextField, type TextFieldProps } from './text-field';

export type AmountInputProps = Omit<TextFieldProps, 'keyboardType' | 'suffix'> & {
  /** Locale-aware unit label appended inside the field; defaults to Toman. */
  unitLabel?: string;
};

/**
 * Amount-first entry field: numeric keypad, trailing Toman suffix, inline
 * validation announced through the shared TextField error live region.
 */
export const AmountInput = forwardRef<TextInputInstance, AmountInputProps>(function AmountInput(
  { unitLabel, ...rest },
  ref
) {
  const t = useT();
  return (
    <TextField
      ref={ref}
      {...rest}
      keyboardType="number-pad"
      inputMode="numeric"
      autoComplete="off"
      textRole="title"
      suffix={unitLabel ?? t('common.toman')}
      inputClassName={['font-vazir-semibold text-title', rest.inputClassName]
        .filter(Boolean)
        .join(' ')}
    />
  );
});
