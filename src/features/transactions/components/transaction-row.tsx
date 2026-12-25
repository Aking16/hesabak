import { Pressable, View } from 'react-native';

import { AmountText } from '@/components/ui/amount-text';
import { IconTile, icon, type AppIconName } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { Badge } from '@/components/ui/badge';

export type TransactionRowTone = 'primary' | 'income' | 'expense' | 'warning' | 'neutral';
export type TransactionRowAmountKind = 'income' | 'expense' | 'transfer';
export type TransactionRowMetaTone = 'default' | 'warning' | 'primary';

export type TransactionRowProps = {
  /** Stable id used to derive default test ids (`transaction-row-<id>`). */
  id: string;
  title: string;
  /** Secondary line, e.g. `account · note preview`. Single line; may ellipsize. */
  subtitle?: string;
  categoryIcon: AppIconName;
  /** Soft tint for the leading 40-pt icon tile. Defaults to `neutral`. */
  categoryTone?: TransactionRowTone;
  amount: number;
  amountKind: TransactionRowAmountKind;
  /** Marker badge text (archived / source). Rendered as text + icon, never colour only. */
  metaLabel?: string;
  /** Marker badge tone. Defaults to `warning` for archived rows, else `default`. */
  metaTone?: TransactionRowMetaTone;
  /** Marker badge icon. Defaults to the archive glyph when archived, else a source tag. */
  metaIcon?: AppIconName;
  /** Archived rows use a neutral icon tile and the archive glyph for the marker. */
  archived?: boolean;
  onPress?: () => void;
  /** Overrides the default test id `transaction-row-<id>`. */
  testID?: string;
  /**
   * Full spoken summary for the row — title, subtitle, marker text and the
   * signed, locale-formatted amount — composed by the screen with the shared
   * i18n formatters. When supplied the row becomes one accessible element
   * (a button when pressable). When omitted, the row leaves its children
   * individually readable: the title, subtitle, marker text, and `AmountText`
   * with its own localized kind + signed amount label.
   */
  accessibilityLabel?: string;
  className?: string;
};

const ARCHIVED_ICON = icon('archivebox.fill', 'inventory_2');
const SOURCE_ICON = icon('tag.fill', 'sell');

/**
 * Ledger row for the Expenses/Incomes lists and recent/account history: 40-pt
 * category tile, title, single-line subtitle, optional marker badge, and the
 * signed tabular amount. Every visible string and the spoken summary arrive
 * through props, so the row stays free of finance and i18n library imports.
 */
export function TransactionRow({
  id,
  title,
  subtitle,
  categoryIcon,
  categoryTone = 'neutral',
  amount,
  amountKind,
  metaLabel,
  metaTone,
  metaIcon,
  archived = false,
  onPress,
  testID,
  accessibilityLabel,
  className,
}: TransactionRowProps) {
  const tileTone: TransactionRowTone = archived ? 'neutral' : categoryTone;
  const badgeTone: TransactionRowMetaTone = metaTone ?? (archived ? 'warning' : 'default');
  const badgeIcon = metaIcon ?? (archived ? ARCHIVED_ICON : SOURCE_ICON);
  const grouped = Boolean(accessibilityLabel);
  const rowClassName = [
    'min-h-14 flex-row items-center gap-3 px-4 py-3',
    onPress ? 'active:bg-surface-sunken' : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <IconTile icon={categoryIcon} tone={tileTone} size="md" />
      <View className="min-w-0 flex-1 gap-0.5">
        <AppText role="label">{title}</AppText>
        {subtitle ? (
          <AppText role="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
        {metaLabel ? (
          <Badge label={metaLabel} tone={badgeTone} icon={badgeIcon} className="mt-1" />
        ) : null}
      </View>
      <AmountText amount={amount} kind={amountKind} className="shrink-0" />
    </>
  );

  if (!onPress) {
    return (
      <View
        testID={testID ?? `transaction-row-${id}`}
        accessible={grouped}
        accessibilityLabel={accessibilityLabel}
        className={rowClassName}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID ?? `transaction-row-${id}`}
      onPress={onPress}
      accessible={grouped}
      accessibilityRole={grouped ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      className={rowClassName}>
      {content}
    </Pressable>
  );
}
