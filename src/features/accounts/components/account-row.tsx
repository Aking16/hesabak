import { View } from 'react-native';

import { AccountBalanceDisplay } from '@/components/ledger/account-balance';
import { IconTile, icon } from '@/components/ui/app-icon';
import { Badge } from '@/components/ui/badge';
import { ListRow } from '@/components/ui/list';
import type { AccountOverviewRow } from '@/features/accounts/hooks/use-accounts-overview';
import { useI18n } from '@/lib/i18n';

import {
  ACCOUNT_TYPE_ICONS,
  ACCOUNT_TYPE_LABEL_KEYS,
} from './account-meta';

const ARCHIVE_BADGE_ICON = icon('archivebox.fill', 'inventory_2');

export type AccountRowProps = {
  account: AccountOverviewRow;
  onPress: (accountId: string) => void;
};

export function AccountRow({ account, onPress }: AccountRowProps) {
  const { t } = useI18n();

  return (
    <ListRow
      testID={`account-row-${account.id}`}
      title={account.name}
      subtitle={t(ACCOUNT_TYPE_LABEL_KEYS[account.type])}
      leading={
        <IconTile
          icon={ACCOUNT_TYPE_ICONS[account.type]}
          tone={account.archived ? 'neutral' : 'primary'}
        />
      }
      trailing={
        <View className="max-w-[58%] items-end gap-1">
          <AccountBalanceDisplay
            amount={account.balance}
            showUnit
            testID={`account-balance-${account.id}`}
          />
          {account.archived ? (
            <Badge
              label={t('accounts.archivedBadge')}
              tone="warning"
              icon={ARCHIVE_BADGE_ICON}
            />
          ) : null}
        </View>
      }
      onPress={() => onPress(account.id)}
      accessibilityLabel={`${account.name}, ${t(ACCOUNT_TYPE_LABEL_KEYS[account.type])}`}
    />
  );
}
