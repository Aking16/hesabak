import { icon, type AppIconName } from '@/components/ui/app-icon';
import { getCategoryIconName } from '@/features/categories/components/category-meta';
import type {
  TransactionRowMetaTone,
  TransactionRowTone,
} from '@/features/transactions/components/transaction-row';
import type { ActivityEntry } from '@/lib/finance/selectors';
import type { LedgerData } from '@/lib/finance/types';
import type { Locale, TranslationKey, TranslationParams } from '@/lib/i18n';

export type ActivityTranslate = (
  key: TranslationKey,
  params?: TranslationParams
) => string;

export type ActivityRowDisplay = {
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

const ACCOUNT_BADGE_ICON = icon('wallet.pass.fill', 'account_balance_wallet');
const TRANSFER_ICON = icon('arrow.left.arrow.right', 'swap_horiz');
const ADJUSTMENT_ICON = icon('slider.horizontal.3', 'tune');
const NO_NAME_FALLBACK = '—';

/**
 * Maps a unified activity entry to the shared `TransactionRow` props: category
 * (or kind) title, one-line note, account badge, signed tabular amount and a
 * merged spoken summary. Every visible string comes from the active locale.
 */
export function getActivityRowDisplay(
  data: Pick<LedgerData, 'accounts' | 'categories'>,
  entry: ActivityEntry,
  t: ActivityTranslate,
  formatCurrency: (value: number) => string,
  locale: Locale
): ActivityRowDisplay {
  const category = entry.categoryId
    ? data.categories.find((item) => item.id === entry.categoryId) ?? null
    : null;
  const account = data.accounts.find((item) => item.id === entry.accountId) ?? null;
  const toAccount = entry.toAccountId
    ? data.accounts.find((item) => item.id === entry.toAccountId) ?? null
    : null;

  let title: string;
  let categoryIcon: AppIconName;
  let categoryTone: TransactionRowTone;
  let badgeLabel: string;
  let badgeIcon: AppIconName = ACCOUNT_BADGE_ICON;

  if (entry.type === 'transfer') {
    title = t('common.transfer');
    categoryIcon = TRANSFER_ICON;
    categoryTone = 'primary';
    const fromName = account?.name ?? NO_NAME_FALLBACK;
    const toName = toAccount?.name ?? NO_NAME_FALLBACK;
    badgeLabel = `${fromName} → ${toName}`;
    badgeIcon = TRANSFER_ICON;
  } else {
    if (category) {
      title = category.nameKey
        ? t(category.nameKey as TranslationKey)
        : category.name ?? NO_NAME_FALLBACK;
      categoryIcon = getCategoryIconName(category.icon);
    } else if (entry.type === 'debt_payment') {
      title = t('accounts.history.debtPayable');
      categoryIcon = getCategoryIconName('bills');
    } else if (entry.type === 'adjustment') {
      title = t('accounts.history.adjustment');
      categoryIcon = ADJUSTMENT_ICON;
    } else {
      title = t(entry.type === 'income' ? 'common.income' : 'common.expense');
      categoryIcon = getCategoryIconName('other');
    }

    if (entry.type === 'adjustment') {
      categoryTone = 'warning';
    } else {
      categoryTone = entry.signedAmount < 0 ? 'expense' : 'income';
    }

    badgeLabel = account?.name ?? NO_NAME_FALLBACK;
  }

  const amountKind: 'income' | 'expense' | 'transfer' =
    entry.type === 'transfer'
      ? 'transfer'
      : entry.signedAmount < 0
        ? 'expense'
        : 'income';

  const archived = Boolean(category?.archived || account?.archived || toAccount?.archived);
  const subtitleParts = [
    entry.note?.trim() || null,
    archived ? t('categories.archivedBadge') : null,
  ].filter((part): part is string => Boolean(part));
  const subtitle = subtitleParts.length > 0 ? subtitleParts.join(' · ') : undefined;

  const sign = amountKind === 'income' ? '+' : amountKind === 'expense' ? '−' : '';
  const formattedAmount = `${sign}${formatCurrency(entry.amount)}`;
  const separator = locale === 'fa' ? '، ' : ', ';
  const accessibilityLabel = [title, subtitle, badgeLabel, formattedAmount]
    .filter((part): part is string => Boolean(part))
    .join(separator);

  return {
    title,
    subtitle,
    categoryIcon,
    categoryTone,
    amount: entry.amount,
    amountKind,
    metaLabel: badgeLabel,
    metaTone: 'default',
    metaIcon: badgeIcon,
    archived,
    accessibilityLabel,
  };
}
