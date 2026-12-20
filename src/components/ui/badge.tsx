import { View } from 'react-native';
import { tv, type VariantProps } from 'tailwind-variants';

import { AppIcon, type AppIconName } from './app-icon';
import { AppText, type AppTextTone } from './app-text';

const badgeStyles = tv({
  base: 'flex-row items-center gap-1 self-start rounded-pill px-2 py-0.5',
  variants: {
    tone: {
      default: 'bg-surface-sunken',
      primary: 'bg-primary-soft',
      income: 'bg-income-soft',
      expense: 'bg-expense-soft',
      warning: 'bg-warning-soft',
      transfer: 'bg-surface-sunken',
      overBudget: 'bg-expense-soft',
    },
  },
  defaultVariants: { tone: 'default' },
});

type BadgeTone = NonNullable<VariantProps<typeof badgeStyles>['tone']>;

const BADGE_TEXT_TONE: Record<BadgeTone, AppTextTone> = {
  default: 'muted',
  primary: 'primary',
  income: 'income',
  expense: 'expense',
  warning: 'warning',
  transfer: 'transfer',
  overBudget: 'overBudget',
};

export type BadgeProps = {
  label: string;
  tone?: BadgeTone;
  icon?: AppIconName;
  className?: string;
};

export function Badge({ label, tone = 'default', icon, className }: BadgeProps) {
  return (
    <View className={badgeStyles({ tone, class: className })}>
      {icon ? <AppIcon name={icon} size={12} tone={BADGE_TEXT_TONE[tone]} /> : null}
      <AppText role="caption" tone={BADGE_TEXT_TONE[tone]}>
        {label}
      </AppText>
    </View>
  );
}
