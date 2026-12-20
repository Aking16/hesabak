import { Modal, Pressable, View } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { nativeColors, resolveScheme } from '@/theme/native-colors';

import { AppText } from './app-text';
import { Button } from './button';

export type RestartPromptProps = {
  visible: boolean;
  title: string;
  message: string;
  hint?: string;
  restartLabel: string;
  laterLabel: string;
  onRestart: () => void;
  onLater: () => void;
  testID?: string;
};

/**
 * Blocking restart dialog for changes that only take effect on next launch
 * (layout direction). Custom modal so copy, font scale and RTL stay under the
 * app's design system. Android back / escape behaves as "Later".
 */
export function RestartPrompt({
  visible,
  title,
  message,
  hint,
  restartLabel,
  laterLabel,
  onRestart,
  onLater,
  testID = 'restart-prompt',
}: RestartPromptProps) {
  const colors = nativeColors[resolveScheme(useColorScheme())];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onLater}>
      <View className="flex-1 items-center justify-center px-4 py-6">
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={onLater}
          style={{ backgroundColor: colors.text, opacity: 0.5 }}
          className="absolute inset-0"
        />
        <View
          testID={testID}
          accessibilityViewIsModal
          accessible={false}
          className="w-full max-w-sm gap-3 rounded-card border border-border bg-surface p-5 shadow-raised">
          <AppText role="heading" accessibilityRole="header">
            {title}
          </AppText>
          <AppText role="body" tone="muted">
            {message}
          </AppText>
          {hint ? (
            <AppText role="caption" tone="muted">
              {hint}
            </AppText>
          ) : null}
          <View className="gap-2 pt-2">
            <Button testID={`${testID}-restart`} onPress={onRestart} fullWidth>
              {restartLabel}
            </Button>
            <Button
              testID={`${testID}-later`}
              variant="secondary"
              onPress={onLater}
              fullWidth>
              {laterLabel}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}
