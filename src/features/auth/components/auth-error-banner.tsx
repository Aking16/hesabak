import { styled } from 'nativewind';
import { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Text } from '@/components/ui/text';

const AnimatedView = styled(Animated.View);

const SHAKE_STEP_DURATION_MS = 60;
const SHAKE_OFFSETS = [-4, 4, -2, 0] as const;

type AuthErrorBannerProps = {
  message?: string;
};

export function AuthErrorBanner({ message }: AuthErrorBannerProps) {
  const reduceMotion = useReducedMotion();
  const translateX = useSharedValue(0);

  useEffect(() => {
    if (!message || reduceMotion) {
      cancelAnimation(translateX);
      translateX.value = 0;
      return;
    }

    translateX.value = withSequence(
      ...SHAKE_OFFSETS.map((offset) =>
        withTiming(offset, { duration: SHAKE_STEP_DURATION_MS })
      )
    );

    return () => {
      cancelAnimation(translateX);
    };
  }, [message, reduceMotion, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  if (!message) return null;

  return (
    <AnimatedView
      testID="auth-error-banner"
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      className="rounded-md border border-destructive/40 bg-destructive/10 p-3"
      style={animatedStyle}>
      <Text size="sm" className="text-destructive">
        {message}
      </Text>
    </AnimatedView>
  );
}
