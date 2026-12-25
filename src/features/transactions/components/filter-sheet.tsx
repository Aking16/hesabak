import { Fragment, useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppIcon, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/badge';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';

const ARCHIVED_ICON = icon('archivebox.fill', 'inventory_2');
const CHECK_ICON = icon('checkmark', 'check');

export type FilterSheetOption = {
  /** `null` represents the "All" choice; pass explicit options only. */
  id: string | null;
  label: string;
  /** Shows a translated archived marker next to the option (needs `archivedLabel`). */
  archived?: boolean;
};

export type FilterSelection = {
  accountId: string | null;
  categoryId: string | null;
};

export type FilterSheetProps = {
  visible: boolean;
  onDismiss: () => void;
  title: string;
  accountSectionLabel: string;
  accountOptions: readonly FilterSheetOption[];
  selectedAccountId: string | null;
  /** Optional notify-only hook fired when the user picks an account draft. */
  onSelectAccount?: (accountId: string | null) => void;
  categorySectionLabel: string;
  categoryOptions: readonly FilterSheetOption[];
  selectedCategoryId: string | null;
  /** Optional notify-only hook fired when the user picks a category draft. */
  onSelectCategory?: (categoryId: string | null) => void;
  /** Label for the leading "All" choice in each section (when not already in the options). */
  allLabel: string;
  /** Translated marker text shown on archived options as a text + icon badge. */
  archivedLabel?: string;
  clearLabel: string;
  applyLabel: string;
  /** Resets the draft to all/all and notifies the caller to clear applied filters. */
  onClear: () => void;
  /** Commits the current draft selection. */
  onApply: (selection: FilterSelection) => void;
  testID?: string;
};

function withAllOption(
  options: readonly FilterSheetOption[],
  allLabel: string
): readonly FilterSheetOption[] {
  return options.some((option) => option.id === null)
    ? options
    : [{ id: null, label: allLabel }, ...options];
}

type FilterOptionRowProps = {
  option: FilterSheetOption;
  selected: boolean;
  archivedLabel?: string;
  onPress: () => void;
  testID?: string;
};

function FilterOptionRow({
  option,
  selected,
  archivedLabel,
  onPress,
  testID,
}: FilterOptionRowProps) {
  const archivedText = option.archived ? archivedLabel : undefined;
  const accessibilityLabel = archivedText ? `${option.label} ${archivedText}` : option.label;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={accessibilityLabel}
      className={[
        'min-h-14 flex-row items-center gap-3 px-3 py-2.5',
        selected ? 'bg-primary-soft' : 'bg-transparent active:bg-glass-raised',
      ].join(' ')}>
      <View className="flex-1 gap-1">
        <AppText role="label" tone={selected ? 'primary' : 'default'}>
          {option.label}
        </AppText>
        {archivedText ? (
          <Badge label={archivedText} tone="warning" icon={ARCHIVED_ICON} />
        ) : null}
      </View>
      <View className="w-5 items-center">
        {selected ? <AppIcon name={CHECK_ICON} size={18} tone="primary" /> : null}
      </View>
    </Pressable>
  );
}

type FilterSectionProps = {
  sectionLabel: string;
  sectionKey: 'account' | 'category';
  options: readonly FilterSheetOption[];
  selectedId: string | null;
  archivedLabel?: string;
  onSelect: (id: string | null) => void;
  testID?: string;
};

function FilterSection({
  sectionLabel,
  sectionKey,
  options,
  selectedId,
  archivedLabel,
  onSelect,
  testID,
}: FilterSectionProps) {
  return (
    <View className="gap-2">
      <AppText role="label" tone="muted" accessibilityRole="header">
        {sectionLabel}
      </AppText>
      <View
        accessibilityRole="radiogroup"
        className="overflow-hidden rounded-control border border-hairline bg-glass-sunken">
        {options.map((option, index) => (
          <Fragment key={option.id ?? 'all'}>
            {index > 0 ? <View className="ms-4 h-px bg-hairline" /> : null}
            <FilterOptionRow
              option={option}
              selected={option.id === selectedId}
              archivedLabel={archivedLabel}
              onPress={() => onSelect(option.id)}
              testID={testID ? `${testID}-${sectionKey}-${option.id ?? 'all'}` : undefined}
            />
          </Fragment>
        ))}
      </View>
    </View>
  );
}

/**
 * Account and category filter sheet for the Expenses/Incomes tabs. Edits a
 * local draft while open: Apply commits it, Clear resets to all/all and asks
 * the caller to clear applied filters, and dismissing discards the draft so the
 * next open starts from the applied props again. Selection is shown with a
 * check icon plus the `selected`/`checked` accessibility state, and archived
 * options carry a text + icon badge.
 */
export function FilterSheet({
  visible,
  onDismiss,
  title,
  accountSectionLabel,
  accountOptions,
  selectedAccountId,
  onSelectAccount,
  categorySectionLabel,
  categoryOptions,
  selectedCategoryId,
  onSelectCategory,
  allLabel,
  archivedLabel,
  clearLabel,
  applyLabel,
  onClear,
  onApply,
  testID,
}: FilterSheetProps) {
  const [draftAccountId, setDraftAccountId] = useState<string | null>(selectedAccountId);
  const [draftCategoryId, setDraftCategoryId] = useState<string | null>(selectedCategoryId);
  const [wasVisible, setWasVisible] = useState(visible);

  // Re-sync the draft from the applied props whenever the sheet opens
  // (render-phase sync, matching PickerSheet; no flash of stale selection).
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setDraftAccountId(selectedAccountId);
      setDraftCategoryId(selectedCategoryId);
    }
  }

  const accounts = withAllOption(accountOptions, allLabel);
  const categories = withAllOption(categoryOptions, allLabel);

  function handleSelectAccount(accountId: string | null) {
    setDraftAccountId(accountId);
    onSelectAccount?.(accountId);
  }

  function handleSelectCategory(categoryId: string | null) {
    setDraftCategoryId(categoryId);
    onSelectCategory?.(categoryId);
  }

  function handleClear() {
    setDraftAccountId(null);
    setDraftCategoryId(null);
    onClear();
  }

  function handleApply() {
    onApply({ accountId: draftAccountId, categoryId: draftCategoryId });
  }

  return (
    <AppBottomSheet visible={visible} onDismiss={onDismiss} title={title} testID={testID}>
      <View className="gap-4">
        <FilterSection
          sectionKey="account"
          sectionLabel={accountSectionLabel}
          options={accounts}
          selectedId={draftAccountId}
          archivedLabel={archivedLabel}
          onSelect={handleSelectAccount}
          testID={testID}
        />
        <FilterSection
          sectionKey="category"
          sectionLabel={categorySectionLabel}
          options={categories}
          selectedId={draftCategoryId}
          archivedLabel={archivedLabel}
          onSelect={handleSelectCategory}
          testID={testID}
        />

        <View className="flex-row items-center gap-2 pt-1">
          <Button
            variant="ghost"
            onPress={handleClear}
            className="flex-1"
            testID={testID ? `${testID}-clear` : undefined}>
            {clearLabel}
          </Button>
          <Button
            variant="primary"
            onPress={handleApply}
            className="flex-1"
            testID={testID ? `${testID}-apply` : undefined}>
            {applyLabel}
          </Button>
        </View>
      </View>
    </AppBottomSheet>
  );
}
