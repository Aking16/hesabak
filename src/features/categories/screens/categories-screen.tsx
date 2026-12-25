import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { GlassCanvas } from '@/components/shell/glass-canvas';
import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { ListGroup } from '@/components/ui/list';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { useToast } from '@/components/ui/toast';
import { CategoryArchiveSheet } from '@/features/categories/components/category-archive-sheet';
import { CategoryForm } from '@/features/categories/components/category-form';
import { CategoryRow } from '@/features/categories/components/category-row';
import { useCategoriesOverview } from '@/features/categories/hooks/use-categories-overview';
import { useCategoryCommands } from '@/features/categories/hooks/use-category-commands';
import type { CategoryFormValues } from '@/features/categories/hooks/use-category-form';
import type { CategoryOverviewRow } from '@/features/categories/hooks/use-categories-overview';
import { icon } from '@/components/ui/app-icon';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import type {
  CategoryKind,
  FinanceResult,
} from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

const EMPTY_ICON = icon('tag.fill', 'sell');

export function CategoriesScreen() {
  const { t } = useI18n();
  const { showToast } = useToast();
  const [kind, setKind] = useState<CategoryKind>('expense');
  const {
    status,
    error,
    reload,
    activeCategories,
    archivedCategories,
  } = useCategoriesOverview(kind);
  const { saveCategory, updateCategory, archiveCategory, unarchiveCategory } =
    useCategoryCommands();

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryOverviewRow | null>(
    null
  );
  const [archiveTarget, setArchiveTarget] = useState<CategoryOverviewRow | null>(
    null
  );
  const [unarchivingId, setUnarchivingId] = useState<string | null>(null);

  function handleKindChange(nextKind: CategoryKind) {
    setKind(nextKind);
    setFormOpen(false);
    setEditingCategory(null);
    setArchiveTarget(null);
  }

  function openAddForm() {
    setEditingCategory(null);
    setFormOpen(true);
  }

  function openEditForm(categoryId: string) {
    const target = activeCategories.find((item) => item.id === categoryId);
    if (!target) return;
    setEditingCategory(target);
    setFormOpen(true);
  }

  function openArchiveSheet(categoryId: string) {
    const target = activeCategories.find((item) => item.id === categoryId);
    if (!target) return;
    setArchiveTarget(target);
  }

  async function handleFormSubmit(
    values: CategoryFormValues
  ): Promise<FinanceResult<unknown>> {
    if (editingCategory) {
      return updateCategory(editingCategory.id, {
        name: values.name,
        color: values.color,
        icon: values.icon,
      });
    }
    return saveCategory({
      kind: values.kind,
      name: values.name,
      color: values.color,
      icon: values.icon,
    });
  }

  function handleFormSuccess() {
    setFormOpen(false);
    setEditingCategory(null);
    showToast(t('categories.saved'), { tone: 'success' });
  }

  async function handleUnarchive(categoryId: string) {
    if (unarchivingId) return;
    setUnarchivingId(categoryId);
    try {
      const result = await unarchiveCategory(categoryId);
      if (result.ok) {
        showToast(t('categories.unarchive.done'), { tone: 'success' });
      } else {
        showToast(t(getFinanceErrorKey(result.error)), { tone: 'error' });
      }
    } finally {
      setUnarchivingId(null);
    }
  }

  if (status === 'loading') {
    return (
      <GlassCanvas
        testID="categories-screen"
        className="items-center justify-center p-6">
        <AppText role="body" tone="muted">
          {t('common.loading')}
        </AppText>
      </GlassCanvas>
    );
  }

  if (status === 'error' || (status === 'ready' && error)) {
    return (
      <GlassCanvas testID="categories-screen" className="justify-center">
        <ErrorState
          message={t(getFinanceErrorKey(error ?? 'read_failed'))}
          retryLabel={t('common.retry')}
          onRetry={() => {
            void reload();
          }}
        />
      </GlassCanvas>
    );
  }

  const kindOptions = [
    {
      value: 'expense' as const,
      label: t('categories.kind.expense'),
      testID: 'categories-kind-expense',
    },
    {
      value: 'income' as const,
      label: t('categories.kind.income'),
      testID: 'categories-kind-income',
    },
  ];

  return (
    <GlassCanvas testID="categories-screen">
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-6 p-4 pb-28">
        <SegmentedControl
          options={kindOptions}
          value={kind}
          onChange={handleKindChange}
          accessibilityLabel={t('categories.kindLabel')}
          testID="categories-kind-control"
        />

        <Button onPress={openAddForm} testID="categories-add-button" fullWidth>
          {t('categories.add')}
        </Button>

        <View className="gap-3" testID="categories-active-section">
          <AppText role="heading" accessibilityRole="header">
            {t('categories.activeSection')}
          </AppText>
          {activeCategories.length === 0 ? (
            <EmptyState
              icon={EMPTY_ICON}
              message={t(
                kind === 'expense'
                  ? 'categories.emptyExpense'
                  : 'categories.emptyIncome'
              )}
            />
          ) : (
            <ListGroup>
              {activeCategories.map((category) => (
                <CategoryRow
                  key={category.id}
                  category={category}
                  usage={category.usage}
                  onEdit={openEditForm}
                  onArchive={openArchiveSheet}
                />
              ))}
            </ListGroup>
          )}
        </View>

        {archivedCategories.length > 0 ? (
          <View className="gap-3" testID="categories-archived-section">
            <AppText role="heading" accessibilityRole="header">
              {t('categories.archivedSection')}
            </AppText>
            <AppText role="caption" tone="muted">
              {t('categories.unarchive.hint')}
            </AppText>
            <ListGroup>
              {archivedCategories.map((category) => (
                <CategoryRow
                  key={category.id}
                  category={category}
                  usage={category.usage}
                  onUnarchive={(categoryId) => {
                    if (unarchivingId === categoryId) return;
                    void handleUnarchive(categoryId);
                  }}
                />
              ))}
            </ListGroup>
          </View>
        ) : null}
      </ScrollView>

      <AppBottomSheet
        visible={formOpen}
        onDismiss={() => {
          setFormOpen(false);
          setEditingCategory(null);
        }}
        title={
          editingCategory ? t('categories.editTitle') : t('categories.add')
        }
        testID="category-form-sheet">
        {formOpen ? (
          <CategoryForm
            kind={editingCategory?.kind ?? kind}
            category={editingCategory}
            onSubmit={handleFormSubmit}
            onSuccess={handleFormSuccess}
            onCancel={() => {
              setFormOpen(false);
              setEditingCategory(null);
            }}
          />
        ) : null}
      </AppBottomSheet>

      <CategoryArchiveSheet
        visible={archiveTarget !== null}
        onDismiss={() => setArchiveTarget(null)}
        category={archiveTarget}
        usage={archiveTarget?.usage ?? null}
        onConfirm={async () => {
          if (!archiveTarget) return { ok: false, error: 'category_not_found' };
          return archiveCategory(archiveTarget.id);
        }}
        onArchived={() => {
          setArchiveTarget(null);
          showToast(t('categories.archive.done'), { tone: 'success' });
        }}
      />
    </GlassCanvas>
  );
}

export default CategoriesScreen;
