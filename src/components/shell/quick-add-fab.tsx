import { Pressable, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { AppIcon, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { GradientFill } from '@/components/ui/gradient-fill';

export type QuickAddFabProps = {
  label: string;
  extended?: boolean;
  onPress: () => void;
  testID?: string;
  /** Space from the bottom edge, e.g. tab bar + safe-area inset + gap. */
  bottomOffset?: number;
};

/** Bottom-trailing quick-add FAB (logical end; bottom-left in RTL). */
export function QuickAddFab({
  label,
  extended = false,
  onPress,
  testID,
  bottomOffset = 16,
}: QuickAddFabProps) {
  const reduceMotion = useReducedMotion();

  return (
    <View
      style={{ bottom: bottomOffset }}
      className="absolute end-4 z-10 rounded-full shadow-glow">
      <Pressable
        testID={testID}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        hitSlop={4}
        className={[
          'relative flex-row items-center justify-center gap-2 overflow-hidden rounded-full',
          extended ? 'min-h-14 px-5' : 'h-14 w-14',
        ].join(' ')}
        style={({ pressed }) => {
          if (!pressed) return null;
          return reduceMotion ? { opacity: 0.85 } : { transform: [{ scale: 0.97 }] };
        }}>
        <GradientFill
          tone="primary"
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
        />
        <AppIcon name={icon('plus', 'add')} size={24} tone="onGradient" />
        {extended ? (
          <AppText role="label" tone="onGradient">
            {label}
          </AppText>
        ) : null}
      </Pressable>
    </View>
  );
}
