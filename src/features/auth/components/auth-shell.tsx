import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { useT } from '@/lib/i18n';

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  const t = useT();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerClassName="flex-grow justify-center p-5"
          keyboardShouldPersistTaps="handled">
          <View className="w-full max-w-md self-center gap-6">
            <View className="items-center gap-1">
              <AppText role="title">{t('common.appName')}</AppText>
              <AppText role="label" tone="muted" align="center">
                {subtitle}
              </AppText>
            </View>

            <Card className="gap-5 p-5">
              <AppText role="heading" accessibilityRole="header">
                {title}
              </AppText>
              {children}
            </Card>

            {footer}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
