import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { AuthErrorBanner } from '@/features/auth/components/auth-error-banner';
import { AuthShell } from '@/features/auth/components/auth-shell';
import { FormField } from '@/features/auth/components/form-field';
import { useLoginForm } from '@/features/auth/hooks/use-login-form';
import { IDENTIFIER_MAX_LENGTH, PASSWORD_MAX_LENGTH } from '@/lib/auth/validation';
import { useT } from '@/lib/i18n';

export function LoginScreen() {
  const t = useT();
  const {
    identifier,
    errors,
    formError,
    isSubmitting,
    identifierInputRef,
    passwordInputRef,
    handleIdentifierChange,
    handlePasswordChange,
    handleSubmit,
  } = useLoginForm();

  return (
    <AuthShell
      title={t('auth.signIn.title')}
      subtitle={t('auth.signIn.subtitle')}
      footer={
        <View className="flex-row items-center justify-center gap-1">
          <Text size="sm" className="text-muted-foreground">
            {t('auth.signIn.noAccount')}
          </Text>
          <Pressable
            onPress={() => router.push('/signup')}
            accessibilityRole="link"
            hitSlop={8}
            testID="login-signup-link"
            className="min-h-11 justify-center px-1">
            <Text size="sm" bold className="text-primary">
              {t('auth.signIn.signUpLink')}
            </Text>
          </Pressable>
        </View>
      }>
      <View className="gap-4">
        <AuthErrorBanner message={formError ? t(formError) : undefined} />

        <FormField
          ref={identifierInputRef}
          label={t('auth.signIn.identifierLabel')}
          placeholder={t('auth.signIn.identifierPlaceholder')}
          testID="login-identifier-input"
          value={identifier}
          onChangeText={handleIdentifierChange}
          error={errors.identifier ? t(errors.identifier) : undefined}
          maxLength={IDENTIFIER_MAX_LENGTH}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          keyboardType="email-address"
          returnKeyType="next"
          onSubmitEditing={() => passwordInputRef.current?.focus()}
        />

        <FormField
          ref={passwordInputRef}
          label={t('auth.signIn.passwordLabel')}
          placeholder={t('auth.signIn.passwordPlaceholder')}
          testID="login-password-input"
          onChangeText={handlePasswordChange}
          error={errors.password ? t(errors.password) : undefined}
          secure
          maxLength={PASSWORD_MAX_LENGTH}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => {
            void handleSubmit();
          }}
        />

        <Button
          onPress={() => {
            void handleSubmit();
          }}
          isDisabled={isSubmitting}
          accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
          testID="login-submit-button"
          className="w-full min-h-11">
          {isSubmitting ? <ButtonSpinner /> : null}
          <ButtonText>
            {isSubmitting ? t('auth.signIn.submitting') : t('auth.signIn.submit')}
          </ButtonText>
        </Button>
      </View>
    </AuthShell>
  );
}

export default LoginScreen;
