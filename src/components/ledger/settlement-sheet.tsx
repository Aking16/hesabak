import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { getCategoryDisplayName } from '@/components/ledger/category-meta';
import { AmountInput } from '@/components/ui/amount-input';
import { AppIcon, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { DatePickerSheet } from '@/components/ui/date-picker-sheet';
import { TextField } from '@/components/ui/text-field';
import { useToast } from '@/components/ui/toast';
import { todayDateString } from '@/lib/finance/calendar';
import { getFinanceErrorKey } from '@/lib/finance/errors';
import { useLedger } from '@/lib/finance/ledger-context';
import {
  MAX_MONEY_AMOUNT,
  parseIntegerInput,
  validateTransactionNote,
} from '@/lib/finance/schemas';
import { debtRemaining } from '@/lib/finance/selectors';
import type {
  DateString,
  RecurringRule,
  SettleRecurringInput,
} from '@/lib/finance/types';
import {
  formatCurrency,
  formatDate,
  useI18n,
  type TranslationKey,
} from '@/lib/i18n';

const CHEVRON_ICON = icon('chevron.forward', 'chevron_right');
const NOTE_LINES = 3;

export type SettlementSheetProps = {
  visible: boolean;
  rule: RecurringRule | null;
  onDismiss: () => void;
  onSettled?: () => void;
  testID?: string;
};

type SettlementFieldErrors = {
  settledDate?: TranslationKey;
  amount?: TranslationKey;
  principal?: TranslationKey;
  interest?: TranslationKey;
  note?: TranslationKey;
};

function StaticRow({
  label,
  value,
  hint,
  testID,
}: {
  label: string;
  value: string;
  hint?: string;
  testID: string;
}) {
  return (
    <View className="gap-2">
      <AppText role="label">{label}</AppText>
      <View className="min-h-11 justify-center rounded-control border border-border-strong bg-glass-sunken px-3 py-2">
        <AppText role="body" testID={testID}>
          {value}
        </AppText>
      </View>
      {hint ? (
        <AppText role="caption" tone="muted" testID={`${testID}-hint`}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

function DateTrigger({
  label,
  value,
  error,
  onPress,
  testID,
}: {
  label: string;
  value: string;
  error?: string;
  onPress: () => void;
  testID: string;
}) {
  return (
    <View className="gap-2">
      <AppText role="label">{label}</AppText>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        className="min-h-11 flex-row items-center justify-between gap-2 rounded-control border border-border-strong bg-glass-sunken px-3 py-2"
        testID={testID}>
        <AppText role="body" className="flex-1">
          {value}
        </AppText>
        <AppIcon name={CHEVRON_ICON} size={16} tone="muted" mirrorInRtl />
      </Pressable>
      {error ? (
        <AppText
          role="caption"
          tone="expense"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID={`${testID}-error`}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

type SettlementSheetContentProps = {
  rule: RecurringRule;
  settledDate: DateString;
  onOpenDatePicker: () => void;
  onDismiss: () => void;
  onSettled?: () => void;
  onSubmittingChange: (isSubmitting: boolean) => void;
  testID: string;
};

function SettlementSheetContent({
  rule,
  settledDate,
  onOpenDatePicker,
  onDismiss,
  onSettled,
  onSubmittingChange,
  testID,
}: SettlementSheetContentProps) {
  const { t, locale } = useI18n();
  const { data, settleRecurringOccurrence } = useLedger();
  const { showToast } = useToast();

  const calendar = data?.ledger.calendar ?? 'gregorian';
  const currencyDisplay = data?.settings.currencyDisplay ?? 'toman';
  const initialRemaining =
    rule.kind === 'debt' && data ? debtRemaining(data, rule) : 0;

  const [amountText, setAmountText] = useState(() =>
    rule.kind === 'debt' ? '' : String(rule.amount)
  );
  const [principalText, setPrincipalText] = useState(() =>
    rule.kind === 'debt' ? String(initialRemaining) : ''
  );
  const [interestText, setInterestText] = useState(() =>
    rule.kind === 'debt' ? '0' : ''
  );
  const [note, setNote] = useState('');
  const [fieldErrors, setFieldErrors] = useState<SettlementFieldErrors>({});
  const [formError, setFormError] = useState<TranslationKey | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submittingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const today = todayDateString();
  const remaining =
    rule.kind === 'debt' && data ? debtRemaining(data, rule) : 0;
  const account = data
    ? data.accounts.find((item) => item.id === rule.accountId) ?? null
    : null;
  const accountName = account
    ? account.archived
      ? `${account.name} · ${t('settlement.archived')}`
      : account.name
    : '—';
  const accountHint = !account
    ? t('finance.error.recurring_account_mismatch')
    : account.archived
      ? t('finance.error.recurring_account_archived')
      : undefined;

  const category =
    rule.categoryId !== null && data
      ? data.categories.find((item) => item.id === rule.categoryId) ?? null
      : null;
  const categoryLabel = category
    ? category.archived
      ? `${getCategoryDisplayName(category, t)} · ${t('settlement.archived')}`
      : getCategoryDisplayName(category, t)
    : t('settlement.noCategory');

  function clearFieldError(field: keyof SettlementFieldErrors) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setFormError(null);
  }

  function handleOpenDatePicker() {
    // Opening the picker acknowledges the current date and clears its error
    // (and any stale form error) before the chosen date is confirmed.
    clearFieldError('settledDate');
    onOpenDatePicker();
  }

  function buildInput():
    | { ok: true; input: SettleRecurringInput }
    | { ok: false; errors: SettlementFieldErrors } {
    const errors: SettlementFieldErrors = {};
    if (settledDate > today) {
      errors.settledDate = 'finance.error.recurring_date_future';
    }

    const noteResult = validateTransactionNote(note);
    let noteValue: string | null = null;
    if (!noteResult.ok) {
      errors.note = getFinanceErrorKey(noteResult.error);
    } else {
      noteValue = noteResult.data;
    }

    if (rule.kind === 'debt') {
      const principalParsed =
        principalText.trim() === ''
          ? { ok: true as const, data: 0 }
          : parseIntegerInput(principalText);
      const interestParsed =
        interestText.trim() === ''
          ? { ok: true as const, data: 0 }
          : parseIntegerInput(interestText);

      let principal = 0;
      let interest = 0;
      if (!principalParsed.ok || principalParsed.data > remaining) {
        errors.principal = 'finance.error.recurring_principal_invalid';
      } else {
        principal = principalParsed.data;
      }
      if (!interestParsed.ok) {
        errors.interest = 'finance.error.recurring_interest_invalid';
      } else {
        interest = interestParsed.data;
      }
      if (
        !errors.interest &&
        !errors.principal &&
        principal + interest > MAX_MONEY_AMOUNT
      ) {
        errors.interest = 'finance.error.recurring_interest_invalid';
      }
      if (
        !errors.principal &&
        !errors.interest &&
        principal === 0 &&
        interest === 0
      ) {
        errors.principal = 'finance.error.recurring_payment_zero';
      }

      if (Object.keys(errors).length > 0) {
        return { ok: false, errors };
      }
      return {
        ok: true,
        input: {
          occurrenceDate: rule.currentDueDate,
          settledDate,
          principal,
          interest,
          accountId: rule.accountId,
          note: noteValue,
        },
      };
    }

    const amountParsed = parseIntegerInput(amountText);
    let amount = 0;
    if (!amountParsed.ok || amountParsed.data <= 0) {
      errors.amount = 'finance.error.recurring_amount_invalid';
    } else {
      amount = amountParsed.data;
    }
    if (Object.keys(errors).length > 0) {
      return { ok: false, errors };
    }
    return {
      ok: true,
      input: {
        occurrenceDate: rule.currentDueDate,
        settledDate,
        amount,
        accountId: rule.accountId,
        note: noteValue,
      },
    };
  }

  async function handleSubmit() {
    if (submittingRef.current) return;
    const built = buildInput();
    if (!built.ok) {
      setFieldErrors(built.errors);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    onSubmittingChange(true);
    setFieldErrors({});
    setFormError(null);
    try {
      const result = await settleRecurringOccurrence(rule.id, built.input);
      if (!mountedRef.current) return;
      if (!result.ok) {
        setFormError(getFinanceErrorKey(result.error));
        return;
      }
      showToast(t('settlement.saved'), { tone: 'success' });
      try {
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        ).catch(() => undefined);
      } catch {
        // Haptics are best-effort and never block recording a payment.
      }
      onSettled?.();
      onDismiss();
    } finally {
      submittingRef.current = false;
      onSubmittingChange(false);
      if (mountedRef.current) setIsSubmitting(false);
    }
  }

  const settledDateLabel = formatDate(settledDate, locale, calendar, {
    dateStyle: 'medium',
  });

  return (
    <View className="gap-3">
      <StaticRow
        label={t('settlement.occurrenceLabel')}
        value={formatDate(rule.currentDueDate, locale, calendar, {
          dateStyle: 'medium',
        })}
        testID={`${testID}-occurrence`}
      />

      <StaticRow
        label={t('settlement.accountLabel')}
        value={accountName}
        hint={accountHint}
        testID={`${testID}-account`}
      />

      <DateTrigger
        label={t('settlement.settledDateLabel')}
        value={settledDateLabel}
        error={fieldErrors.settledDate ? t(fieldErrors.settledDate) : undefined}
        onPress={handleOpenDatePicker}
        testID={`${testID}-date-trigger`}
      />

      {rule.kind === 'debt' ? (
        <>
          <AppText role="label" tone="muted" testID={`${testID}-remaining`}>
            {t('settlement.remaining', {
              amount: formatCurrency(remaining, locale, currencyDisplay),
            })}
          </AppText>
          <AmountInput
            label={t('settlement.principalLabel')}
            value={principalText}
            onChangeText={(value) => {
              setPrincipalText(value);
              clearFieldError('principal');
            }}
            error={fieldErrors.principal ? t(fieldErrors.principal) : undefined}
            helper={t('settlement.principalHelper')}
            testID={`${testID}-principal-input`}
          />
          <AmountInput
            label={t('settlement.interestLabel')}
            value={interestText}
            onChangeText={(value) => {
              setInterestText(value);
              clearFieldError('interest');
            }}
            error={fieldErrors.interest ? t(fieldErrors.interest) : undefined}
            helper={t('settlement.interestHelper')}
            testID={`${testID}-interest-input`}
          />
        </>
      ) : (
        <AmountInput
          label={t('settlement.amountLabel')}
          value={amountText}
          onChangeText={(value) => {
            setAmountText(value);
            clearFieldError('amount');
          }}
          error={fieldErrors.amount ? t(fieldErrors.amount) : undefined}
          helper={t('settlement.amountHelper')}
          testID={`${testID}-amount-input`}
        />
      )}

      <StaticRow
        label={t('settlement.categoryLabel')}
        value={categoryLabel}
        testID={`${testID}-category`}
      />

      <TextField
        label={t('settlement.noteLabel')}
        placeholder={t('settlement.notePlaceholder')}
        value={note}
        onChangeText={(value) => {
          setNote(value);
          clearFieldError('note');
        }}
        error={fieldErrors.note ? t(fieldErrors.note) : undefined}
        helper={t('settlement.noteHelper')}
        multiline
        numberOfLines={NOTE_LINES}
        autoCapitalize="sentences"
        inputClassName="min-h-20"
        testID={`${testID}-note-input`}
      />

      {formError ? (
        <AppText
          role="label"
          tone="expense"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID={`${testID}-error`}>
          {t(formError)}
        </AppText>
      ) : null}

      <View className="gap-2 pt-1">
        <Button
          onPress={() => {
            void handleSubmit();
          }}
          loading={isSubmitting}
          disabled={isSubmitting}
          accessibilityState={{
            disabled: isSubmitting,
            busy: isSubmitting,
          }}
          testID={`${testID}-confirm`}
          fullWidth>
          {t('settlement.confirm')}
        </Button>
        <Button
          variant="secondary"
          onPress={onDismiss}
          disabled={isSubmitting}
          testID={`${testID}-cancel`}
          fullWidth>
          {t('common.cancel')}
        </Button>
      </View>
    </View>
  );
}

/**
 * Mark-paid bottom sheet for a recurring rule (spec 06).
 *
 * The bound account and occurrence date are fixed; settlement date, bill
 * amount or debt principal/interest split, category display, and an optional
 * note are shown. A successful settlement records the linked transaction,
 * advances the rule pointer, shows the success toast, and closes the sheet.
 */
export function SettlementSheet({
  visible,
  rule,
  onDismiss,
  onSettled,
  testID = 'settlement-sheet',
}: SettlementSheetProps) {
  const { t } = useI18n();
  const { data } = useLedger();
  const calendar = data?.ledger.calendar ?? 'gregorian';
  const sessionKey = visible && rule ? `${rule.id}:${rule.currentDueDate}` : null;

  const [session, setSession] = useState(sessionKey);
  const [settledDate, setSettledDate] = useState<DateString>(() =>
    todayDateString()
  );
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset sheet-scoped state whenever a new settlement session opens.
  if (session !== sessionKey) {
    setSession(sessionKey);
    setSettledDate(todayDateString());
    setDatePickerOpen(false);
    setIsSubmitting(false);
  }

  function handleDismiss() {
    if (isSubmitting) return;
    onDismiss();
  }

  return (
    <>
      <AppBottomSheet
        visible={visible}
        onDismiss={handleDismiss}
        title={t('settlement.title')}
        testID={testID}>
        {visible && rule ? (
          <SettlementSheetContent
            key={sessionKey}
            rule={rule}
            settledDate={settledDate}
            onOpenDatePicker={() => setDatePickerOpen(true)}
            onDismiss={onDismiss}
            onSettled={onSettled}
            onSubmittingChange={setIsSubmitting}
            testID={testID}
          />
        ) : null}
      </AppBottomSheet>

      {rule ? (
        <DatePickerSheet
          visible={visible && datePickerOpen}
          onDismiss={() => setDatePickerOpen(false)}
          value={settledDate}
          calendar={calendar}
          onConfirm={(date) => setSettledDate(date)}
          title={t('settlement.datePickerTitle')}
          maximumDate={todayDateString()}
          testID={`${testID}-date-picker`}
        />
      ) : null}
    </>
  );
}
