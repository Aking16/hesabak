import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { AccountBalanceDisplay } from '@/components/ledger/account-balance';
import { GlassCanvas } from '@/components/shell/glass-canvas';
import { AppIcon, IconTile, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListGroup } from '@/components/ui/list';
import { SectionHeader } from '@/components/ui/section-header';
import { ErrorState } from '@/components/ui/states';
import { useToast } from '@/components/ui/toast';
import { AccountForm } from '@/features/accounts/components/account-form';
import {
  ACCOUNT_TYPE_ICONS,
  ACCOUNT_TYPE_LABEL_KEYS,
} from '@/features/accounts/components/account-meta';
import { AccountTransactionRow } from '@/features/accounts/components/account-transaction-row';
import { AccountArchiveSheet } from '@/features/accounts/components/archive-account-sheet';
import { AccountDeleteSheet } from '@/features/accounts/components/delete-account-sheet';
import { useAccountCommands } from '@/features/accounts/hooks/use-account-commands';
import { useAccountDetail } from '@/features/accounts/hooks/use-account-detail';
import type { AccountFormValues } from '@/features/accounts/hooks/use-account-form';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import type { FinanceResult } from '@/lib/finance/types';
import { formatDate, useI18n } from '@/lib/i18n';

const ARCHIVED_BADGE_ICON = icon('archivebox.fill', 'inventory_2');
const EMPTY_ICON = icon('list.bullet.rectangle', 'receipt_long');

export type AccountDetailScreenProps = {
  accountId: string;
};

