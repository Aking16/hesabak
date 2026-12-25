import { View } from 'react-native';

import { AmountText } from './amount-text';
import { AppText } from './app-text';

export type TransactionDayHeaderAmountKind = 'expense' | 'income' | 'neutral';

export type TransactionDayHeaderProps = {
  /** Localized day label, e.g. a calendar-formatted date or "Today". */
  label: string;
  /** Daily total in the ledger's stored Toman amount; formatted by AmountText. */
  total?: number;
  amountKind: TransactionDayHeaderAmountKind;
  /** Optional helper line, e.g. a translated item count. */
  helperText?: string;
  /**
   * Optional merged header label (for example date + formatted total) built by
   * the screen. When provided, the header is announced as one unit and the
   * inner amount is no longer a separate accessibility element.
   */
  accessibilityLabel?: string;
  testID?: string;
  className?: string;
};

/**
 * Sticky day divider for the Expenses/Incomes lists: localized day label,
 * optional helper line, and the signed daily total. Opaque `bg-background`
 * keeps scrolling rows from bleeding through the sticky header.
 */
export function TransactionDayHeader({
  label,
  total,
  amountKind,
  helperText,
  accessibilityLabel,
  testID,
  className,
}: TransactionDayHeaderProps) {
  const merged = Boolean(accessibilityLabel);

  return (
    <View
      testID={testID}
      accessible={merged ? true : undefined}
      accessibilityRole={merged ? 'header' : undefined}
      accessibilityLabel={accessibilityLabel}
      className={[
        'flex-row items-center justify-between gap-3 border-b border-border bg-background px-4 pb-2 pt-3',
        className,
      ]
        .filter(Boolean)
        .join(' ')}>
      <View className="flex-1 gap-0.5">
        <AppText role="label" accessibilityRole={merged ? undefined : 'header'}>
          {label}
        </AppText>
        {helperText ? (
          <AppText role="caption" tone="muted">
            {helperText}
          </AppText>
        ) : null}
      </View>
      {total !== undefined ? (
        <AmountText amount={total} kind={amountKind} className="shrink-0" />
      ) : null}
    </View>
  );
}
