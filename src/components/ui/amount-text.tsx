import { View } from 'react-native';

import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import {
  formatNumber,
  getCurrencyLabel,
  isolateLtrRun,
  toDisplayAmount,
  useI18n,
} from '@/lib/i18n';

import { AppIcon, icon, type AppIconName } from './app-icon';
import { AppText, type AppTextRole, type AppTextTone } from './app-text';

export type AmountKind = 'income' | 'expense' | 'transfer' | 'neutral';

const KIND_META: Record<
  AmountKind,
  { tone: AppTextTone; sign: string; labelKey?: 'common.income' | 'common.expense' | 'common.transfer'; icon?: AppIconName }
> = {
  income: {
    tone: 'income',
    sign: '+',
    labelKey: 'common.income',
    icon: icon('arrow.up.right', 'north_east'),
  },
  expense: {
    tone: 'expense',
    sign: '−',
    labelKey: 'common.expense',
    icon: icon('arrow.down.left', 'south_west'),
  },
  transfer: {
    tone: 'transfer',
    sign: '',
    labelKey: 'common.transfer',
    icon: icon('arrow.left.arrow.right', 'swap_horiz'),
  },
  neutral: { tone: 'default', sign: '' },
};

export type AmountTextProps = {
  amount: number;
  kind?: AmountKind;
  /** Override the displayed text (already formatted via Intl). */
  formattedValue?: string;
  showUnit?: boolean;
  role?: AppTextRole;
  className?: string;
  accessibilityLabel?: string;
};

/**
 * Signed money display: sign + directional arrow + amount, never colour only.
 */
export function AmountText({
  amount,
  kind = 'neutral',
  formattedValue,
  showUnit = false,
  role = 'money-row',
  className,
  accessibilityLabel,
}: AmountTextProps) {
  const { locale, t, isRtl } = useI18n();
  const display = useOptionalAppearance()?.currencyDisplay ?? 'toman';
  const meta = KIND_META[kind];
  const absolute = Math.abs(amount);
  const formatted = formattedValue ?? formatNumber(toDisplayAmount(absolute, display), locale);
  const unit = showUnit ? getCurrencyLabel(locale, display) : '';
  const visible = `${meta.sign}${formatted}`;
  const displayed = isRtl ? isolateLtrRun(visible) : visible;
  const a11yLabel =
    accessibilityLabel ??
    `${meta.labelKey ? `${t(meta.labelKey)} ` : ''}${visible}${showUnit ? ` ${unit}` : ''}`;

  return (
    <View
      accessible
      accessibilityLabel={a11yLabel}
      className={['flex-row flex-wrap items-center gap-1', className]
        .filter(Boolean)
        .join(' ')}>
      {meta.icon ? (
        <AppIcon name={meta.icon} size={14} tone={meta.tone} mirrorInRtl />
      ) : null}
      <AppText
        role={role}
        tone={meta.tone}
        style={{ writingDirection: 'ltr' }}
        className="shrink"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.5}>
        {displayed}
      </AppText>
      {showUnit ? (
        <AppText role={role} tone="muted" numberOfLines={1}>
          {unit}
        </AppText>
      ) : null}
    </View>
  );
}
