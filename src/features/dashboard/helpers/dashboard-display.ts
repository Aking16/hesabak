/**
 * Pure display mapping for the Home dashboard. Every visible string, icon,
 * status cue and spoken summary is composed here from the canonical selectors,
 * ledger data and shared i18n formatters.
 */

import {
  getCategoryDisplayName,
  getCategoryIconName,
} from '@/components/ledger/category-meta';
import { formatSignedAmount } from '@/components/ledger/transaction-display';
import type {
  TransactionRowMetaTone,
  TransactionRowTone,
} from '@/components/ledger/transaction-row';
import { icon, type AppIconName } from '@/components/ui/app-icon';
import type { ProgressBarTone } from '@/components/ui/progress-bar';
import { dateStringToJdn } from '@/lib/finance/calendar/jdn';
import type {
  BudgetStatus,
  DashboardBudgetRow,
  DashboardDueItem,
} from '@/lib/finance/selectors';
import type {
  Account,
  AccountType,
  Calendar,
  Category,
  DateString,
  Job,
  Transaction,
  TransferLegTransaction,
} from '@/lib/finance/types';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  toDisplayAmount,
  type Locale,
  type TranslationKey,
  type TranslationParams,
} from '@/lib/i18n';
import type { CurrencyDisplay } from '@/lib/settings/types';

export type DashboardTranslate = (
  key: TranslationKey,
  params?: TranslationParams
) => string;

export type DashboardBadgeTone =
  | 'default'
  | 'primary'
  | 'income'
  | 'expense'
  | 'warning'
  | 'transfer'
  | 'overBudget';

// ── Accounts ───────────────────────────────────────────────────────────────

export type AccountTypeMeta = {
  icon: AppIconName;
  labelKey: TranslationKey;
};

export const ACCOUNT_TYPE_META: Record<AccountType, AccountTypeMeta> = {
  cash: {
    icon: icon('banknote.fill', 'payments'),
    labelKey: 'accounts.type.cash',
  },
  bank: {
    icon: icon('building.columns.fill', 'account_balance'),
    labelKey: 'accounts.type.bank',
  },
  card: {
    icon: icon('creditcard.fill', 'credit_card'),
    labelKey: 'accounts.type.card',
  },
};

export function getAccountRowAccessibilityLabel(
  account: Pick<Account, 'name' | 'type'>,
  balance: number,
  locale: Locale,
  currencyDisplay: CurrencyDisplay,
  t: DashboardTranslate
): string {
  const meta = ACCOUNT_TYPE_META[account.type];
  const formatted = formatCurrency(Math.abs(balance), locale, currencyDisplay);
  const balanceLabel =
    balance < 0
      ? `${t('accounts.negativeBalance')} \u2212${formatted}`
      : formatted;
  const separator = locale === 'fa' ? '، ' : ', ';
  return [account.name, t(meta.labelKey), balanceLabel].join(separator);
}

// ── Budgets ────────────────────────────────────────────────────────────────

export type BudgetStatusMeta = {
  labelKey: TranslationKey;
  badgeTone: DashboardBadgeTone;
  icon: AppIconName;
  progressTone: ProgressBarTone;
};

export const BUDGET_STATUS_META: Record<BudgetStatus, BudgetStatusMeta> = {
  ok: {
    labelKey: 'home.budgets.status.ok',
    badgeTone: 'income',
    icon: icon('checkmark.circle.fill', 'check_circle'),
    progressTone: 'primary',
  },
  'at-limit': {
    labelKey: 'home.budgets.status.atLimit',
    badgeTone: 'warning',
    icon: icon('exclamationmark.circle.fill', 'error'),
    progressTone: 'warning',
  },
  'over-budget': {
    labelKey: 'home.budgets.status.overBudget',
    badgeTone: 'overBudget',
    icon: icon('exclamationmark.triangle.fill', 'warning'),
    progressTone: 'expense',
  },
};

export type BudgetRowDisplay = {
  label: string;
  icon: AppIconName;
  statusLabel: string;
  badgeTone: DashboardBadgeTone;
  statusIcon: AppIconName;
  progressTone: ProgressBarTone;
  spentOfLimit: string;
  remainingLabel: string;
  remainingTone: 'muted' | 'expense';
  progressAccessibilityLabel: string;
  accessibilityLabel: string;
};

