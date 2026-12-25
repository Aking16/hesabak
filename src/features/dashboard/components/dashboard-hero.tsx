import { router } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, View } from 'react-native';

import { AccountBalanceDisplay } from '@/components/ledger/account-balance';
import { IconTile, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/states';
import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import type { DashboardAccountBalance } from '@/lib/finance/selectors';
import { useI18n } from '@/lib/i18n';

import {
  ACCOUNT_TYPE_META,
  getAccountRowAccessibilityLabel,
} from '../helpers/dashboard-display';

export type DashboardHeroProps = {
  totalBalance: number;
  accounts: readonly DashboardAccountBalance[];
};

/**
 * Band 1 — total balance across active accounts in the focal hero card,
 * followed by the glass active-account card with hairline separators and
 * 56-pt rows. Archived accounts are excluded upstream by the selector.
 */
export function DashboardHero({ totalBalance, accounts }: DashboardHeroProps) {
  const { t, locale } = useI18n();
  const appearance = useOptionalAppearance();
  const currencyDisplay = appearance?.currencyDisplay ?? 'toman';
  const stacked = appearance?.fontScale === 'large';

  return (
    <View testID="dashboard-hero" className="gap-3">
      <Card
        size="hero"
        testID="dashboard-total-card"
        className="mx-4 gap-1.5">
        <AppText role="meta" tone="muted">
          {t('accounts.totalBalance')}
        </AppText>
        <AccountBalanceDisplay
          amount={totalBalance}
          emphasis="hero"
          showUnit
          align="start"
          testID="dashboard-total-balance"
        />
      </Card>

      {accounts.length === 0 ? (
        <Card testID="dashboard-hero-empty-accounts" className="mx-4 gap-0">
          <EmptyState
            compact
            icon={icon('banknote.fill', 'payments')}
            tone="primary"
            message={t('home.hero.noAccounts')}
            actionLabel={t('accounts.add')}
            onAction={() => {
              router.push('/accounts');
            }}
            actionTestID="dashboard-add-account"
          />
        </Card>
      ) : (
        <Card
          size="plain"
          testID="dashboard-accounts"
          className="mx-4 gap-0">
          {accounts.map(({ account, balance }, index) => {
            const meta = ACCOUNT_TYPE_META[account.type];
            return (
              <Fragment key={account.id}>
                {index > 0 ? <View className="ms-5 h-px bg-hairline" /> : null}
                <Pressable
                  testID={`dashboard-account-row-${account.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={getAccountRowAccessibilityLabel(
                    account,
                    balance,
                    locale,
                    currencyDisplay,
                    t
                  )}
                  onPress={() => {
                    router.push({
                      pathname: '/accounts/[id]',
                      params: { id: account.id },
                    });
                  }}
                  className={[
                    'px-5 py-3 active:bg-glass-raised',
                    stacked ? 'gap-2' : 'min-h-14 flex-row items-center gap-3',
                  ].join(' ')}>
                  <View
                    className={[
                      'flex-row items-center gap-3',
                      stacked ? undefined : 'min-w-0 flex-1',
                    ]
                      .filter(Boolean)
                      .join(' ')}>
                    <IconTile icon={meta.icon} tone="primary" size="md" />
                    <View className="min-w-0 flex-1 gap-0.5">
                      <AppText role="row-title" numberOfLines={2}>
                        {account.name}
                      </AppText>
                      <AppText role="meta" tone="muted">
                        {t(meta.labelKey)}
                      </AppText>
                    </View>
                  </View>
                  <View
                    className={
                      stacked
                        ? 'items-start'
                        : 'max-w-[55%] shrink-0 items-end'
                    }>
                    <AccountBalanceDisplay
                      amount={balance}
                      showUnit
                      role="money-row"
                      align={stacked ? 'start' : 'end'}
                      testID={`dashboard-account-balance-${account.id}`}
                    />
                  </View>
                </Pressable>
              </Fragment>
            );
          })}
        </Card>
      )}
    </View>
  );
}
