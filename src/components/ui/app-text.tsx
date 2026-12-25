import { Text as RNText, type TextProps, type TextStyle } from 'react-native';
import { tv, type VariantProps } from 'tailwind-variants';

import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import { useOptionalI18n } from '@/lib/i18n';
import { typographyMetrics, type TypographyRole } from '@/theme/typography';

/**
 * Typography roles from DESIGN_SYSTEM.md §2.3.
 * `hero 40/52 bold tabular`, `hero-unit 24/32 semibold`, `display 34/44`,
 * `title 24/34`, `heading 18/28`, `body 16/26 fa · 16/24 en`,
 * `row-title 15/22 semibold`, `label 14/22`, `meta 13/20`, `caption 12/18`,
 * `money-row 16/24 semibold tabular`.
 *
 * Numeric metrics come from `src/theme/typography.ts`, multiplied by the app
 * font-size setting and composed with the OS font scale by React Native.
 */
export const appTextStyles = tv({
  base: 'font-vazir text-text',
  variants: {
    role: {
      display: 'text-display font-vazir-bold',
      hero: 'text-hero font-vazir-bold',
      'hero-unit': 'text-hero-unit font-vazir-semibold',
      title: 'text-title font-vazir-bold',
      heading: 'text-heading font-vazir-semibold',
      body: 'text-body font-vazir',
      'row-title': 'text-row-title font-vazir-semibold',
      label: 'text-label font-vazir-medium',
      meta: 'text-meta font-vazir',
      caption: 'text-caption font-vazir',
      'money-row': 'text-money-row font-vazir-semibold',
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
      onGradient: 'text-on-gradient',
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

export type AppTextProps = Omit<TextProps, 'role'> &
  VariantProps<typeof appTextStyles> & {
    className?: string;
  };

export function AppText({
  role = 'body',
  tone = 'default',
  align = 'start',
  className,
  style,
  ...rest
}: AppTextProps) {
  const i18n = useOptionalI18n();
  const appearance = useOptionalAppearance();
  const isRtl = i18n?.isRtl ?? false;
  const metrics = typographyMetrics(
    role,
    appearance?.fontScale ?? 'medium',
    i18n?.locale ?? 'en'
  );
  const tabular =
    role === 'money-row' || role === 'hero'
      ? { fontVariant: ['tabular-nums' as const] }
      : null;
  // Keep alignment logical. React Native mirrors explicit `left`/`right` when
  // the paragraph direction is RTL on both platforms, so resolving start/end
  // to physical values here would double-flip them. Logical start/end resolve
  // through the Yoga direction that DirectionRoot drives live from the locale.
  const textAlign: TextStyle['textAlign'] =
    align === 'center' ? 'center' : align === 'end' ? 'end' : 'start';
  const textDirection: TextStyle = {
    writingDirection: isRtl ? 'rtl' : 'ltr',
    textAlign,
  };
  const classes = appTextStyles({ role, tone, align, class: className });

  return (
    <RNText {...rest} className={classes} style={[metrics, tabular, textDirection, style]} />
  );
}
