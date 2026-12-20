import { icon, type AppIconName } from '@/components/ui/app-icon';
import type { AccountType } from '@/lib/finance/types';
import type { TranslationKey } from '@/lib/i18n';

export const ACCOUNT_TYPE_OPTIONS: readonly AccountType[] = [
  'cash',
  'bank',
  'card',
];

export const ACCOUNT_TYPE_ICONS: Record<AccountType, AppIconName> = {
  cash: icon('banknote.fill', 'payments'),
  bank: icon('building.columns.fill', 'account_balance'),
  card: icon('creditcard.fill', 'credit_card'),
};

export const ACCOUNT_TYPE_LABEL_KEYS: Record<AccountType, TranslationKey> = {
  cash: 'accounts.type.cash',
  bank: 'accounts.type.bank',
  card: 'accounts.type.card',
};