export function getBudgetRowDisplay(
  row: DashboardBudgetRow,
  categories: readonly Category[],
  locale: Locale,
  currencyDisplay: CurrencyDisplay,
  t: DashboardTranslate
): BudgetRowDisplay {
  const { budget } = row;
  const category =
    budget.scope === 'category' && budget.categoryId !== null
      ? categories.find((item) => item.id === budget.categoryId) ?? null
      : null;
  const categoryName = category ? getCategoryDisplayName(category, t) : '';
  const label =
    budget.scope === 'overall'
      ? t('home.budgets.overallLabel')
      : categoryName || t('home.budgets.categoryFallback');
  const budgetIcon =
    budget.scope === 'overall'
      ? icon('chart.pie.fill', 'pie_chart')
      : getCategoryIconName(category ? category.icon : 'other');
  const status = BUDGET_STATUS_META[row.status];
  const statusLabel = t(status.labelKey);
  const spent = formatCurrency(row.spent, locale, currencyDisplay);
  const limit = formatCurrency(row.budget.amount, locale, currencyDisplay);
  const spentOfLimit = t('home.budgets.spentOfLimit', { spent, limit });
  const remainingLabel =
    row.remaining >= 0
      ? t('home.budgets.remaining', {
          amount: formatCurrency(row.remaining, locale, currencyDisplay),
        })
      : t('home.budgets.overspent', {
          amount: formatCurrency(-row.remaining, locale, currencyDisplay),
        });
  const progressAccessibilityLabel = t('home.budgets.progressA11y', {
    name: label,
    spent,
    limit,
    status: statusLabel,
  });
  const separator = locale === 'fa' ? '، ' : ', ';

  return {
    label,
    icon: budgetIcon,
    statusLabel,
    badgeTone: status.badgeTone,
    statusIcon: status.icon,
    progressTone: status.progressTone,
    spentOfLimit,
    remainingLabel,
    remainingTone: row.remaining < 0 ? 'expense' : 'muted',
    progressAccessibilityLabel,
    accessibilityLabel: [label, spentOfLimit, remainingLabel, statusLabel].join(
      separator
    ),
  };
}

// ── Due next 7 days ────────────────────────────────────────────────────────

export type DueRowDisplay = {
  title: string;
  metaLine: string;
  dateLine: string;
  overdue: boolean;
  accountName: string;
  amount: number;
  amountKind: 'income' | 'expense';
  accessibilityLabel: string;
};

export function getDueRowDisplay(
  item: DashboardDueItem,
  accounts: readonly Account[],
  today: DateString,
  calendar: Calendar,
  locale: Locale,
  currencyDisplay: CurrencyDisplay,
  t: DashboardTranslate
): DueRowDisplay {
  const { rule } = item;
  const amount =
    rule.kind === 'debt' ? (item.remainingPrincipal ?? 0) : rule.amount;
  const amountKind: 'income' | 'expense' =
    rule.direction === 'payable' ? 'expense' : 'income';
  const kindLabel = t(
    rule.kind === 'bill'
      ? 'home.due.kind.bill'
      : rule.kind === 'subscription'
        ? 'home.due.kind.subscription'
        : 'home.due.kind.debt'
  );
  const directionLabel = t(
    rule.direction === 'payable'
      ? 'home.due.direction.payable'
      : 'home.due.direction.receivable'
  );
  const dateLabel = formatDate(rule.currentDueDate, locale, calendar, {
    dateStyle: 'medium',
  });
  const dayDelta =
    dateStringToJdn(rule.currentDueDate) - dateStringToJdn(today);
  const overdue = dayDelta < 0;
  const dayLabel =
    dayDelta < 0
      ? t('home.due.overdue', { days: formatNumber(-dayDelta, locale) })
      : dayDelta === 0
        ? t('home.due.today')
        : t('home.due.inDays', { days: formatNumber(dayDelta, locale) });
  const account = accounts.find((item) => item.id === rule.accountId) ?? null;
  const accountName = account?.name.trim() || t('home.due.unknownAccount');
  const separator = locale === 'fa' ? '، ' : ' · ';
  const metaLine = `${kindLabel}${separator}${directionLabel}`;
  const dateLine = `${dateLabel}${separator}${dayLabel}`;
  const signedAmountLabel = formatSignedAmount(
    amount,
    amountKind,
    locale,
    currencyDisplay
  );
  const listSeparator = locale === 'fa' ? '، ' : ', ';

  return {
    title: rule.title,
    metaLine,
    dateLine,
    overdue,
    accountName,
    amount,
    amountKind,
    accessibilityLabel: [
      rule.title,
      metaLine,
      dateLine,
      accountName,
      signedAmountLabel,
    ].join(listSeparator),
  };
}

// ── Debts summary ──────────────────────────────────────────────────────────

export type DebtSummaryRow = {
  id: 'payable' | 'receivable';
  label: string;
  formattedAmount: string;
  accessibilityLabel: string;
  testID: string;
};

