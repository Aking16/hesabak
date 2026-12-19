import { useEffect, useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';

import { useSession } from '@/lib/auth/auth-context';
import { authErrorMessage } from '@/lib/auth/auth-messages';
import { validateIdentifier, validatePassword } from '@/lib/auth/validation';
import type { TranslationKey } from '@/lib/i18n';

export type LoginFormErrors = {
  identifier?: TranslationKey;
  password?: TranslationKey;
};

export function useLoginForm() {
  const { signIn, isSubmitting } = useSession();

  const identifierInputRef = useRef<TextInputInstance>(null);
  const passwordInputRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef('');
  const hasAttemptedSubmitRef = useRef(false);
  const isMountedRef = useRef(true);

  const [identifier, setIdentifier] = useState('');
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [formError, setFormError] = useState<TranslationKey>();

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      passwordRef.current = '';
    };
  }, []);

  function handleIdentifierChange(value: string) {
    setIdentifier(value);

    if (hasAttemptedSubmitRef.current) {
      setErrors((current) => ({
        ...current,
        identifier: validateIdentifier(value),
      }));
    }
  }

  function handlePasswordChange(value: string) {
    passwordRef.current = value;

    if (hasAttemptedSubmitRef.current) {
      setErrors((current) => ({
        ...current,
        password: validatePassword(value),
      }));
    }
  }

  async function handleSubmit(): Promise<void> {
    if (isSubmitting) return;

    hasAttemptedSubmitRef.current = true;

    const nextErrors: LoginFormErrors = {
      identifier: validateIdentifier(identifier),
      password: validatePassword(passwordRef.current),
    };

    setErrors(nextErrors);
    setFormError(undefined);

    if (nextErrors.identifier) {
      identifierInputRef.current?.focus();
      return;
    }

    if (nextErrors.password) {
      passwordInputRef.current?.focus();
      return;
    }

    const result = await signIn({
      identifier: identifier.trim(),
      password: passwordRef.current,
    });

    if (!result.ok) {
      if (isMountedRef.current) {
        setFormError(authErrorMessage(result.error));
      }
      return;
    }

    passwordRef.current = '';
  }

  return {
    identifier,
    errors,
    formError,
    isSubmitting,
    identifierInputRef,
    passwordInputRef,
    handleIdentifierChange,
    handlePasswordChange,
    handleSubmit,
  };
}
