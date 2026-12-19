import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, InputField } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useSession } from '@/lib/auth/auth-context';
import { useT } from '@/lib/i18n';

export default function HomeScreen() {
  const t = useT();
  const { user, signOut } = useSession();
  const [name, setName] = useState('');

  const trimmedName = name.trim();
  const greeting = trimmedName ? t('home.hello', { name: trimmedName }) : t('home.greeting');

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView contentContainerClassName="flex-grow justify-center p-5">
        <Card className="gap-5 p-5">
          <View className="gap-1">
            <Text size="2xl" bold className="text-foreground">
              {greeting}
            </Text>
            {user ? (
              <Text size="sm" className="text-muted-foreground">
                {t('home.signedInAs', { username: user.username })}
              </Text>
            ) : null}
          </View>

          <View className="gap-2">
            <Text size="sm" bold className="text-foreground">
              {t('home.yourName')}
            </Text>
            <Input>
              <InputField
                placeholder={t('home.namePlaceholder')}
                value={name}
                onChangeText={setName}
              />
            </Input>
          </View>

          <Button variant="outline" onPress={signOut}>
            <ButtonText>{t('home.signOut')}</ButtonText>
          </Button>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
