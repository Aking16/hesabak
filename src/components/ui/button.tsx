import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { tv, type VariantProps } from 'tailwind-variants';

import { useTheme } from '@/hooks/use-theme';

import { AppText } from './app-text';
import { GradientFillAbsolute } from './gradient-fill';

export const buttonStyles = tv({
  base: 'relative flex-row items-center justify-center gap-2 overflow-hidden rounded-control px-4 min-h-11 android:min-h-12',
  variants: {
    variant: {
      primary: 'border border-transparent',
      secondary: 'border border-border-strong bg-glass-raised',
      ghost: 'bg-transparent',
      destructive: 'border border-transparent',
    },
    size: {
      sm: 'px-3 py-2',
      md: 'px-4 py-2.5',
      lg: 'px-6 py-3 min-h-12 android:min-h-14',
    },
    fullWidth: {
      true: 'w-full',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
  },
});

type ButtonVariant = NonNullable<VariantProps<typeof buttonStyles>['variant']>;

const BUTTON_TEXT_TONE: Record<ButtonVariant, 'onGradient' | 'default' | 'primary'> = {
  primary: 'onGradient',
  secondary: 'default',
  ghost: 'primary',
  destructive: 'onGradient',
};

export type ButtonProps = Omit<PressableProps, 'children' | 'style' | 'disabled'> & {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
  accessibilityLabel?: string;
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  className,
  children,
  onPress,
  accessibilityLabel,
  accessibilityState,
  ...rest
}: ButtonProps) {
  const reduceMotion = useReducedMotion();
  const colors = useTheme();
  const isDisabled = disabled || loading;
  const textTone = BUTTON_TEXT_TONE[variant];
  const usesGradient = variant === 'primary' || variant === 'destructive';
  const spinnerColor = usesGradient ? colors.onGradient : colors.primary;

  return (
    <Pressable
      {...rest}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        ...accessibilityState,
        disabled: isDisabled,
        busy: loading || accessibilityState?.busy === true,
      }}
      disabled={isDisabled}
      onPress={onPress}
      className={buttonStyles({
        variant,
        size,
        fullWidth,
        class: [isDisabled ? 'opacity-50' : undefined, className],
      })}
      style={({ pressed }) => {
        if (!pressed || isDisabled) return null;
        return reduceMotion ? { opacity: 0.85 } : { transform: [{ scale: 0.97 }] };
      }}>
      {usesGradient ? <GradientFillAbsolute tone={variant} /> : null}
      {loading ? <ActivityIndicator size="small" color={spinnerColor} /> : null}
      {typeof children === 'string' || typeof children === 'number' ? (
        <AppText role="label" tone={textTone}>
          {children}
        </AppText>
      ) : (
        children
      )}
    </Pressable>
  );
}
