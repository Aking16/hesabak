import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { AmountInput } from '@/components/ui/amount-input';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { SegmentedControl } from '@/components/ui/segmented-control';
import {
  getCategoryDisplayName,
} from '@/features/categories/components/category-meta';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import {
  parseIntegerInput,
  validateBudgetInput,
} from '@/lib/finance/schemas';
import type {
  Budget,
  BudgetInput,
  BudgetPeriod,
  FinanceResult,
  LedgerData,
} from '@/lib/finance/types';
import { useI18n, type TranslationKey } from '@/lib/i18n';

type BudgetScope = 'overall' | 'category';

type BudgetFormErrors = {
  amount?: TranslationKey;
  categoryId?: TranslationKey;
};

export type BudgetFormProps = {
  budget?: Budget | null;
  data: LedgerData;
  onSubmit: (input: BudgetInput) => Promise<FinanceResult<unknown>>;
  onSuccess?: () => void;
  onCancel?: () => void;
};

function getExpenseCategories(data: LedgerData, selectedId: string | null) {
  return data.categories
    .filter(
      (category) =>
        category.kind === 'expense' &&
        (!category.archived || category.id === selectedId)
    )
    .slice()
    .sort((first, second) => first.sortOrder - second.sortOrder);
}

function validateAmount(
  amountText: string,
  data: LedgerData,
  scope: BudgetScope,
  categoryId: string,
  period: BudgetPeriod
): { errors: BudgetFormErrors; input: BudgetInput | null } {
  const errors: BudgetFormErrors = {};

  const parsed = parseIntegerInput(amountText);
  let amount: number | null = null;
  if (!parsed.ok) {
    errors.amount =
      parsed.error === 'required'
        ? 'finance.error.budget_amount_invalid'
        : 'finance.error.budget_amount_invalid';
  } else {
    amount = parsed.data;
  }

  if (scope === 'category' && categoryId === '') {
    errors.categoryId = 'finance.error.budget_category_required';
  }

  if (amount === null) return { errors, input: null };

  const result = validateBudgetInput(
    {
      scope,
      categoryId: scope === 'category' ? categoryId : null,
      period,
      amount,
    },
    data
  );
  if (!result.ok) {
    const code = result.error;
    if (code === 'budget_amount_invalid') {
      errors.amount = getFinanceErrorKey(code);
    } else if (
      code === 'budget_category_required' ||
      code === 'budget_category_not_found' ||
      code === 'budget_category_kind_mismatch' ||
      code === 'budget_category_archived'
    ) {
      errors.categoryId = getFinanceErrorKey(code);
    }
    if (Object.keys(errors).length === 0) {
      return {
        errors: { amount: getFinanceErrorKey(code) },
        input: null,
      };
    }
    return { errors, input: null };
  }

  if (Object.keys(errors).length > 0) return { errors, input: null };
  return { errors, input: result.data };
}