export function getDebtSummaryRows(
  debts: { payableRemaining: number; receivableRemaining: number },
  locale: Locale,
  currencyDisplay: CurrencyDisplay,
  t: DashboardTranslate
): DebtSummaryRow[] {
  const separator = locale === 'fa' ? '، ' : ', ';

  function buildRow(
    id: DebtSummaryRow['id'],
    labelKey: TranslationKey,
    amount: number,
    testID: string
  ): DebtSummaryRow {
    const label = t(labelKey);
    const formattedAmount = formatCurrency(amount, locale, currencyDisplay);
    return {
      id,
      label,
      formattedAmount,
      accessibilityLabel: [label, formattedAmount].join(separator),
      testID,
    };
  }

  return [
    buildRow(
      'payable',
      'home.due.direction.payable',
      debts.payableRemaining,
      'dashboard-debt-payable'
    ),
    buildRow(
      'receivable',
      'home.due.direction.receivable',
      debts.receivableRemaining,
      'dashboard-debt-receivable'
    ),
  ];
}

// ── Recent transactions (all types) ────────────────────────────────────────

const TRANSFER_ICON = icon('arrow.left.arrow.right', 'swap_horiz');
const ADJUSTMENT_ICON = icon('plusminus', 'tune');
const ARCHIVED_ICON = icon('archivebox.fill', 'inventory_2');
const SOURCE_ICON = icon('tag.fill', 'sell');

export type DashboardTransactionRowDisplay = {
  title: string;
  subtitle?: string;
  categoryIcon: AppIconName;
  categoryTone: TransactionRowTone;
  amount: number;
  amountKind: 'income' | 'expense' | 'transfer';
  metaLabel?: string;
  metaTone?: TransactionRowMetaTone;
  metaIcon?: AppIconName;
  archived: boolean;
  accessibilityLabel: string;
};

function findCategory(
  categories: readonly Category[],
  id: string | null
): Category | null {
  if (id === null) return null;
  return categories.find((category) => category.id === id) ?? null;
}

function findTransferSibling(
  transactions: readonly Transaction[],
  transaction: TransferLegTransaction
): TransferLegTransaction | null {
  const legs = transactions.filter(
    (item): item is TransferLegTransaction =>
      item.type === 'transfer' &&
      item.id !== transaction.id &&
      item.transferId === transaction.transferId
  );
  return (
    legs.find((item) => item.direction !== transaction.direction) ??
    legs[0] ??
    null
  );
}

function joinSubtitle(parts: readonly (string | undefined)[]): string | undefined {
  const value = parts.filter((part): part is string => Boolean(part)).join(' · ');
  return value || undefined;
}

function jobSourceKey(
  transaction: Transaction,
  jobs: readonly Job[]
): TranslationKey | null {
  if (transaction.type !== 'income') return null;

  if (transaction.jobId !== null) {
    const job = jobs.find((item) => item.id === transaction.jobId);
    if (job) {
      switch (job.kind) {
        case 'hourly':
          return 'transactions.source.hourly';
        case 'project':
          return 'transactions.source.project';
        case 'weekly':
        case 'monthly':
          return 'transactions.source.salary';
      }
    }
    return transaction.hourLogId !== null
      ? 'transactions.source.hourly'
      : 'transactions.source.salary';
  }

  if (transaction.hourLogId !== null) return 'transactions.source.hourly';
  if (transaction.periodKey !== null) return 'transactions.source.salary';
  return null;
}

/**
 * Maps one recent transaction (expense, income, transfer leg, debt payment or
 * adjustment) to the shared `TransactionRow` props. Transfer legs pair with
 * their sibling account and use the transfer amount cue; debt payments show
 * the principal/interest split; adjustments carry a signed amount cue.
 */
