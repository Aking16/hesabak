import { Pressable } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { AppIcon, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';

export type QuickAddFabProps = {
  label: string;
  extended?: boolean;
  onPress: () => void;
  testID?: string;
};

/** Bottom-trailing quick-add FAB (logical end; bottom-left in RTL). */
export function QuickAddFab({
  label,
  extended = false,
  onPress,
  testID,
}: QuickAddFabProps) {
  const reduceMotion = useReducedMotion();

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      className={[
        'absolute bottom-4 end-4 z-10 flex-row items-center justify-center gap-2 rounded-full bg-primary shadow-raised',
        extended ? 'min-h-14 px-5' : 'h-14 w-14',
      ].join(' ')}
      style={({ pressed }) => {
        if (!pressed) return null;
        return reduceMotion ? { opacity: 0.85 } : { transform: [{ scale: 0.97 }] };
      }}>
      <AppIcon name={icon('plus', 'add')} size={24} tone="onPrimary" />
      {extended ? (
        <AppText role="label" tone="onPrimary">
          {label}
        </AppText>
      ) : null}
    </Pressable>
  );
}
