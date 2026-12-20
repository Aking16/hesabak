import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import { View, type ViewProps } from 'react-native';
import { tv, type VariantProps } from 'tailwind-variants';

import { useTheme } from '@/hooks/use-theme';

export type AppIconName = {
  ios: SFSymbol;
  android: AndroidSymbol;
  web?: AndroidSymbol;
};

/** Creates a cross-platform symbol pair: SF Symbol on iOS, Material Symbol elsewhere. */
export function icon(ios: SFSymbol, android: AndroidSymbol, web?: AndroidSymbol): AppIconName {
  return { ios, android, web: web ?? android };
}

export const appIconTones = {
  default: 'text',
  muted: 'textMuted',
  primary: 'primary',
  income: 'income',
  expense: 'expense',
  transfer: 'transfer',
  warning: 'warning',
  overBudget: 'overBudget',
  onPrimary: 'primaryForeground',
} as const;

export type AppIconTone = keyof typeof appIconTones;

export type AppIconProps = {
  name: AppIconName;
  size?: number;
  tone?: AppIconTone;
  color?: string;
  testID?: string;
};

export function AppIcon({ name, size = 20, tone = 'default', color, testID }: AppIconProps) {
  const colors = useTheme();
  const tint = color ?? colors[appIconTones[tone]];
  return (
    <SymbolView
      name={{ ios: name.ios, android: name.android, web: name.web ?? name.android }}
      size={size}
      tintColor={tint}
      testID={testID}
    />
  );
}

const iconTileStyles = tv({
  base: 'items-center justify-center',
  variants: {
    tone: {
      primary: 'bg-primary-soft',
      income: 'bg-income-soft',
      expense: 'bg-expense-soft',
      warning: 'bg-warning-soft',
      neutral: 'bg-surface-sunken',
    },
    size: {
      sm: 'h-9 w-9 rounded-chip',
      md: 'h-10 w-10 rounded-chip',
      lg: 'h-12 w-12 rounded-control',
    },
  },
  defaultVariants: {
    tone: 'neutral',
    size: 'md',
  },
});

type IconTileTone = NonNullable<VariantProps<typeof iconTileStyles>['tone']>;

const ICON_TILE_ICON_TONE: Record<IconTileTone, AppIconTone> = {
  primary: 'primary',
  income: 'income',
  expense: 'expense',
  warning: 'warning',
  neutral: 'muted',
};

export type IconTileProps = ViewProps & {
  icon: AppIconName;
  tone?: IconTileTone;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
};

export function IconTile({
  icon: iconName,
  tone = 'neutral',
  size = 'md',
  className,
  ...rest
}: IconTileProps) {
  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 24 : 20;
  return (
    <View
      {...rest}
      className={iconTileStyles({ tone, size, class: className })}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden>
      <AppIcon name={iconName} size={iconSize} tone={ICON_TILE_ICON_TONE[tone]} />
    </View>
  );
}