export function getDashboardTransactionDisplay(
  data: {
    accounts: readonly Account[];
    categories: readonly Category[];
    transactions: readonly Transaction[];
    jobs?: readonly Job[];
  },
  transaction: Transaction,
  locale: Locale,
  currencyDisplay: CurrencyDisplay,
  t: DashboardTranslate
): DashboardTransactionRowDisplay {
  const categoryId =
    transaction.type === 'expense' ||
    transaction.type === 'income' ||
    transaction.type === 'debt_payment'
      ? transaction.categoryId
      : null;
  const category = findCategory(data.categories, categoryId);
  const account =
    data.accounts.find((item) => item.id === transaction.accountId) ?? null;
  const archived = Boolean(category?.archived || account?.archived);
  const accountName = account?.name.trim() ?? '';
  const note = transaction.note?.trim() ?? '';
  const categoryTitle = category ? getCategoryDisplayName(category, t) : '';

  let title: string;
  let categoryIcon: AppIconName;
  let categoryTone: TransactionRowTone;
  let amount: number;
  let amountKind: 'income' | 'expense' | 'transfer';
  let signedAmountKind: 'income' | 'expense' | 'transfer' | 'neutral';
  let subtitle: string | undefined;
  let metaKey: TranslationKey | null = null;

  switch (transaction.type) {
    case 'expense': {
      title = categoryTitle || t('common.expense');
      categoryIcon = getCategoryIconName(category ? category.icon : 'other');
      categoryTone = 'expense';
      amount = transaction.amount;
      amountKind = 'expense';
      signedAmountKind = 'expense';
      subtitle = joinSubtitle([accountName, note]);
      metaKey = transaction.recurringId !== null ? 'transactions.source.recurring' : null;
      break;
    }
    case 'income': {
      title = categoryTitle || t('common.income');
      categoryIcon = getCategoryIconName(category ? category.icon : 'other');
      categoryTone = 'income';
      amount = transaction.amount;
      amountKind = 'income';
      signedAmountKind = 'income';
      subtitle = joinSubtitle([accountName, note]);
      metaKey =
        transaction.recurringId !== null
          ? 'transactions.source.recurring'
          : jobSourceKey(transaction, data.jobs ?? []);
      break;
    }
    case 'transfer': {
      title = t('common.transfer');
      categoryIcon = TRANSFER_ICON;
      categoryTone = 'primary';
      amount = transaction.amount;
      amountKind = 'transfer';
      signedAmountKind = 'transfer';
      const sibling = findTransferSibling(data.transactions, transaction);
      const siblingAccount = sibling
        ? data.accounts.find((item) => item.id === sibling.accountId) ?? null
        : null;
      const siblingName = siblingAccount?.name.trim() ?? '';
      const between =
        accountName && siblingName
          ? t('home.recent.transferBetween', {
              from: transaction.direction === 'out' ? accountName : siblingName,
              to: transaction.direction === 'in' ? accountName : siblingName,
            })
          : undefined;
      subtitle = between
        ? joinSubtitle([between, note])
        : joinSubtitle([accountName, note]);
      break;
    }
    case 'debt_payment': {
      const payable = transaction.direction === 'payable';
      title =
        categoryTitle ||
        t(
          payable
            ? 'accounts.history.debtPayable'
            : 'accounts.history.debtReceivable'
        );
      categoryIcon = getCategoryIconName(category ? category.icon : 'bills');
      categoryTone = payable ? 'expense' : 'income';
      amount = transaction.principal + transaction.interest;
      amountKind = payable ? 'expense' : 'income';
      signedAmountKind = amountKind;
      const detail = t('transactions.row.debtSplit', {
        principal: formatNumber(
          toDisplayAmount(transaction.principal, currencyDisplay),
          locale
        ),
        interest: formatNumber(
          toDisplayAmount(transaction.interest, currencyDisplay),
          locale
        ),
      });
      subtitle = joinSubtitle([accountName, detail]);
      metaKey = 'transactions.source.recurring';
      break;
    }
    case 'adjustment': {
      title = t('accounts.history.adjustment');
      categoryIcon = ADJUSTMENT_ICON;
      categoryTone = 'neutral';
      amount = transaction.amount;
      amountKind = transaction.amount < 0 ? 'expense' : 'income';
      signedAmountKind =
        transaction.amount < 0
          ? 'expense'
          : transaction.amount > 0
            ? 'income'
            : 'neutral';
      subtitle = joinSubtitle([accountName, note]);
      break;
    }
  }

  let metaLabel: string | undefined;
  let metaTone: TransactionRowMetaTone | undefined;
  let metaIcon: AppIconName | undefined;
  if (archived) {
    metaLabel = t('categories.archivedBadge');
    metaTone = 'warning';
    metaIcon = ARCHIVED_ICON;
  } else if (metaKey) {
    metaLabel = t(metaKey);
    metaTone = 'default';
    metaIcon = SOURCE_ICON;
  }

  const signedAmount = formatSignedAmount(
    amount,
    signedAmountKind,
    locale,
    currencyDisplay
  );
  const separator = locale === 'fa' ? '، ' : ', ';
  const accessibilityLabel = [title, subtitle, metaLabel, signedAmount]
    .filter((part): part is string => Boolean(part))
    .join(separator);

  return {
    title,
    subtitle,
    categoryIcon,
    categoryTone,
    amount,
    amountKind,
    metaLabel,
    metaTone,
    metaIcon,
    archived,
    accessibilityLabel,
  };
}
