import { View } from 'react-native';

import { AppIcon, icon, type AppIconName } from '@/components/ui/app-icon';
import { AppText, type AppTextRole } from '@/components/ui/app-text';
import { useTheme } from '@/hooks/use-theme';
import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import {
  formatNumber,
  getCurrencyLabel,
  isolateLtrRun,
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
  /** `hero` renders the focal total-balance treatment (40pt, primary ink). */
  emphasis?: 'default' | 'hero';
  align?: 'start' | 'end';
  testID?: string;
  className?: string;
};

/**
 * Signed balance display. Negative balances show a signed numeric value, the
 * translated "Negative balance" marker, and a warning icon — never colour alone.
 * Numeric runs are LTR-isolated so signs stay attached inside RTL layouts.
 */
export function AccountBalanceDisplay({
  amount,
  showUnit = true,
  role = 'money-row',
  emphasis = 'default',
  align = 'end',
  testID,
  className,
}: AccountBalanceDisplayProps) {
  const { locale, t, isRtl } = useI18n();
  const colors = useTheme();
  const display = useOptionalAppearance()?.currencyDisplay ?? 'toman';
  const negative = amount < 0;
  const isHero = emphasis === 'hero';
  const amountRole: AppTextRole = isHero ? 'hero' : role;
  const unitRole: AppTextRole = isHero ? 'hero-unit' : role;
  const formatted = formatNumber(
    toDisplayAmount(Math.abs(amount), display),
    locale
  );
  const unit = showUnit ? getCurrencyLabel(locale, display) : '';
  const sign = negative ? '−' : '';
  const visibleAmount = `${sign}${formatted}`;
  const displayedAmount = isRtl ? isolateLtrRun(visibleAmount) : visibleAmount;
  const accessibleText = negative
    ? `${t('accounts.negativeBalance')} ${visibleAmount}${showUnit ? ` ${unit}` : ''}`
    : `${visibleAmount}${showUnit ? ` ${unit}` : ''}`;
  const amountTone = negative ? 'warning' : isHero ? 'primary' : 'default';
  const amountStyle = isHero
    ? {
        writingDirection: 'ltr' as const,
        textShadowColor: colors.scrim,
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 10,
      }
    : { writingDirection: 'ltr' as const };

  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={accessibleText}
      className={[
        'max-w-full gap-0.5',
        align === 'start' ? 'items-start' : 'items-end',
        className,
      ]
        .filter(Boolean)
        .join(' ')}>
      <View
        className={[
          'max-w-full flex-row flex-wrap items-center gap-1',
          align === 'start' ? 'justify-start' : 'justify-end',
        ].join(' ')}>
        {negative ? (
          <AppIcon
            name={NEGATIVE_BALANCE_ICON}
            size={isHero ? 20 : 14}
            tone="warning"
            testID={testID ? `${testID}-warning-icon` : undefined}
          />
        ) : null}
        <AppText
          role={amountRole}
          tone={amountTone}
          style={amountStyle}
          className="shrink"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.5}>
          {displayedAmount}
        </AppText>
        {showUnit ? (
          <AppText role={unitRole} tone="muted" numberOfLines={1}>
            {unit}
          </AppText>
        ) : null}
      </View>
      {negative ? (
        <AppText
          role={isHero ? 'meta' : 'caption'}
          tone="warning"
          testID={testID ? `${testID}-negative-marker` : undefined}>
          {t('accounts.negativeBalance')}
        </AppText>
      ) : null}
    </View>
  );
}
