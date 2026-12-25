import { Pressable, type PressableProps } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { tv, type VariantProps } from 'tailwind-variants';

import { AppIcon, type AppIconName, type AppIconTone } from './app-icon';
import { GradientFillAbsolute } from './gradient-fill';

const iconButtonStyles = tv({
  base: 'relative items-center justify-center overflow-hidden rounded-full min-h-11 min-w-11 android:min-h-12 android:min-w-12',
  variants: {
    variant: {
      ghost: 'bg-transparent',
      secondary: 'border border-border-strong bg-glass-raised',
      primary: 'border border-transparent',
    },
    size: {
      sm: 'h-11 w-11 android:h-12 android:w-12',
      md: 'h-12 w-12',
    },
  },
  defaultVariants: {
    variant: 'ghost',
    size: 'sm',
  },
});

const ICON_TONE: Record<
  NonNullable<VariantProps<typeof iconButtonStyles>['variant']>,
  AppIconTone
> = {
  ghost: 'default',
  secondary: 'default',
  primary: 'onGradient',
};

export type IconButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  icon: AppIconName;
  accessibilityLabel: string;
  variant?: 'ghost' | 'secondary' | 'primary';
  size?: 'sm' | 'md';
  iconSize?: number;
  iconTone?: AppIconTone;
  className?: string;
};

export function IconButton({
  icon,
  accessibilityLabel,
  variant = 'ghost',
  size = 'sm',
  iconSize = 22,
  iconTone,
  className,
  disabled,
  onPress,
  ...rest
}: IconButtonProps) {
  const reduceMotion = useReducedMotion();
  return (
    <Pressable
      {...rest}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      className={iconButtonStyles({
        variant,
        size,
        class: [disabled ? 'opacity-50' : undefined, className],
      })}
      style={({ pressed }) => {
        if (!pressed || disabled) return null;
        return reduceMotion ? { opacity: 0.85 } : { transform: [{ scale: 0.97 }] };
      }}>
      {variant === 'primary' ? <GradientFillAbsolute tone="primary" /> : null}
      <AppIcon name={icon} size={iconSize} tone={iconTone ?? ICON_TONE[variant]} />
    </Pressable>
  );
}
