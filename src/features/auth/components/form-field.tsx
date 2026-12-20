import { forwardRef } from 'react';
import type { TextInputInstance, TextInputProps } from 'react-native';

import { TextField } from '@/components/ui/text-field';

export type FormFieldRef = TextInputInstance;

export type FormFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  secure?: boolean;
};

/**
 * Auth form field kept as a thin adapter over the shared `TextField`
 * primitive while the auth screens stay unmounted (D08).
 */
export const FormField = forwardRef<FormFieldRef, FormFieldProps>(function FormField(
  { label, error, secure = false, ...inputProps },
  ref
) {
  return <TextField ref={ref} label={label} error={error} secure={secure} {...inputProps} />;
});
