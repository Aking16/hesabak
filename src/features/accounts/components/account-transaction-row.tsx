import { View } from 'react-native';

import { AmountText } from '@/components/ui/amount-text';
import { icon } from '@/components/ui/app-icon';
import { Badge } from '@/components/ui/badge';
import { ListRow } from '@/components/ui/list';
import type { AccountHistoryEntry } from '@/features/accounts/hooks/use-account-detail';
import type { Transaction } from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';

const ARCHIVED_CATEGORY_ICON = icon('archivebox.fill', 'inventory_2');

function transactionTitleKey(transaction: Transaction): TranslationKey | null {
  switch (transaction.type) {
    case 'expense':
      return 'common.expense';
    case 'income':
      return 'common.income';
    case 'transfer':
      return transaction.direction === 'in'
        ? 'accounts.history.transferIn'
        : 'accounts.history.transferOut';
    case 'debt_payment':
      return transaction.direction === 'payable'
        ? 'accounts.history.debtPayable'
        : 'accounts.history.debtReceivable';
    case 'adjustment':
      return 'accounts.history.adjustment';
  }
}

function getAmountKind(
  transaction: Transaction
): 'income' | 'expense' | 'transfer' {
  switch (transaction.type) {
    case 'expense':
      return 'expense';
    case 'income':
      return 'income';
    case 'transfer':
      return 'transfer';
    case 'debt_payment':
      return transaction.direction === 'receivable' ? 'income' : 'expense';
    case 'adjustment':
      return transaction.amount < 0 ? 'expense' : 'income';
  }
}

function getAmountValue(transaction: Transaction): number {
  switch (transaction.type) {
    case 'debt_payment':
      return transaction.principal + transaction.interest;
    case 'adjustment':
      return Math.abs(transaction.amount);
    default:
      return transaction.amount;
  }
}

export type AccountTransactionRowProps = {
  entry: AccountHistoryEntry;
};

export function AccountTransactionRow({ entry }: AccountTransactionRowProps) {
  const { t } = useI18n();
  const { transaction, categoryLabel, categoryArchived } = entry;
  const defaultKey = transactionTitleKey(transaction);
  const title =
    (transaction.type === 'expense' || transaction.type === 'income') &&
    categoryLabel
      ? categoryLabel
      : defaultKey
        ? t(defaultKey)
        : '';

  return (
    <ListRow
      testID={`account-transaction-${transaction.id}`}
      title={title}
      subtitle={transaction.note ?? undefined}
      trailing={
        <View className="items-end gap-1">
          <AmountText
            amount={getAmountValue(transaction)}
            kind={getAmountKind(transaction)}
          />
          {categoryArchived ? (
            <Badge
              label={t('categories.archivedBadge')}
              tone="warning"
              icon={ARCHIVED_CATEGORY_ICON}
            />
          ) : null}
        </View>
      }
    />
  );
}
