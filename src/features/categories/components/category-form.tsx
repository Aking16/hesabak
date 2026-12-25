import { Pressable, View } from 'react-native';

import {
  CATEGORY_COLOR_CLASSES,
  CATEGORY_COLOR_LABEL_KEYS,
  CATEGORY_COLOR_OPTIONS,
  CATEGORY_ICON_LABEL_KEYS,
  CATEGORY_ICON_NAMES,
  CATEGORY_ICON_OPTIONS,
} from '@/components/ledger/category-meta';
import { AppIcon, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import type { CategoryFormValues } from '@/features/categories/hooks/use-category-form';
import { useCategoryForm } from '@/features/categories/hooks/use-category-form';
import type {
  Category,
  CategoryColorKey,
  CategoryIconKey,
  CategoryKind,
  FinanceResult,
} from '@/lib/finance/types';
import { useI18n } from '@/lib/i18n';

const CHECK_ICON = icon('checkmark', 'check');

export type CategoryFormProps = {
  kind: CategoryKind;
  category?: Category | null;
  onSubmit: (values: CategoryFormValues) => Promise<FinanceResult<unknown>>;
  onSuccess?: () => void;
  onCancel?: () => void;
};

export function CategoryForm({
  kind,
  category = null,
  onSubmit,
  onSuccess,
  onCancel,
}: CategoryFormProps) {
  const { t } = useI18n();
  const {
    name,
    color,
    icon: selectedIcon,
    errors,
    formError,
    isSubmitting,
    handleNameChange,
    handleColorChange,
    handleIconChange,
    handleSubmit,
  } = useCategoryForm({ kind, category, onSubmit, onSuccess });

  return (
    <View className="gap-4">
      {formError ? (
        <AppText
          role="label"
          tone="expense"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID="category-form-error">
          {t(formError)}
        </AppText>
      ) : null}

      <TextField
        label={t('categories.form.nameLabel')}
        placeholder={t('categories.form.namePlaceholder')}
        value={name}
        onChangeText={handleNameChange}
        error={errors.name ? t(errors.name) : undefined}
        testID="category-name-input"
        autoCapitalize="words"
        autoCorrect={false}
      />

      <View className="gap-2">
        <AppText role="label">{t('categories.form.iconLabel')}</AppText>
        <View testID="category-icon-grid" className="flex-row flex-wrap gap-2">
          {CATEGORY_ICON_OPTIONS.map((option: CategoryIconKey) => {
            const selected = option === selectedIcon;
            const optionLabel = t('categories.form.iconOption', {
              name: t(CATEGORY_ICON_LABEL_KEYS[option]),
            });
            return (
              <Pressable
                key={option}
                testID={`category-icon-${option}`}
                accessibilityRole="button"
                accessibilityLabel={optionLabel}
                accessibilityState={{ selected }}
                onPress={() => handleIconChange(option)}
                className={[
                  'relative h-11 w-11 items-center justify-center rounded-chip border',
                  selected
                    ? 'border-primary bg-primary-soft'
                    : 'border-border bg-glass-sunken',
                ].join(' ')}>
                <AppIcon
                  name={CATEGORY_ICON_NAMES[option]}
                  size={20}
                  tone={selected ? 'primary' : 'muted'}
                />
                {selected ? (
                  <View className="absolute -end-1 -top-1 h-4 w-4 items-center justify-center rounded-full bg-primary">
                    <AppIcon name={CHECK_ICON} size={10} tone="onPrimary" />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="gap-2">
        <AppText role="label">{t('categories.form.colorLabel')}</AppText>
        <View testID="category-color-grid" className="flex-row flex-wrap gap-2">
          {CATEGORY_COLOR_OPTIONS.map((option: CategoryColorKey) => {
            const selected = option === color;
            const optionName = t(CATEGORY_COLOR_LABEL_KEYS[option]);
            return (
              <Pressable
                key={option}
                testID={`category-color-${option}`}
                accessibilityRole="button"
                accessibilityLabel={t('categories.form.colorOption', {
                  name: optionName,
                })}
                accessibilityState={{ selected }}
                onPress={() => handleColorChange(option)}
                className={[
                  'min-h-11 flex-row items-center gap-2 rounded-chip border px-2 py-1.5',
                  selected
                    ? 'border-primary bg-primary-soft'
                    : 'border-border bg-glass-sunken',
                ].join(' ')}>
                <View
                  className={[
                    'h-5 w-5 rounded-full',
                    CATEGORY_COLOR_CLASSES[option],
                  ].join(' ')}
                />
                <AppText role="caption">{optionName}</AppText>
                {selected ? (
                  <AppIcon name={CHECK_ICON} size={12} tone="primary" />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="gap-2">
        <Button
          onPress={() => {
            void handleSubmit();
          }}
          loading={isSubmitting}
          disabled={isSubmitting}
          accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
          testID="category-save-button"
          fullWidth>
          {t('common.save')}
        </Button>
        {onCancel ? (
          <Button
            variant="secondary"
            onPress={onCancel}
            disabled={isSubmitting}
            testID="category-cancel-button"
            fullWidth>
            {t('common.cancel')}
          </Button>
        ) : null}
      </View>
    </View>
  );
}
