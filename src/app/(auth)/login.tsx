import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AuthShell } from '@/components/auth/auth-shell';
import { FormField } from '@/components/auth/form-field';
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useSession } from '@/lib/auth/auth-context';
import { validateIdentifier } from '@/lib/auth/validation';
import { useT, type TranslationKey } from '@/lib/i18n';

type FieldErrors = {
  identifier?: TranslationKey;
  password?: TranslationKey;
};

export default function LoginScreen() {
  const t = useT();
  const { signIn, isSubmitting } = useSession();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<TranslationKey>();

  async function handleSubmit() {
    const nextErrors: FieldErrors = {
      identifier: validateIdentifier(identifier),
      password: password ? undefined : 'auth.error.passwordRequired',
    };
    setErrors(nextErrors);
    setFormError(undefined);

    if (nextErrors.identifier || nextErrors.password) return;

    const result = await signIn(identifier, password);
    if (!result.ok) setFormError(result.error);
  }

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
            hitSlop={8}>
            <Text size="sm" bold className="text-primary">
              {t('auth.signIn.signUpLink')}
            </Text>
          </Pressable>
        </View>
      }>
      <View className="gap-4">
        {formError ? (
          <View className="rounded-md border border-destructive/40 bg-destructive/10 p-3">
            <Text size="sm" className="text-destructive">
              {t(formError)}
            </Text>
          </View>
        ) : null}

        <FormField
          label={t('auth.signIn.identifierLabel')}
          placeholder={t('auth.signIn.identifierPlaceholder')}
          value={identifier}
          onChangeText={setIdentifier}
          error={errors.identifier ? t(errors.identifier) : undefined}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          keyboardType="email-address"
          returnKeyType="next"
        />

        <FormField
          label={t('auth.signIn.passwordLabel')}
          placeholder={t('auth.signIn.passwordPlaceholder')}
          value={password}
          onChangeText={setPassword}
          error={errors.password ? t(errors.password) : undefined}
          secure
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={handleSubmit}
        />

        <Button onPress={handleSubmit} isDisabled={isSubmitting} className="w-full">
          {isSubmitting ? <ButtonSpinner /> : null}
          <ButtonText>
            {isSubmitting ? t('auth.signIn.submitting') : t('auth.signIn.submit')}
          </ButtonText>
        </Button>
      </View>
    </AuthShell>
  );
}
