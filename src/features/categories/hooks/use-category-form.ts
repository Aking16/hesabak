import { useEffect, useRef, useState } from 'react';

import { getFinanceErrorKey } from '@/lib/finance/errors';
import {
  isCategoryColor,
  isCategoryIcon,
  validateCategoryInput,
  validateCategoryName,
} from '@/lib/finance/schemas';
import type {
  Category,
  CategoryColorKey,
  CategoryIconKey,
  CategoryKind,
  FinanceResult,
} from '@/lib/finance/types';
import type { TranslationKey } from '@/lib/i18n';

export type CategoryFormValues = {
  kind: CategoryKind;
  name: string;
  color: CategoryColorKey;
  icon: CategoryIconKey;
};

export type CategoryFormErrors = {
  name?: TranslationKey;
};

export type UseCategoryFormOptions = {
  kind: CategoryKind;
  category?: Category | null;
  onSubmit: (values: CategoryFormValues) => Promise<FinanceResult<unknown>>;
  onSuccess?: () => void;
};

function nameError(value: string): TranslationKey | undefined {
  const result = validateCategoryName(value);
  return result.ok ? undefined : getFinanceErrorKey(result.error);
}

export function useCategoryForm({
  kind,
  category = null,
  onSubmit,
  onSuccess,
}: UseCategoryFormOptions) {
  const [name, setName] = useState(category?.name ?? '');
  const [color, setColor] = useState<CategoryColorKey>(() =>
    isCategoryColor(category?.color) ? category.color : 'chart-1'
  );
  const [icon, setIcon] = useState<CategoryIconKey>(() =>
    isCategoryIcon(category?.icon) ? category.icon : 'other'
  );
  const [errors, setErrors] = useState<CategoryFormErrors>({});
  const [formError, setFormError] = useState<TranslationKey>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const attemptedSubmitRef = useRef(false);
  const submittingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  function handleNameChange(value: string) {
    setName(value);
    setFormError(undefined);
    if (attemptedSubmitRef.current) {
      setErrors({ name: nameError(value) });
    }
  }

  function handleColorChange(value: CategoryColorKey) {
    setColor(value);
    setFormError(undefined);
  }

  function handleIconChange(value: CategoryIconKey) {
    setIcon(value);
    setFormError(undefined);
  }

  async function handleSubmit(): Promise<void> {
    if (submittingRef.current) return;
    attemptedSubmitRef.current = true;

    const nextErrors: CategoryFormErrors = { name: nameError(name) };
    setErrors(nextErrors);
    setFormError(undefined);

    const parsed = validateCategoryInput({ kind, name, color, icon });
    if (!parsed.ok) {
      if (nextErrors.name) return;
      setFormError(getFinanceErrorKey(parsed.error));
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const result = await onSubmit({
        kind: parsed.data.kind,
        name: parsed.data.name,
        color: parsed.data.color,
        icon: parsed.data.icon,
      });
      if (!mountedRef.current) return;
      if (!result.ok) {
        setFormError(getFinanceErrorKey(result.error));
        return;
      }
      setFormError(undefined);
      onSuccess?.();
    } finally {
      submittingRef.current = false;
      if (mountedRef.current) {
        setIsSubmitting(false);
      }
    }
  }

  return {
    name,
    color,
    icon,
    errors,
    formError,
    isSubmitting,
    handleNameChange,
    handleColorChange,
    handleIconChange,
    handleSubmit,
  };
}
