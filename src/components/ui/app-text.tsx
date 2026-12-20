import { Text as RNText, type TextProps } from 'react-native';
import { tv, type VariantProps } from 'tailwind-variants';

import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import { useOptionalI18n } from '@/lib/i18n';
import { typographyMetrics, type TypographyRole } from '@/theme/typography';

/**
 * Typography roles from DESIGN_SYSTEM.md §2.3.
 * `display 34/44`, `title 24/34`, `heading 18/28`, `body 16/26 fa · 16/24 en`,
 * `label 14/22`, `caption 12/18`, `money-row 16/24 semibold tabular`.
 *
 * Numeric metrics come from `src/theme/typography.ts`, multiplied by the app
 * font-size setting and composed with the OS font scale by React Native.
 */
export const appTextStyles = tv({
  base: 'font-vazir text-text',
  variants: {
    role: {
      display: 'text-display font-vazir-bold',
      title: 'text-title font-vazir-bold',
      heading: 'text-heading font-vazir-semibold',
      body: 'text-body font-vazir',
      label: 'text-label font-vazir-medium',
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
    },
    align: {
      start: '',
      center: 'text-center',
      end: 'text-end',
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
  const metrics = typographyMetrics(
    role,
    appearance?.fontScale ?? 'medium',
    i18n?.locale ?? 'en'
  );
  const tabular = role === 'money-row' ? { fontVariant: ['tabular-nums' as const] } : null;
  const classes = appTextStyles({ role, tone, align, class: className });

  return <RNText {...rest} className={classes} style={[metrics, tabular, style]} />;
}
