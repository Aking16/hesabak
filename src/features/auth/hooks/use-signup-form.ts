import { useEffect, useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';

import { useSession } from '@/lib/auth/auth-context';
import { authErrorMessage } from '@/lib/auth/auth-messages';
import {
  evaluatePasswordStrength,
  type PasswordStrength,
} from '@/lib/auth/password-strength';
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from '@/lib/auth/validation';
import type { TranslationKey } from '@/lib/i18n';

export type SignUpFormErrors = {
  username?: TranslationKey;
  email?: TranslationKey;
  password?: TranslationKey;
};

export function useSignUpForm() {
  const { signUp, isSubmitting } = useSession();

  const usernameInputRef = useRef<TextInputInstance>(null);
  const emailInputRef = useRef<TextInputInstance>(null);
  const passwordInputRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef('');
  const hasAttemptedSubmitRef = useRef(false);
  const isMountedRef = useRef(true);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<SignUpFormErrors>({});
  const [formError, setFormError] = useState<TranslationKey>();
  const [strength, setStrength] = useState<PasswordStrength>(() =>
    evaluatePasswordStrength('')
  );

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      passwordRef.current = '';
    };
  }, []);

  function handleUsernameChange(value: string) {
    setUsername(value);

    if (hasAttemptedSubmitRef.current) {
      setErrors((current) => ({
        ...current,
        username: validateUsername(value),
      }));
    }
  }

  function handleEmailChange(value: string) {
    setEmail(value);

    if (hasAttemptedSubmitRef.current) {
      setErrors((current) => ({
        ...current,
        email: validateEmail(value),
      }));
    }
  }

  function handlePasswordChange(value: string) {
    passwordRef.current = value;
    setStrength(evaluatePasswordStrength(value));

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

    const nextErrors: SignUpFormErrors = {
      username: validateUsername(username),
      email: validateEmail(email),
      password: validatePassword(passwordRef.current),
    };

    setErrors(nextErrors);
    setFormError(undefined);

    if (nextErrors.username) {
      usernameInputRef.current?.focus();
      return;
    }

    if (nextErrors.email) {
      emailInputRef.current?.focus();
      return;
    }

    if (nextErrors.password) {
      passwordInputRef.current?.focus();
      return;
    }

    const result = await signUp({
      username: username.trim(),
      email: email.trim(),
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
    username,
    email,
    errors,
    formError,
    strength,
    isSubmitting,
    usernameInputRef,
    emailInputRef,
    passwordInputRef,
    handleUsernameChange,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
  };
}
