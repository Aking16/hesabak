import { View } from 'react-native';

import {
  formatNumber,
  getCurrencyLabel,
  toDisplayAmount,
  useOptionalI18n,
} from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/types';
import { defaultCalendarForLanguage, defaultDigitsForLanguage } from '@/lib/settings/types';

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
  /** Override the active currency display for this amount only. */
  currencyDisplay?: 'toman' | 'rial';
  testID?: string;
};

/**
 * Signed money display: sign + directional arrow + amount, never colour only.
 * The amount itself keeps tabular figures and LTR numeric direction; the unit
 * (Toman/Rial) is a separate anchored text node so Persian bidi never
 * reorders the currency label into the digits.
 */
export function AmountText({
  amount,
  kind = 'neutral',
  formattedValue,
  showUnit = false,
  role = 'money-row',
  className,
  accessibilityLabel,
  currencyDisplay,
  testID,
}: AmountTextProps) {
  const i18n = useOptionalI18n();
  const locale: Locale = i18n?.locale ?? 'en';
  const digits = i18n?.digits ?? defaultDigitsForLanguage(locale);
  const display = currencyDisplay ?? i18n?.currencyDisplay ?? 'toman';
  const calendar = i18n?.calendar ?? defaultCalendarForLanguage(locale);
  void calendar;
  const t = i18n?.t;
  const meta = KIND_META[kind];
  const absolute = Math.abs(amount);
  const formatted =
    formattedValue ?? formatNumber(toDisplayAmount(absolute, display), locale, digits);
  const unit = getCurrencyLabel(locale, display);
  const visible = `${meta.sign}${formatted}`;
  const fallbackLabel = meta.labelKey
    ? locale === 'fa'
      ? meta.labelKey === 'common.income'
        ? 'درآمد'
        : meta.labelKey === 'common.expense'
          ? 'هزینه'
          : 'انتقال'
      : meta.labelKey === 'common.income'
        ? 'Income'
        : meta.labelKey === 'common.expense'
          ? 'Expense'
          : 'Transfer'
    : '';
  const spokenKind = t && meta.labelKey ? t(meta.labelKey) : fallbackLabel;
  const a11yLabel =
    accessibilityLabel ??
    `${spokenKind ? `${spokenKind} ` : ''}${visible}${showUnit ? ` ${unit}` : ''}`;

  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={a11yLabel}
      className={['flex-row items-center gap-1', className].filter(Boolean).join(' ')}>
      {meta.icon ? <AppIcon name={meta.icon} size={14} tone={meta.tone} /> : null}
      <AppText
        role={role}
        tone={meta.tone}
        tabular
        style={{ writingDirection: 'ltr' }}>
        {visible}
      </AppText>
      {showUnit ? (
        <AppText role="caption" tone="muted" style={{ writingDirection: locale === 'fa' ? 'rtl' : 'ltr' }}>
          {unit}
        </AppText>
      ) : null}
    </View>
  );
}
