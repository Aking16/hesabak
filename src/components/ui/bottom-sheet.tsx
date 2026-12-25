import { BottomSheet, RNHostView } from '@expo/ui';
import type { BottomSheetContentPadding, SnapPoint } from '@expo/ui';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { getNativeColors, resolveScheme } from '@/theme/native-colors';

import { AppText } from './app-text';

export type AppBottomSheetProps = {
  visible: boolean;
  onDismiss: () => void;
  title?: string;
  children: ReactNode;
  snapPoints?: SnapPoint[];
  showDragIndicator?: boolean;
  contentPadding?: BottomSheetContentPadding;
  testID?: string;
};

/**
 * Wrapper around the `@expo/ui` universal BottomSheet. RN content is hosted
 * through `RNHostView`; the sheet background follows the warm-ledger tokens.
 */
export function AppBottomSheet({
  visible,
  onDismiss,
  title,
  children,
  snapPoints,
  showDragIndicator = true,
  contentPadding = { top: 12, bottom: 24, left: 16, right: 16 },
  testID,
}: AppBottomSheetProps) {
  const scheme = useColorScheme();
  const colors = getNativeColors(resolveScheme(scheme));

  return (
    <BottomSheet
      isPresented={visible}
      onDismiss={onDismiss}
      showDragIndicator={showDragIndicator}
      snapPoints={snapPoints}
      contentPadding={contentPadding}
      containerColor={colors.surface}
      testID={testID}>
      <RNHostView matchContents={{ vertical: true }}>
        <View style={styles.host}>
          <View className="bg-surface gap-4 px-4 pb-6 pt-2">
            {title ? (
              <AppText role="heading" accessibilityRole="header">
                {title}
              </AppText>
            ) : null}
            {children}
          </View>
        </View>
      </RNHostView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  host: {
    width: '100%',
  },
});
