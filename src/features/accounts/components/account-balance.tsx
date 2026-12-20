import { View } from 'react-native';

import { AppIcon, icon, type AppIconName } from '@/components/ui/app-icon';
import { AppText, type AppTextRole } from '@/components/ui/app-text';
import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import {
  formatNumber,
  getCurrencyLabel,
  toDisplayAmount,
  useI18n,
} from '@/lib/i18n';

const NEGATIVE_BALANCE_ICON: AppIconName = icon(
  'exclamationmark.triangle.fill',
  'warning'
);

export type AccountBalanceDisplayProps = {
  amount: number;
  showUnit?: boolean;
  role?: AppTextRole;
  align?: 'start' | 'end';
  testID?: string;
  className?: string;
};

/**
 * Signed balance display. Negative balances show a signed numeric value, the
 * translated "Negative balance" marker, and a warning icon — never colour alone.
 */
export function AccountBalanceDisplay({
  amount,
  showUnit = true,
  role = 'money-row',
  align = 'end',
  testID,
  className,
}: AccountBalanceDisplayProps) {
  const { locale, t } = useI18n();
  const display = useOptionalAppearance()?.currencyDisplay ?? 'toman';
  const negative = amount < 0;
  const formatted = formatNumber(
    toDisplayAmount(Math.abs(amount), display),
    locale
  );
  const unit = showUnit ? getCurrencyLabel(locale, display) : '';
  const sign = negative ? '−' : '';
  const accessibleText = negative
    ? `${t('accounts.negativeBalance')} ${sign}${formatted}${showUnit ? ` ${unit}` : ''}`
    : `${formatted}${showUnit ? ` ${unit}` : ''}`;

  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={accessibleText}
      className={[
        'gap-0.5',
        align === 'start' ? 'items-start' : 'items-end',
        className,
      ]
        .filter(Boolean)
        .join(' ')}>
      <View
        className={[
          'flex-row flex-wrap items-center gap-1',
          align === 'start' ? 'justify-start' : 'justify-end',
        ].join(' ')}>
        {negative ? (
          <AppIcon
            name={NEGATIVE_BALANCE_ICON}
            size={14}
            tone="warning"
            testID={testID ? `${testID}-warning-icon` : undefined}
          />
        ) : null}
        <AppText role={role} tone={negative ? 'warning' : 'default'}>
          {sign}
          {formatted}
          {showUnit ? (
            <AppText role={role} tone="muted">
              {` ${unit}`}
            </AppText>
          ) : null}
        </AppText>
      </View>
      {negative ? (
        <AppText
          role="caption"
          tone="warning"
          testID={testID ? `${testID}-negative-marker` : undefined}>
          {t('accounts.negativeBalance')}
        </AppText>
      ) : null}
    </View>
  );
}