export function BudgetForm({
  budget = null,
  data,
  onSubmit,
  onSuccess,
  onCancel,
}: BudgetFormProps) {
  const { t } = useI18n();
  const initialScope: BudgetScope = budget?.scope ?? 'overall';
  const initialCategoryId = budget?.categoryId ?? '';

  const [scope, setScope] = useState<BudgetScope>(initialScope);
  const [period, setPeriod] = useState<BudgetPeriod>(budget?.period ?? 'monthly');
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [amountText, setAmountText] = useState(budget ? String(budget.amount) : '');
  const [errors, setErrors] = useState<BudgetFormErrors>({});
  const [formError, setFormError] = useState<TranslationKey>();
  const [attempted, setAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = getExpenseCategories(data, budget?.categoryId ?? null);

  function revalidate(
    overrides: Partial<{
      scope: BudgetScope;
      period: BudgetPeriod;
      categoryId: string;
      amountText: string;
    }> = {}
  ) {
    if (!attempted) return;
    const next = validateAmount(
      overrides.amountText ?? amountText,
      data,
      overrides.scope ?? scope,
      overrides.categoryId ?? categoryId,
      overrides.period ?? period
    );
    setErrors(next.errors);
  }

  function handleScopeChange(next: BudgetScope) {
    if (next === scope) return;
    setScope(next);
    setFormError(undefined);
    revalidate({ scope: next });
  }

  function handlePeriodChange(next: BudgetPeriod) {
    if (next === period) return;
    setPeriod(next);
    setFormError(undefined);
    revalidate({ period: next });
  }

  function handleCategoryChange(next: string) {
    setCategoryId(next);
    setFormError(undefined);
    revalidate({ categoryId: next });
  }

  function handleAmountChange(next: string) {
    setAmountText(next);
    setFormError(undefined);
    revalidate({ amountText: next });
  }

  async function handleSubmit() {
    if (isSubmitting) return;
    setAttempted(true);
    setFormError(undefined);

    const outcome = validateAmount(amountText, data, scope, categoryId, period);
    setErrors(outcome.errors);
    if (!outcome.input) return;

    setIsSubmitting(true);
    try {
      const result = await onSubmit(outcome.input);
      if (!result.ok) {
        setFormError(getFinanceErrorKey(result.error));
        return;
      }
      onSuccess?.();
    } finally {
      setIsSubmitting(false);
    }
  }

  const scopeOptions = [
    {
      value: 'overall' as const,
      label: t('budgets.form.scopeOverall'),
      testID: 'budget-scope-overall',
    },
    {
      value: 'category' as const,
      label: t('budgets.form.scopeCategory'),
      testID: 'budget-scope-category',
    },
  ];

  const periodOptions = [
    {
      value: 'daily' as const,
      label: t('budgets.period.daily'),
      testID: 'budget-period-daily',
    },
    {
      value: 'weekly' as const,
      label: t('budgets.period.weekly'),
      testID: 'budget-period-weekly',
    },
    {
      value: 'monthly' as const,
      label: t('budgets.period.monthly'),
      testID: 'budget-period-monthly',
    },
  ];

  return (
    <ScrollView
      className="max-h-[560px]"
      contentContainerClassName="gap-4 pb-2"
      keyboardShouldPersistTaps="handled"
      testID="budget-form-scroll">
      {formError ? (
        <AppText
          role="label"
          tone="expense"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID="budget-form-error">
          {t(formError)}
        </AppText>
      ) : null}

      <View className="gap-2">
        <AppText role="label">{t('budgets.form.scope')}</AppText>
        <SegmentedControl
          options={scopeOptions}
          value={scope}
          onChange={handleScopeChange}
          accessibilityLabel={t('budgets.form.scope')}
          testID="budget-scope-control"
        />
      </View>

      {scope === 'category' ? (
        <View className="gap-2" testID="budget-category-picker">
          <AppText role="label">{t('budgets.form.category')}</AppText>
          {categories.length === 0 ? (
            <AppText role="caption" tone="muted">
              {t('budgets.form.noCategories')}
            </AppText>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {categories.map((category) => (
                <Chip
                  key={category.id}
                  label={getCategoryDisplayName(category, t)}
                  selected={categoryId === category.id}
                  onPress={() => handleCategoryChange(category.id)}
                  testID={`budget-category-${category.id}`}
                />
              ))}
            </View>
          )}
          {errors.categoryId ? (
            <AppText
              role="caption"
              tone="expense"
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              testID="budget-category-error">
              {t(errors.categoryId)}
            </AppText>
          ) : null}
        </View>
      ) : (
        <AppText role="caption" tone="muted">
          {t('budgets.overallHint')}
        </AppText>
      )}

      <View className="gap-2">
        <AppText role="label">{t('budgets.form.period')}</AppText>
        <SegmentedControl
          options={periodOptions}
          value={period}
          onChange={handlePeriodChange}
          accessibilityLabel={t('budgets.form.period')}
          testID="budget-period-control"
        />
      </View>

      <AmountInput
        label={t('budgets.form.amount')}
        placeholder={t('budgets.form.amountPlaceholder')}
        value={amountText}
        onChangeText={handleAmountChange}
        error={errors.amount ? t(errors.amount) : undefined}
        testID="budget-amount-input"
      />

      <View className="gap-2">
        <Button
          onPress={() => {
            void handleSubmit();
          }}
          loading={isSubmitting}
          disabled={isSubmitting}
          accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
          testID="budget-save-button"
          fullWidth>
          {t(budget ? 'budgets.form.saveChanges' : 'budgets.form.save')}
        </Button>
        {onCancel ? (
          <Button
            variant="secondary"
            onPress={onCancel}
            disabled={isSubmitting}
            testID="budget-cancel-button"
            fullWidth>
            {t('common.cancel')}
          </Button>
        ) : null}
      </View>
    </ScrollView>
  );
}
