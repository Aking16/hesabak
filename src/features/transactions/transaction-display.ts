/**
 * Pure display mapping for the Expenses/Incomes lists. Every visible string,
 * icon, archive/source marker, signed amount and spoken summary is composed
 * here from the canonical ledger and shared i18n formatters.
 */

import {
  icon,
  type AppIconName,
} from '@/components/ui/app-icon';
import type {
  TransactionRowMetaTone,
  TransactionRowTone,
} from '@/features/transactions/components/transaction-row';
import {
  getCategoryDisplayName,
  getCategoryIconName,
} from '@/features/categories/components/category-meta';
import {
  addPeriods,
  endOfPeriod,
  startOfPeriod,
} from '@/lib/finance/calendar';
import type {
  Account,
  Calendar,
  Category,
  DateString,
  Job,
  LedgerData,
  Transaction,
} from '@/lib/finance/types';
import type {
  TransactionListItem,
  TransactionListKind,
} from '@/lib/finance/selectors';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  toDisplayAmount,
} from '@/lib/i18n';
import type {
  Locale,
  TranslationKey,
  TranslationParams,
} from '@/lib/i18n';
import type { CurrencyDisplay, DigitStyle } from '@/lib/settings/types';

export type TransactionListPeriod = 'day' | 'week' | 'month';

export type TranslateFn = (
  key: TranslationKey,
  params?: TranslationParams
) => string;

export type TransactionRowDisplay = {
  title: string;
  subtitle?: string;
  categoryIcon: AppIconName;
  categoryTone: Extract<TransactionRowTone, 'income' | 'expense'>;
  amount: number;
  amountKind: 'income' | 'expense';
  metaLabel?: string;
  metaTone?: TransactionRowMetaTone;
  metaIcon?: AppIconName;
  archived: boolean;
  accessibilityLabel: string;
};

const INTL_LOCALE: Record<Locale, string> = {
  fa: 'fa-IR',
  en: 'en-US',
};

const CALENDAR_EXTENSION: Record<Calendar, string> = {
  jalali: 'persian',
  gregorian: 'gregory',
};

const DIGIT_EXTENSION: Record<DigitStyle, string> = {
  latin: 'latn',
  persian: 'arabext',
};

const ARCHIVED_ICON = icon('archivebox.fill', 'inventory_2');
const SOURCE_ICON = icon('tag.fill', 'sell');

function toLocalNoon(date: DateString): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

/** Signed display amount in the active locale, currency unit and digits. */
export function formatSignedAmount(
  amount: number,
  kind: 'income' | 'expense' | 'transfer' | 'neutral',
  locale: Locale,
  currencyDisplay: CurrencyDisplay = 'toman',
  digits?: DigitStyle
): string {
  const sign =
    kind === 'income' ? '+' : kind === 'expense' ? '−' : '';
  return `${sign}${formatCurrency(
    Math.abs(amount),
    locale,
    currencyDisplay,
    digits
  )}`;
}

/**
 * Period header label: month + year, a medium week start–end range, or
 * Today / the localized long date for day view.
 */
export function formatPeriodLabel(
  anchorDate: DateString,
  period: TransactionListPeriod,
  calendar: Calendar,
  locale: Locale,
  t: TranslateFn,
  today: DateString,
  digits?: DigitStyle
): string {
  if (period === 'day') {
    if (anchorDate === today) return t('common.today');
    return formatDate(anchorDate, locale, calendar, {
      dateStyle: 'long',
      digits,
    });
  }

  if (period === 'week') {
    const start = startOfPeriod(anchorDate, period, calendar);
    const end = endOfPeriod(anchorDate, period, calendar);
    const startLabel = formatDate(start, locale, calendar, {
      dateStyle: 'medium',
      digits,
    });
    const endLabel = formatDate(end, locale, calendar, {
      dateStyle: 'medium',
      digits,
    });
    return `${startLabel} – ${endLabel}`;
  }

  const digitExtension = digits
    ? `-nu-${DIGIT_EXTENSION[digits]}`
    : '';
  const intlLocale = `${INTL_LOCALE[locale]}-u-ca-${CALENDAR_EXTENSION[calendar]}${digitExtension}`;
  return new Intl.DateTimeFormat(intlLocale, {
    month: 'long',
    year: 'numeric',
  }).format(toLocalNoon(anchorDate));
}

/** Sticky day header label: Today / Yesterday / localized medium date. */
export function formatDayLabel(
  date: DateString,
  calendar: Calendar,
  locale: Locale,
  t: TranslateFn,
  today: DateString,
  digits?: DigitStyle
): string {
  if (date === today) return t('common.today');
  const yesterday = addPeriods(today, 'day', -1, calendar);
  if (date === yesterday) return t('transactions.day.yesterday');
  return formatDate(date, locale, calendar, { dateStyle: 'medium', digits });
}

