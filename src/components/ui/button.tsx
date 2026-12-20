import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { tv, type VariantProps } from 'tailwind-variants';

import { useTheme } from '@/hooks/use-theme';

import { AppText } from './app-text';

export const buttonStyles = tv({
  base: 'flex-row items-center justify-center gap-2 rounded-control px-4 min-h-11 android:min-h-12',
  variants: {
    variant: {
      primary: 'bg-primary',
      secondary: 'border border-border-strong bg-surface',
      ghost: 'bg-transparent',
      destructive: 'bg-expense',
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

const BUTTON_TEXT_TONE: Record<ButtonVariant, 'onPrimary' | 'default' | 'primary'> = {
  primary: 'onPrimary',
  secondary: 'default',
  ghost: 'primary',
  destructive: 'onPrimary',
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
  const spinnerColor =
    variant === 'primary' || variant === 'destructive'
      ? colors.primaryForeground
      : colors.primary;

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
