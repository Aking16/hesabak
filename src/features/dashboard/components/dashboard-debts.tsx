import { router } from 'expo-router';
import { Fragment } from 'react';
import { View } from 'react-native';

import { IconTile, icon, type AppIconName } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { ListRow } from '@/components/ui/list';
import { EmptyState } from '@/components/ui/states';
import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import type { DashboardSummary } from '@/lib/finance/selectors';
import { useI18n } from '@/lib/i18n';

import {
  getDebtSummaryRows,
  type DebtSummaryRow,
} from '../helpers/dashboard-display';
import { DashboardSectionCard } from './dashboard-section-card';

export type DashboardDebtsProps = {
  debts: DashboardSummary['debts'];
};

const DEBT_ROW_ICON: Record<DebtSummaryRow['id'], AppIconName> = {
  payable: icon('arrow.down.left', 'south_west'),
  receivable: icon('arrow.up.right', 'north_east'),
};

const openDebtRules = () => {
  router.push({
    pathname: '/recurring',
    params: { kind: 'debt' },
  });
};

/**
 * Debts summary inside its own glass section card: remaining payable and
 * receivable from `debtsSummary`, each row linking to `/recurring` filtered to
 * debt rules, or a shared empty state inside the card.
 */
export function DashboardDebts({ debts }: DashboardDebtsProps) {
  const { t, locale } = useI18n();
  const currencyDisplay =
    useOptionalAppearance()?.currencyDisplay ?? 'toman';
  const rows = getDebtSummaryRows(debts, locale, currencyDisplay, t);

  return (
    <DashboardSectionCard
      testID="dashboard-debts"
      title={t('home.debts.title')}
      viewAllLabel={t('home.viewAll')}
      onViewAll={openDebtRules}
      viewAllTestID="dashboard-debts-view-all">
      {debts.hasOutstanding ? (
        <View testID="dashboard-debt-rows" className="-mx-5">
          {rows.map((row, index) => (
            <Fragment key={row.id}>
              {index > 0 ? (
                <View className="ms-4 h-px bg-hairline" />
              ) : null}
              <ListRow
                testID={row.testID}
                title={row.label}
                leading={
                  <IconTile
                    icon={DEBT_ROW_ICON[row.id]}
                    tone={row.id === 'payable' ? 'expense' : 'income'}
                    size="sm"
                    mirrorInRtl
                  />
                }
                trailing={
                  <AppText
                    role="money-row"
                    style={{ writingDirection: 'ltr' }}>
                    {row.formattedAmount}
                  </AppText>
                }
                showChevron
                onPress={openDebtRules}
                accessibilityLabel={row.accessibilityLabel}
              />
            </Fragment>
          ))}
        </View>
      ) : (
        <View testID="dashboard-debts-empty">
          <EmptyState
            compact
            icon={icon('banknote.fill', 'payments')}
            tone="primary"
            message={t('home.debts.noDebts')}
          />
        </View>
      )}
    </DashboardSectionCard>
  );
}