/** Merged spoken summary for a sticky day header. */
export function formatDayHeaderAccessibilityLabel(
  dayLabel: string,
  count: number,
  total: number,
  kind: TransactionListKind,
  locale: Locale,
  currencyDisplay: CurrencyDisplay,
  t: TranslateFn,
  digits?: DigitStyle
): string {
  return t(count === 1 ? 'transactions.day.a11yOne' : 'transactions.day.a11y', {
    date: dayLabel,
    count: formatNumber(count, locale, digits),
    total: formatSignedAmount(
      total,
      kind === 'income' ? 'income' : 'expense',
      locale,
      currencyDisplay,
      digits
    ),
  });
}

function findCategory(
  categories: readonly Category[],
  id: string | null
): Category | null {
  if (id === null) return null;
  return categories.find((category) => category.id === id) ?? null;
}

function findAccount(
  accounts: readonly Account[],
  id: string
): Account | null {
  return accounts.find((account) => account.id === id) ?? null;
}

function transactionCategoryId(transaction: Transaction): string | null {
  if (
    transaction.type === 'expense' ||
    transaction.type === 'income' ||
    transaction.type === 'debt_payment'
  ) {
    return transaction.categoryId;
  }
  return null;
}

function transactionRecurringId(transaction: Transaction): string | null {
  if (
    transaction.type === 'expense' ||
    transaction.type === 'income' ||
    transaction.type === 'debt_payment'
  ) {
    return transaction.recurringId;
  }
  return null;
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
 * Maps one list item to the shared `TransactionRow` props:
 * - title: category display name, else debt-payment fallback, else kind label.
 * - subtitle: account name + note, or account name + debt principal/interest split.
 * - marker: archived (warning) takes priority over recurring/job source tags.
 * - archived: neutral icon tile when the category or account is archived.
 */
export function getTransactionRowDisplay(
  data: Pick<LedgerData, 'accounts' | 'categories' | 'jobs'>,
  item: TransactionListItem,
  kind: TransactionListKind,
  t: TranslateFn,
  locale: Locale,
  currencyDisplay: CurrencyDisplay = 'toman',
  digits?: DigitStyle
): TransactionRowDisplay {
  const { transaction } = item;
  const category = findCategory(
    data.categories,
    transactionCategoryId(transaction)
  );
  const account = findAccount(data.accounts, transaction.accountId);
  const archived = Boolean(category?.archived || account?.archived);

  let title: string;
  if (category) {
    title = getCategoryDisplayName(category, t);
  } else if (transaction.type === 'debt_payment') {
    title = t(
      transaction.direction === 'payable'
        ? 'accounts.history.debtPayable'
        : 'accounts.history.debtReceivable'
    );
  } else {
    title = t(kind === 'income' ? 'common.income' : 'common.expense');
  }

  const categoryIcon = category
    ? getCategoryIconName(category.icon)
    : getCategoryIconName(transaction.type === 'debt_payment' ? 'bills' : 'other');

  const accountName = account?.name.trim() ?? '';
  const note = transaction.note?.trim() ?? '';
  const detail =
    transaction.type === 'debt_payment'
      ? t('transactions.row.debtSplit', {
          principal: formatNumber(
            toDisplayAmount(transaction.principal, currencyDisplay),
            locale,
            digits
          ),
          interest: formatNumber(
            toDisplayAmount(transaction.interest, currencyDisplay),
            locale,
            digits
          ),
        })
      : note;
  const subtitle = [accountName, detail].filter(Boolean).join(' · ') || undefined;

  let metaKey: TranslationKey | null = null;
  if (archived) {
    metaKey = 'categories.archivedBadge';
  } else if (transactionRecurringId(transaction) !== null) {
    metaKey = 'transactions.source.recurring';
  } else {
    metaKey = jobSourceKey(transaction, data.jobs);
  }

  const metaLabel = metaKey ? t(metaKey) : undefined;
  const metaTone = metaLabel ? (archived ? 'warning' : 'default') : undefined;
  const metaIcon = metaLabel
    ? archived
      ? ARCHIVED_ICON
      : SOURCE_ICON
    : undefined;

  const rowAmountKind: 'income' | 'expense' =
    kind === 'income' ? 'income' : 'expense';
  const signedAmount = formatSignedAmount(
    item.amount,
    rowAmountKind,
    locale,
    currencyDisplay,
    digits
  );
  const separator = locale === 'fa' ? '، ' : ', ';
  const accessibilityLabel = [
    title,
    subtitle,
    metaLabel,
    signedAmount,
  ]
    .filter((part): part is string => Boolean(part))
    .join(separator);

  return {
    title,
    subtitle,
    categoryIcon,
    categoryTone: rowAmountKind,
    amount: item.amount,
    amountKind: rowAmountKind,
    metaLabel,
    metaTone,
    metaIcon,
    archived,
    accessibilityLabel,
  };
}