export function AccountDetailScreen({ accountId }: AccountDetailScreenProps) {
  const { t, locale } = useI18n();
  const { showToast } = useToast();
  const {
    status,
    error,
    reload,
    account,
    balance,
    historyGroups,
    boundRules,
    boundJobs,
    calendar,
    canEditOpeningBalance,
    canArchive,
    canUnarchive,
    canDelete,
  } = useAccountDetail(accountId);
  const {
    updateAccount,
    updateOpeningBalance,
    archiveAccount,
    unarchiveAccount,
    deleteAccount,
  } = useAccountCommands();

  const [editOpen, setEditOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [unarchiving, setUnarchiving] = useState(false);

  async function handleSaveEdit(
    values: AccountFormValues
  ): Promise<FinanceResult<unknown>> {
    if (!account) return { ok: false, error: 'account_not_found' };
    const updated = await updateAccount(account.id, {
      name: values.name,
      type: values.type,
    });
    if (!updated.ok) return updated;

    if (
      canEditOpeningBalance &&
      values.openingBalance !== undefined &&
      values.openingBalance !== account.openingBalance
    ) {
      return updateOpeningBalance(account.id, values.openingBalance);
    }
    return updated;
  }

  function handleSaved() {
    setEditOpen(false);
    showToast(t('accounts.saved'), { tone: 'success' });
  }

  async function handleUnarchive() {
    if (!account || unarchiving) return;
    setUnarchiving(true);
    try {
      const result = await unarchiveAccount(account.id);
      if (result.ok) {
        showToast(t('accounts.unarchive.done'), { tone: 'success' });
      } else {
        showToast(t(getFinanceErrorKey(result.error)), { tone: 'error' });
      }
    } finally {
      setUnarchiving(false);
    }
  }

  if (status === 'loading') {
    return (
      <GlassCanvas
        testID="account-detail-screen"
        className="items-center justify-center p-6">
        <AppText role="body" tone="muted">
          {t('common.loading')}
        </AppText>
      </GlassCanvas>
    );
  }

  if (status === 'error' || (status === 'ready' && (error || !account))) {
    return (
      <GlassCanvas testID="account-detail-screen" className="justify-center">
        <ErrorState
          message={t(getFinanceErrorKey(error ?? 'account_not_found'))}
          retryLabel={t('common.retry')}
          onRetry={() => {
            void reload();
          }}
        />
      </GlassCanvas>
    );
  }

  if (!account) return null;

  return (
    <GlassCanvas testID="account-detail-screen">
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-6 p-4 pb-28">
        <Card size="hero" className="gap-4">
          <View className="flex-row items-center gap-3">
            <IconTile
              icon={ACCOUNT_TYPE_ICONS[account.type]}
              tone="primary"
              size="lg"
            />
            <View className="flex-1 gap-0.5">
              <AppText role="title" testID="account-detail-name">
                {account.name}
              </AppText>
              <AppText role="label" tone="muted">
                {t(ACCOUNT_TYPE_LABEL_KEYS[account.type])}
              </AppText>
            </View>
            {account.archived ? (
              <Badge
                label={t('accounts.archivedBadge')}
                tone="warning"
                icon={ARCHIVED_BADGE_ICON}
              />
            ) : null}
          </View>

          <View className="gap-1">
            <AppText role="caption" tone="muted">
              {t('accounts.balanceLabel')}
            </AppText>
            <AccountBalanceDisplay
              amount={balance}
              role="title"
              align="start"
              testID="account-detail-balance"
            />
          </View>
        </Card>

        <View className="gap-2">
          <SectionHeader title={t('accounts.detail.openingBalance')} />
          <Card className="gap-2">
            <View className="flex-row items-start gap-2">
              {!canEditOpeningBalance ? (
                <AppIcon
                  name={icon('lock.fill', 'lock')}
                  size={16}
                  tone="muted"
                  testID="opening-balance-lock"
                />
              ) : null}
              <AppText
                role="caption"
                tone="muted"
                className="flex-1"
                testID="opening-balance-hint">
                {canEditOpeningBalance
                  ? t('accounts.form.openingBalanceHint')
                  : t('accounts.form.openingBalanceLocked')}
              </AppText>
            </View>
            <AccountBalanceDisplay
              amount={account.openingBalance}
              role="money-row"
              align="start"
              testID="account-opening-balance"
            />
          </Card>
        </View>

        <View className="gap-3">
          <SectionHeader title={t('accounts.detail.actionsTitle')} />
          <View className="gap-2">
            <Button
              variant="secondary"
              fullWidth
              disabled
              testID="account-action-adjustment">
              {t('accounts.actions.adjustment')}
            </Button>
            <AppText role="caption" tone="muted">
              {t('accounts.adjustment.unavailable')}
            </AppText>

            <Button
              variant="secondary"
              fullWidth
              onPress={() => setEditOpen(true)}
              testID="account-action-edit">
              {t('accounts.actions.edit')}
            </Button>

            {canArchive ? (
              <Button
                variant="secondary"
                fullWidth
                onPress={() => setArchiveOpen(true)}
                testID="account-action-archive">
                {t('accounts.actions.archive')}
              </Button>
            ) : null}

            {canUnarchive ? (
              <>
                <Button
                  fullWidth
                  loading={unarchiving}
                  disabled={unarchiving}
                  onPress={() => {
                    void handleUnarchive();
                  }}
                  testID="account-action-unarchive">
                  {t('accounts.actions.unarchive')}
                </Button>
                <AppText role="caption" tone="muted">
                  {t('accounts.archive.unarchivedHint')}
                </AppText>
              </>
            ) : null}

            {canDelete ? (
              <Button
                variant="destructive"
                fullWidth
                onPress={() => setDeleteOpen(true)}
                testID="account-action-delete">
                {t('accounts.actions.delete')}
              </Button>
            ) : null}
          </View>
        </View>

        <View className="gap-3">
          <SectionHeader title={t('accounts.detail.transactions')} />
          {historyGroups.length === 0 ? (
            <View className="items-center gap-2 py-6">
              <IconTile icon={EMPTY_ICON} tone="neutral" />
              <AppText
                role="body"
                tone="muted"
                testID="account-no-transactions">
                {t('accounts.detail.noTransactions')}
              </AppText>
            </View>
          ) : (
            historyGroups.map((group) => (
              <View key={group.date} className="gap-2">
                <AppText
                  role="label"
                  tone="muted"
                  testID={`account-history-date-${group.date}`}>
                  {formatDate(group.date, locale, calendar)}
                </AppText>
                <ListGroup>
                  {group.items.map((entry) => (
                    <AccountTransactionRow
                      key={entry.transaction.id}
                      entry={entry}
                    />
                  ))}
                </ListGroup>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <AppBottomSheet
        visible={editOpen}
        onDismiss={() => setEditOpen(false)}
        title={t('accounts.editTitle')}
        testID="account-edit-sheet">
        {editOpen ? (
          <AccountForm
            account={account}
            openingBalanceLocked={!canEditOpeningBalance}
            onSubmit={handleSaveEdit}
            onSuccess={handleSaved}
            onCancel={() => setEditOpen(false)}
          />
        ) : null}
      </AppBottomSheet>

      <AccountArchiveSheet
        visible={archiveOpen}
        onDismiss={() => setArchiveOpen(false)}
        boundRules={boundRules}
        boundJobs={boundJobs}
        onConfirm={() => archiveAccount(account.id)}
        onArchived={() => {
          setArchiveOpen(false);
          showToast(t('accounts.archive.done'), { tone: 'success' });
        }}
      />

      <AccountDeleteSheet
        visible={deleteOpen}
        onDismiss={() => setDeleteOpen(false)}
        onConfirm={() => deleteAccount(account.id)}
        onDeleted={() => {
          setDeleteOpen(false);
          showToast(t('accounts.delete.done'), { tone: 'success' });
          router.back();
        }}
      />
    </GlassCanvas>
  );
}

export default AccountDetailScreen;
