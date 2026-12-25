import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { ScreenHeader } from '@/components/shell/screen-header';
import { AppIcon, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { SectionHeader } from '@/components/ui/section-header';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states';
import { useToast } from '@/components/ui/toast';
import { BudgetCard } from '@/features/budgets/components/budget-card';
import { BudgetForm } from '@/features/budgets/components/budget-form';
import { useBudgetsOverview } from '@/features/budgets/hooks/use-budgets-overview';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import { useLedger } from '@/lib/finance/ledger-context';
import type { BudgetStatus } from '@/lib/finance/selectors';
import type { BudgetInput, FinanceResult } from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

const EMPTY_ICON = icon('chart.pie.fill', 'pie_chart');
const ADD_ICON = icon('plus', 'add');
const CHEVRON_UP_ICON = icon('chevron.up', 'expand_less');
const CHEVRON_DOWN_ICON = icon('chevron.down', 'expand_more');

export function BudgetsScreen() {
  const { t } = useI18n();
  const { showToast } = useToast();
  const { status, error, reload, data, active, archived } = useBudgetsOverview();
  const {
    saveBudget,
    updateBudget,
    archiveBudget,
    unarchiveBudget,
    deleteBudget,
  } = useLedger();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BudgetStatus | null>(null);
  const [archivedExpanded, setArchivedExpanded] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BudgetStatus | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function openAddForm() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEditForm(budgetId: string) {
    const target = active.find((item) => item.budget.id === budgetId);
    if (!target) return;
    setEditing(target);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
  }

  async function handleFormSubmit(input: BudgetInput): Promise<FinanceResult<unknown>> {
    if (editing) {
      return updateBudget(editing.budget.id, input);
    }
    return saveBudget(input);
  }

  function handleFormSaved() {
    const wasEditing = editing !== null;
    closeForm();
    showToast(t(wasEditing ? 'budgets.updated' : 'budgets.saved'), {
      tone: 'success',
    });
  }

  async function handleArchive(budgetId: string) {
    if (busyId) return;
    setBusyId(budgetId);
    try {
      const result = await archiveBudget(budgetId);
      if (result.ok) {
        showToast(t('budgets.archived'), { tone: 'success' });
      } else {
        showToast(t(getFinanceErrorKey(result.error)), { tone: 'error' });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleUnarchive(budgetId: string) {
    if (busyId) return;
    setBusyId(budgetId);
    try {
      const result = await unarchiveBudget(budgetId);
      if (result.ok) {
        showToast(t('budgets.unarchived'), { tone: 'success' });
      } else {
        showToast(t(getFinanceErrorKey(result.error)), { tone: 'error' });
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      const result = await deleteBudget(deleteTarget.budget.id);
      if (result.ok) {
        setDeleteTarget(null);
        showToast(t('budgets.deleted'), { tone: 'success' });
      } else {
        showToast(t(getFinanceErrorKey(result.error)), { tone: 'error' });
      }
    } finally {
      setIsDeleting(false);
    }
  }

  if (status === 'loading') {
    return (
      <View testID="budgets-screen" className="flex-1 bg-background">
        <ScreenHeader title={t('budgets.title')} />
        <View testID="budgets-loading" className="gap-4 p-4">
          <Skeleton height={168} radius="card" />
          <Skeleton height={168} radius="card" />
        </View>
      </View>
    );
  }

  if (status === 'error' || !data) {
    return (
      <View testID="budgets-screen" className="flex-1 bg-background">
        <ScreenHeader title={t('budgets.title')} />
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
    <View testID="budgets-screen" className="flex-1 bg-background">
      <ScreenHeader
        title={t('budgets.title')}
        actions={
          <IconButton
            icon={ADD_ICON}
            accessibilityLabel={t('budgets.add')}
            variant="secondary"
            onPress={openAddForm}
            testID="budgets-add-button"
          />
        }
      />

      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-4 px-4 pb-8 pt-1"
        testID="budgets-scroll">
        {active.length === 0 ? (
          <EmptyState
            icon={EMPTY_ICON}
            title={t('budgets.emptyTitle')}
            message={t('budgets.emptyBody')}
            actionLabel={t('budgets.emptyAction')}
            onAction={openAddForm}
          />
        ) : (
          <View className="gap-3" testID="budgets-active-section">
            {active.map((summary) => (
              <BudgetCard
                key={summary.budget.id}
                summary={summary}
                onEdit={openEditForm}
                onArchive={handleArchive}
                onDelete={(budgetId) => {
                  const target = active.find((item) => item.budget.id === budgetId);
                  if (target) setDeleteTarget(target);
                }}
              />
            ))}
          </View>
        )}

        {archived.length > 0 ? (
          <View className="gap-3" testID="budgets-archived-section">
            <SectionHeader
              title={t('budgets.archivedBadge')}
              action={
                <Pressable
                  onPress={() => setArchivedExpanded((current) => !current)}
                  accessibilityRole="button"
                  accessibilityLabel={`${t('budgets.archivedBadge')}, ${
                    archivedExpanded ? t('common.hide') : t('common.show')
                  }`}
                  accessibilityState={{ expanded: archivedExpanded }}
                  testID="budgets-archived-toggle"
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
              <View className="gap-3">
                {archived.map((summary) => (
                  <BudgetCard
                    key={summary.budget.id}
                    summary={summary}
                    archived
                    onUnarchive={handleUnarchive}
                    onDelete={(budgetId) => {
                      const target = archived.find(
                        (item) => item.budget.id === budgetId
                      );
                      if (target) setDeleteTarget(target);
                    }}
                  />
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      <AppBottomSheet
        visible={formOpen}
        onDismiss={closeForm}
        title={editing ? t('budgets.edit') : t('budgets.newTitle')}
        testID="budget-form-sheet">
        {formOpen ? (
          <BudgetForm
            key={editing?.budget.id ?? 'new'}
            budget={editing?.budget ?? null}
            data={data}
            onSubmit={handleFormSubmit}
            onSuccess={handleFormSaved}
            onCancel={closeForm}
          />
        ) : null}
      </AppBottomSheet>

      <AppBottomSheet
        visible={deleteTarget !== null}
        onDismiss={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
        title={t('budgets.deleteConfirmTitle')}
        testID="budget-delete-sheet">
        <View className="gap-4">
          <AppText role="body" tone="muted" testID="budget-delete-message">
            {t('budgets.deleteConfirmMessage')}
          </AppText>
          <View className="gap-2">
            <Button
              variant="destructive"
              onPress={() => {
                void handleConfirmDelete();
              }}
              loading={isDeleting}
              disabled={isDeleting}
              accessibilityState={{ disabled: isDeleting, busy: isDeleting }}
              testID="budget-delete-confirm"
              fullWidth>
              {t('budgets.delete')}
            </Button>
            <Button
              variant="secondary"
              onPress={() => setDeleteTarget(null)}
              disabled={isDeleting}
              testID="budget-delete-cancel"
              fullWidth>
              {t('common.cancel')}
            </Button>
          </View>
        </View>
      </AppBottomSheet>
    </View>
  );
}

export default BudgetsScreen;
