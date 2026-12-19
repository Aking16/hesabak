import { Platform, KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerClassName="flex-grow justify-center p-5"
          keyboardShouldPersistTaps="handled">
          <View className="w-full max-w-md self-center gap-6">
            <View className="items-center gap-1">
              <Text size="3xl" bold className="text-foreground">
                Hesabak
              </Text>
              <Text size="sm" className="text-center text-muted-foreground">
                {subtitle}
              </Text>
            </View>

            <Card className="gap-5 p-5">
              <Text size="xl" bold className="text-foreground">
                {title}
              </Text>
              {children}
            </Card>

            {footer}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
