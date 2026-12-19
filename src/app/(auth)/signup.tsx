import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AuthShell } from '@/components/auth/auth-shell';
import { FormField } from '@/components/auth/form-field';
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useSession } from '@/lib/auth/auth-context';
import { validateEmail, validatePassword, validateUsername } from '@/lib/auth/validation';
import { useT, type TranslationKey } from '@/lib/i18n';

type FieldErrors = {
  username?: TranslationKey;
  email?: TranslationKey;
  password?: TranslationKey;
};

export default function SignUpScreen() {
  const t = useT();
  const { signUp, isSubmitting } = useSession();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<TranslationKey>();

  async function handleSubmit() {
    const nextErrors: FieldErrors = {
      username: validateUsername(username),
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setErrors(nextErrors);
    setFormError(undefined);

    if (nextErrors.username || nextErrors.email || nextErrors.password) return;

    const result = await signUp({ username, email, password });
    if (!result.ok) setFormError(result.error);
  }

  return (
    <AuthShell
      title={t('auth.signUp.title')}
      subtitle={t('auth.signUp.subtitle')}
      footer={
        <View className="flex-row items-center justify-center gap-1">
          <Text size="sm" className="text-muted-foreground">
            {t('auth.signUp.hasAccount')}
          </Text>
          <Pressable
            onPress={() => router.replace('/login')}
            accessibilityRole="link"
            hitSlop={8}>
            <Text size="sm" bold className="text-primary">
              {t('auth.signUp.signInLink')}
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
          label={t('auth.signUp.usernameLabel')}
          placeholder={t('auth.signUp.usernamePlaceholder')}
          value={username}
          onChangeText={setUsername}
          error={errors.username ? t(errors.username) : undefined}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username-new"
          textContentType="username"
          returnKeyType="next"
        />

        <FormField
          label={t('auth.signUp.emailLabel')}
          placeholder={t('auth.signUp.emailPlaceholder')}
          value={email}
          onChangeText={setEmail}
          error={errors.email ? t(errors.email) : undefined}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          keyboardType="email-address"
          returnKeyType="next"
        />

        <FormField
          label={t('auth.signUp.passwordLabel')}
          placeholder={t('auth.signUp.passwordPlaceholder')}
          value={password}
          onChangeText={setPassword}
          error={errors.password ? t(errors.password) : undefined}
          secure
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={handleSubmit}
        />

        <Button onPress={handleSubmit} isDisabled={isSubmitting} className="w-full">
          {isSubmitting ? <ButtonSpinner /> : null}
          <ButtonText>
            {isSubmitting ? t('auth.signUp.submitting') : t('auth.signUp.submit')}
          </ButtonText>
        </Button>
      </View>
    </AuthShell>
  );
}
