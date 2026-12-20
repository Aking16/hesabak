import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { AuthErrorBanner } from '@/features/auth/components/auth-error-banner';
import { AuthShell } from '@/features/auth/components/auth-shell';
import { FormField } from '@/features/auth/components/form-field';
import { PasswordStrengthMeter } from '@/features/auth/components/password-strength-meter';
import { useSignUpForm } from '@/features/auth/hooks/use-signup-form';
import {
  EMAIL_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  USERNAME_MAX_LENGTH,
} from '@/lib/auth/validation';
import { useT } from '@/lib/i18n';

export function SignUpScreen() {
  const t = useT();
  const {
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
  } = useSignUpForm();

  return (
    <AuthShell
      title={t('auth.signUp.title')}
      subtitle={t('auth.signUp.subtitle')}
      footer={
        <View className="flex-row items-center justify-center gap-1">
          <AppText role="label" tone="muted">
            {t('auth.signUp.hasAccount')}
          </AppText>
          <Pressable
            onPress={() => router.replace('/login')}
            accessibilityRole="link"
            hitSlop={8}
            testID="signup-signin-link"
            className="min-h-11 justify-center px-1">
            <AppText role="label" tone="primary" className="font-vazir-bold">
              {t('auth.signUp.signInLink')}
            </AppText>
          </Pressable>
        </View>
      }>
      <View className="gap-4">
        <AuthErrorBanner message={formError ? t(formError) : undefined} />

        <FormField
          ref={usernameInputRef}
          label={t('auth.signUp.usernameLabel')}
          placeholder={t('auth.signUp.usernamePlaceholder')}
          testID="signup-username-input"
          value={username}
          onChangeText={handleUsernameChange}
          error={errors.username ? t(errors.username) : undefined}
          maxLength={USERNAME_MAX_LENGTH}
          autoComplete="username-new"
          textContentType="username"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          onSubmitEditing={() => emailInputRef.current?.focus()}
        />

        <FormField
          ref={emailInputRef}
          label={t('auth.signUp.emailLabel')}
          placeholder={t('auth.signUp.emailPlaceholder')}
          testID="signup-email-input"
          value={email}
          onChangeText={handleEmailChange}
          error={errors.email ? t(errors.email) : undefined}
          maxLength={EMAIL_MAX_LENGTH}
          autoComplete="email"
          textContentType="emailAddress"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          onSubmitEditing={() => passwordInputRef.current?.focus()}
        />

        <FormField
          ref={passwordInputRef}
          label={t('auth.signUp.passwordLabel')}
          placeholder={t('auth.signUp.passwordPlaceholder')}
          testID="signup-password-input"
          onChangeText={handlePasswordChange}
          error={errors.password ? t(errors.password) : undefined}
          secure
          maxLength={PASSWORD_MAX_LENGTH}
          autoComplete="new-password"
          textContentType="newPassword"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="go"
          onSubmitEditing={() => {
            void handleSubmit();
          }}
        />

        <PasswordStrengthMeter strength={strength} />

        <Button
          onPress={() => {
            void handleSubmit();
          }}
          disabled={isSubmitting}
          loading={isSubmitting}
          accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
          testID="signup-submit-button"
          fullWidth>
          {isSubmitting ? t('auth.signUp.submitting') : t('auth.signUp.submit')}
        </Button>
      </View>
    </AuthShell>
  );
}

export default SignUpScreen;
