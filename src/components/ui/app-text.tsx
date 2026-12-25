import { Text as RNText, type TextProps, type TextStyle } from 'react-native';
import { tv, type VariantProps } from 'tailwind-variants';

import { localeFontFamily, type LocaleFontWeight } from '@/constants/theme';
import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import { useOptionalI18n } from '@/lib/i18n';
import { typographyMetrics, type TypographyRole } from '@/theme/typography';

/**
 * Typography roles from DESIGN_SYSTEM.md §2.3.
 * `display 34/44`, `title 24/34`, `heading 18/28`, `body 16/26 fa · 16/24 en`,
 * `label 14/22`, `caption 12/18`, `money-row 16/24 semibold tabular`.
 *
 * Font families are chosen at runtime: Vazirmatn for Persian, Inter for
 * English. Numeric metrics come from `src/theme/typography.ts`, multiplied by
 * the app font-size setting and composed with the OS font scale by RN.
 */
export const appTextStyles = tv({
  base: 'text-text',
  variants: {
    role: {
      display: 'text-display',
      title: 'text-title',
      heading: 'text-heading',
      body: 'text-body',
      label: 'text-label',
      caption: 'text-caption',
      'money-row': 'text-money-row',
    },
    tone: {
      default: 'text-text',
      muted: 'text-text-muted',
      primary: 'text-primary',
      income: 'text-income',
      expense: 'text-expense',
      transfer: 'text-transfer',
      warning: 'text-warning',
      overBudget: 'text-over-budget',
      onPrimary: 'text-primary-foreground',
    },
    align: {
      start: '',
      center: 'text-center',
      end: '',
    },
  },
  defaultVariants: {
    role: 'body',
    tone: 'default',
    align: 'start',
  },
});

export type AppTextRole = TypographyRole;
export type AppTextTone = NonNullable<VariantProps<typeof appTextStyles>['tone']>;

const ROLE_WEIGHT: Record<AppTextRole, LocaleFontWeight> = {
  display: 'bold',
  title: 'bold',
  heading: 'semibold',
  body: 'regular',
  label: 'medium',
  caption: 'regular',
  'money-row': 'semibold',
};

export type AppTextProps = Omit<TextProps, 'role'> &
  VariantProps<typeof appTextStyles> & {
    className?: string;
    /** Force tabular figures (always on for `money-row`). */
    tabular?: boolean;
  };

export function AppText({
  role = 'body',
  tone = 'default',
  align = 'start',
  className,
  style,
  tabular,
  ...rest
}: AppTextProps) {
  const i18n = useOptionalI18n();
  const appearance = useOptionalAppearance();
  const locale = i18n?.locale ?? 'en';
  const isRtl = i18n?.isRtl ?? false;
  const metrics = typographyMetrics(
    role,
    appearance?.fontScale ?? 'medium',
    locale
  );
  const fontFamily = localeFontFamily(locale, ROLE_WEIGHT[role]);
  const tabularStyle: TextStyle | null =
    tabular || role === 'money-row' ? { fontVariant: ['tabular-nums'] } : null;
  // Keep alignment logical. React Native mirrors explicit `left`/`right` when
  // the paragraph direction is RTL on both platforms, so resolving start/end
  // to physical values here would double-flip them. Logical start/end resolve
  // through the Yoga direction that DirectionRoot drives live from the locale.
  const textAlign: TextStyle['textAlign'] =
    align === 'center' ? 'center' : align === 'end' ? 'end' : 'start';
  const textDirection: TextStyle = {
    writingDirection: isRtl ? 'rtl' : 'ltr',
    textAlign,
    fontFamily,
  };
  const classes = appTextStyles({ role, tone, align, class: className });

  return (
    <RNText
      {...rest}
      className={classes}
      style={[metrics, tabularStyle, textDirection, style]}
    />
  );
}
