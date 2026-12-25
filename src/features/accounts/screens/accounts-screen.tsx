import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { ScreenHeader } from '@/components/shell/screen-header';
import { AppIcon, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListGroup } from '@/components/ui/list';
import { SectionHeader } from '@/components/ui/section-header';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { useToast } from '@/components/ui/toast';
import { AccountBalanceDisplay } from '@/features/accounts/components/account-balance';
import { AccountForm } from '@/features/accounts/components/account-form';
import { AccountRow } from '@/features/accounts/components/account-row';
import { useAccountCommands } from '@/features/accounts/hooks/use-account-commands';
import type { AccountFormValues } from '@/features/accounts/hooks/use-account-form';
import { useAccountsOverview } from '@/features/accounts/hooks/use-accounts-overview';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import type { FinanceResult } from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

const EMPTY_ICON = icon('wallet.pass.fill', 'account_balance_wallet');
const CHEVRON_UP_ICON = icon('chevron.up', 'expand_less');
const CHEVRON_DOWN_ICON = icon('chevron.down', 'expand_more');

function openAccount(accountId: string) {
  router.push({ pathname: '/accounts/[id]', params: { id: accountId } });
}

export function AccountsScreen() {
  const { t } = useI18n();
  const { showToast } = useToast();
  const {
    status,
    error,
    reload,
    activeAccounts,
    archivedAccounts,
    totalBalance,
  } = useAccountsOverview();
  const { saveAccount } = useAccountCommands();
  const [formOpen, setFormOpen] = useState(false);
  const [archivedExpanded, setArchivedExpanded] = useState(true);

  async function handleCreate(
    values: AccountFormValues
  ): Promise<FinanceResult<unknown>> {
    if (values.openingBalance === undefined) {
      return { ok: false, error: 'opening_balance_required' };
    }
    return saveAccount({
      name: values.name,
      type: values.type,
      openingBalance: values.openingBalance,
    });
  }

  function handleSaved() {
    setFormOpen(false);
    showToast(t('accounts.saved'), { tone: 'success' });
  }

  if (status === 'loading') {
    return (
      <View
        testID="accounts-screen"
        className="flex-1 items-center justify-center bg-background p-6">
        <AppText role="body" tone="muted">
          {t('common.loading')}
        </AppText>
      </View>
    );
  }

  if (status === 'error' || (status === 'ready' && error)) {
    return (
      <View
        testID="accounts-screen"
        className="flex-1 justify-center bg-background">
        <ErrorState
          message={t(getFinanceErrorKey(error ?? 'read_failed'))}
          retryLabel={t('common.retry')}
          onRetry={() => {
            void reload();
          }}
        />
      </View>
    );
  }

  return (
    <View testID="accounts-screen" className="flex-1 bg-background">
      <ScreenHeader title={t('tabs.accounts')} />
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-6 p-4 pb-28">
        <Card size="hero" className="gap-2">
          <AppText role="label" tone="muted">
            {t('accounts.totalBalance')}
          </AppText>
          <AccountBalanceDisplay
            amount={totalBalance}
            role="title"
            align="start"
            testID="accounts-total-balance"
          />
        </Card>

        {activeAccounts.length === 0 ? (
          <EmptyState
            icon={EMPTY_ICON}
            title={t('accounts.emptyTitle')}
            message={t('accounts.emptyBody')}
            actionLabel={t('accounts.add')}
            onAction={() => setFormOpen(true)}
          />
        ) : (
          <Button
            onPress={() => setFormOpen(true)}
            testID="accounts-add-button"
            fullWidth>
            {t('accounts.add')}
          </Button>
        )}

        <View className="gap-3" testID="accounts-active-section">
          <SectionHeader title={t('accounts.activeSection')} />
          {activeAccounts.length > 0 ? (
            <ListGroup>
              {activeAccounts.map((account) => (
                <AccountRow
                  key={account.id}
                  account={account}
                  onPress={openAccount}
                />
              ))}
            </ListGroup>
          ) : null}
        </View>

        {archivedAccounts.length > 0 ? (
          <View className="gap-3" testID="accounts-archived-section">
            <SectionHeader
              title={t('accounts.archivedSection')}
              action={
                <Pressable
                  onPress={() => setArchivedExpanded((current) => !current)}
                  accessibilityRole="button"
                  accessibilityLabel={`${t('accounts.archivedSection')}, ${
                    archivedExpanded ? t('common.hide') : t('common.show')
                  }`}
                  accessibilityState={{ expanded: archivedExpanded }}
                  testID="accounts-archived-toggle"
                  className="min-h-11 min-w-11 items-center justify-center rounded-chip px-2">
                  <AppIcon
                    name={archivedExpanded ? CHEVRON_UP_ICON : CHEVRON_DOWN_ICON}
                    size={18}
                    tone="muted"
                  />
                </Pressable>
              }
            />
            {archivedExpanded ? (
              <ListGroup>
                {archivedAccounts.map((account) => (
                  <AccountRow
                    key={account.id}
                    account={account}
                    onPress={openAccount}
                  />
                ))}
              </ListGroup>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      <AppBottomSheet
        visible={formOpen}
        onDismiss={() => setFormOpen(false)}
        title={t('accounts.add')}
        testID="account-form-sheet">
        {formOpen ? (
          <AccountForm
            onSubmit={handleCreate}
            onSuccess={handleSaved}
            onCancel={() => setFormOpen(false)}
          />
        ) : null}
      </AppBottomSheet>
    </View>
  );
}

export default AccountsScreen;
