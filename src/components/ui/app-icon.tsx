import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import { View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { tv, type VariantProps } from 'tailwind-variants';

import { useTheme } from '@/hooks/use-theme';
import { useOptionalI18n } from '@/lib/i18n';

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
  onGradient: 'onGradient',
} as const;

export type AppIconTone = keyof typeof appIconTones;

export type AppIconProps = {
  name: AppIconName;
  size?: number;
  tone?: AppIconTone;
  color?: string;
  testID?: string;
  /** Mirror horizontal direction for RTL locales (e.g. arrows and chevrons). */
  mirrorInRtl?: boolean;
};

const RTL_MIRROR_STYLE: StyleProp<ViewStyle> = { transform: [{ scaleX: -1 }] };

export function AppIcon({
  name,
  size = 20,
  tone = 'default',
  color,
  testID,
  mirrorInRtl = false,
}: AppIconProps) {
  const colors = useTheme();
  const isRtl = useOptionalI18n()?.isRtl ?? false;
  const tint = color ?? colors[appIconTones[tone]];
  return (
    <SymbolView
      name={{ ios: name.ios, android: name.android, web: name.web ?? name.android }}
      size={size}
      tintColor={tint}
      testID={testID}
      style={mirrorInRtl && isRtl ? RTL_MIRROR_STYLE : undefined}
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
      sm: 'h-9 w-9 rounded-control',
      md: 'h-10 w-10 rounded-control',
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
  /** Mirror the inner icon horizontally for RTL locales. */
  mirrorInRtl?: boolean;
};

export function IconTile({
  icon: iconName,
  tone = 'neutral',
  size = 'md',
  className,
  mirrorInRtl = false,
  ...rest
}: IconTileProps) {
  const iconSize = size === 'sm' ? 18 : size === 'lg' ? 24 : 20;
  return (
    <View
      {...rest}
      className={iconTileStyles({ tone, size, class: className })}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden>
      <AppIcon
        name={iconName}
        size={iconSize}
        tone={ICON_TILE_ICON_TONE[tone]}
        mirrorInRtl={mirrorInRtl}
      />
    </View>
  );
}
