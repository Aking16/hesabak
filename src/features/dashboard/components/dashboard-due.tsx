import { router } from 'expo-router';
import { Fragment, useState } from 'react';
import { View } from 'react-native';

import { SettlementSheet } from '@/components/ledger/settlement-sheet';
import { AmountText } from '@/components/ui/amount-text';
import { IconTile, icon, type AppIconName } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/states';
import { useOptionalAppearance } from '@/lib/appearance/appearance-context';
import type { DashboardDueItem } from '@/lib/finance/selectors';
import type {
  Account,
  Calendar,
  DateString,
  RecurringRule,
} from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

import { getDueRowDisplay } from '../helpers/dashboard-display';
import { DashboardSectionCard } from './dashboard-section-card';

export type DashboardDueProps = {
  items: readonly DashboardDueItem[];
  accounts: readonly Account[];
  today: DateString;
  calendar: Calendar;
  /** Called after the shared settlement sheet records a payment. */
  onSettled: () => void;
};

function dueKindIcon(kind: RecurringRule['kind']): AppIconName {
  switch (kind) {
    case 'bill':
      return icon('doc.text.fill', 'receipt_long');
    case 'subscription':
      return icon('arrow.triangle.2.circlepath', 'autorenew');
    case 'debt':
      return icon('banknote.fill', 'payments');
  }
}

/**
 * Due in the next 7 days inside its own glass section card: one row per
 * eligible recurring rule from the selector (ordered due date then createdAt),
 * with kind/direction, localized due/overdue date and day count, account,
 * LTR-isolated signed amount, and a 44-pt "Mark paid" button that opens the
 * shared settlement sheet.
 */
export function DashboardDue({
  items,
  accounts,
  today,
  calendar,
  onSettled,
}: DashboardDueProps) {
  const { t, locale } = useI18n();
  const currencyDisplay =
    useOptionalAppearance()?.currencyDisplay ?? 'toman';

  const [selectedRule, setSelectedRule] = useState<RecurringRule | null>(null);
  const [settlementVisible, setSettlementVisible] = useState(false);

  return (
    <>
      <DashboardSectionCard
        testID="dashboard-due"
        title={t('home.due.title')}
        viewAllLabel={t('home.viewAll')}
        onViewAll={() => {
          router.push('/recurring');
        }}
        viewAllTestID="dashboard-due-view-all">
        {items.length === 0 ? (
          <View testID="dashboard-due-empty">
            <EmptyState
              compact
              icon={icon('checkmark.circle.fill', 'check_circle')}
              tone="primary"
              message={t('home.due.empty')}
            />
          </View>
        ) : (
          <View testID="dashboard-due-rows" className="gap-1">
            {items.map((item, index) => {
              const { rule } = item;
              const display = getDueRowDisplay(
                item,
                accounts,
                today,
                calendar,
                locale,
                currencyDisplay,
                t
              );
              const tileTone =
                rule.direction === 'payable' ? 'expense' : 'income';
              return (
                <Fragment key={rule.id}>
                  {index > 0 ? (
                    <View className="h-px bg-hairline" />
                  ) : null}
                  <View
                    testID={`dashboard-due-row-${rule.id}`}
                    className="min-h-14 gap-3 py-3">
                    <View
                      testID={`dashboard-due-info-${rule.id}`}
                      accessible
                      accessibilityLabel={display.accessibilityLabel}
                      className="flex-row items-start gap-3">
                      <IconTile
                        icon={dueKindIcon(rule.kind)}
                        tone={tileTone}
                        size="md"
                      />
                      <View className="min-w-0 flex-1 gap-0.5">
                        <AppText role="row-title">{display.title}</AppText>
                        <AppText role="meta" tone="muted">
                          {display.metaLine}
                        </AppText>
                        <AppText
                          role="meta"
                          tone={display.overdue ? 'warning' : 'muted'}
                          testID={`dashboard-due-date-${rule.id}`}>
                          {display.dateLine}
                        </AppText>
                        <AppText role="meta" tone="muted">
                          {display.accountName}
                        </AppText>
                      </View>
                    </View>
                    <View className="flex-row flex-wrap items-center justify-between gap-3">
                      <Button
                        variant="secondary"
                        size="sm"
                        onPress={() => {
                          setSelectedRule(rule);
                          setSettlementVisible(true);
                        }}
                        testID={`dashboard-due-mark-paid-${rule.id}`}>
                        {t('home.due.markPaid')}
                      </Button>
                      <AmountText
                        amount={display.amount}
                        kind={display.amountKind}
                        className="shrink-0"
                      />
                    </View>
                  </View>
                </Fragment>
              );
            })}
          </View>
        )}
      </DashboardSectionCard>

      <SettlementSheet
        visible={settlementVisible && selectedRule !== null}
        rule={selectedRule}
        onDismiss={() => {
          setSettlementVisible(false);
        }}
        onSettled={onSettled}
      />
    </>
  );
}
