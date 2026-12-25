import { Host, Picker } from '@expo/ui';
import { useState } from 'react';
import { View } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  daysInMonth,
  fromCalendarDate,
  isValidCalendarDate,
  isValidDateString,
  toCalendarDate,
  todayDateString,
  type CalendarDate,
} from '@/lib/finance/calendar';
import type { Calendar, DateString } from '@/lib/finance/types';
import { formatDate, formatNumber, useI18n, type Locale } from '@/lib/i18n';
import { getNativeColors, resolveScheme } from '@/theme/native-colors';

import { AppBottomSheet } from './bottom-sheet';
import { AppText } from './app-text';
import { Button } from './button';

export type DatePickerSheetProps = {
  visible: boolean;
  onDismiss: () => void;
  /** Canonical ledger day (`YYYY-MM-DD`, Gregorian ISO). */
  value: DateString;
  /** Ledger's canonical calendar; never derived from the UI locale. */
  calendar: Calendar;
  onConfirm: (date: DateString) => void;
  title: string;
  minimumDate?: DateString;
  maximumDate?: DateString;
  testID?: string;
};

const INTL_LOCALE: Record<Locale, string> = {
  fa: 'fa-IR',
  en: 'en-US',
};

const CALENDAR_EXTENSION: Record<Calendar, string> = {
  jalali: 'persian',
  gregorian: 'gregory',
};

const monthLabelCache = new Map<string, string[]>();

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function formatYear(
  year: number,
  locale: Locale,
  digits: 'latin' | 'persian' | undefined
): string {
  // A year is an identifier rather than a quantity: keep the active digits but
  // never insert thousands grouping separators (e.g. `۱۴۰۵`, not `۱٬۴۰۵`).
  return formatNumber(year, locale, digits).replace(/[٬,]/g, '');
}

function clampInt(value: number, fallback: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return clamp(fallback, min, max);
  return clamp(Math.trunc(value), min, max);
}

function clampDateString(
  date: DateString,
  minimumDate?: DateString,
  maximumDate?: DateString
): DateString {
  if (minimumDate && date < minimumDate) return minimumDate;
  if (maximumDate && date > maximumDate) return maximumDate;
  return date;
}

/**
 * Localized long month names for the active calendar + locale. A `Date` is
 * built at local noon from the calendar month's first day so timezone offsets
 * never shift it into the neighbouring month.
 */
function getMonthLabels(locale: Locale, calendar: Calendar): string[] {
  const cacheKey = `${locale}:${calendar}`;
  const cached = monthLabelCache.get(cacheKey);
  if (cached) return cached;

  const intlLocale = `${INTL_LOCALE[locale]}-u-ca-${CALENDAR_EXTENSION[calendar]}`;
  const formatter = new Intl.DateTimeFormat(intlLocale, { month: 'long' });
  // Month names are stable across years; pick a supported reference year.
  const referenceYear = calendar === 'jalali' ? 1405 : 2026;

  const labels = Array.from({ length: 12 }, (_, index) => {
    const dateString = fromCalendarDate(
      { year: referenceYear, month: index + 1, day: 1 },
      calendar
    );
    const [year, month, day] = dateString.split('-').map(Number);
    return formatter.format(new Date(year, month - 1, day, 12));
  });
  monthLabelCache.set(cacheKey, labels);
  return labels;
}

/**
 * Shared calendar-aware date picker sheet built from three `@expo/ui` Picker
 * wheels. Dates are read and written as canonical Gregorian ISO `DateString`s,
 * while months, days, year lengths and labels render in the ledger's canonical
 * `calendar` (`jalali` or `gregorian`). Selections are clamped to
 * `minimumDate..maximumDate` and never exceed today.
 */
export function DatePickerSheet({
  visible,
  onDismiss,
  value,
  calendar,
  onConfirm,
  title,
  minimumDate,
  maximumDate,
  testID,
}: DatePickerSheetProps) {
  const { t, locale, isRtl, digits } = useI18n();
  const scheme = useColorScheme();
  const colors = getNativeColors(scheme);

  const today = todayDateString();
  // Future dates are never selectable, even if a caller passes a later max.
  const rawMax =
    maximumDate && isValidDateString(maximumDate) ? maximumDate : today;
  const maxDate: DateString = rawMax < today ? rawMax : today;
  const rawMin =
    minimumDate && isValidDateString(minimumDate) ? minimumDate : undefined;
  const minDate: DateString | undefined =
    rawMin !== undefined && rawMin <= maxDate ? rawMin : undefined;

  const resolveDate = (candidate?: DateString): DateString => {
    const base =
      candidate && isValidDateString(candidate) ? candidate : today;
    return clampDateString(base, minDate, maxDate);
  };

  const toDraft = (candidate?: DateString): CalendarDate => {
    const resolved = resolveDate(candidate);
    try {
      return toCalendarDate(resolved, calendar);
    } catch {
      return toCalendarDate(resolveDate(today), calendar);
    }
  };

  const initialDraft = toDraft(value);
  const [draft, setDraft] = useState<CalendarDate>(() => initialDraft);
  const [wasVisible, setWasVisible] = useState(visible);

  // Reset the draft to the current value whenever the sheet opens.
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setDraft(toDraft(value));
  }

  const minCal = minDate ? toCalendarDate(minDate, calendar) : null;
  const maxCal = toCalendarDate(maxDate, calendar);

  const minYear = minCal
    ? minCal.year
    : Math.min(maxCal.year - 20, initialDraft.year);
  const maxYear = maxCal.year;

  const allowedMonthRange = (year: number): [number, number] => {
    const low = minCal && year === minCal.year ? minCal.month : 1;
    const high = maxCal && year === maxCal.year ? maxCal.month : 12;
    return low <= high ? [low, high] : [high, high];
  };

  const allowedDayRange = (year: number, month: number): [number, number] => {
    const monthLength = daysInMonth(year, month, calendar);
    const low =
      minCal && year === minCal.year && month === minCal.month
        ? minCal.day
        : 1;
    const high =
      maxCal && year === maxCal.year && month === maxCal.month
        ? Math.min(monthLength, maxCal.day)
        : monthLength;
    return low <= high ? [low, high] : [high, high];
  };

  const years = Array.from(
    { length: Math.max(1, maxYear - minYear + 1) },
    (_, index) => minYear + index
  );
  const monthLabels = getMonthLabels(locale, calendar);

  const safeYear = clamp(draft.year, minYear, maxYear);
  const [monthMin, monthMax] = allowedMonthRange(safeYear);
  const safeMonth = clamp(draft.month, monthMin, monthMax);
  const [dayMin, dayMax] = allowedDayRange(safeYear, safeMonth);
  const safeDay = clamp(draft.day, dayMin, dayMax);

  const months = Array.from(
    { length: Math.max(1, monthMax - monthMin + 1) },
    (_, index) => {
      const month = monthMin + index;
      return { value: month, label: monthLabels[month - 1] };
    }
  );
  const days = Array.from(
    { length: Math.max(1, dayMax - dayMin + 1) },
    (_, index) => dayMin + index
  );

  const setYear = (next: number) =>
    setDraft((current) => {
      const year = clampInt(next, current.year, minYear, maxYear);
      const [mMin, mMax] = allowedMonthRange(year);
      const month = clamp(current.month, mMin, mMax);
      const [dMin, dMax] = allowedDayRange(year, month);
      const day = clamp(current.day, dMin, dMax);
      return { year, month, day };
    });

  const setMonth = (next: number) =>
    setDraft((current) => {
      const [mMin, mMax] = allowedMonthRange(current.year);
      const month = clampInt(next, current.month, mMin, mMax);
      const [dMin, dMax] = allowedDayRange(current.year, month);
      const day = clamp(current.day, dMin, dMax);
      return { ...current, month, day };
    });

  const setDay = (next: number) =>
    setDraft((current) => {
      const [dMin, dMax] = allowedDayRange(current.year, current.month);
      const day = clampInt(next, current.day, dMin, dMax);
      return { ...current, day };
    });

  const selectedDate: DateString | null = (() => {
    const candidate: CalendarDate = {
      year: safeYear,
      month: safeMonth,
      day: safeDay,
    };
    if (!isValidCalendarDate(candidate, calendar)) return null;
    try {
      const date = fromCalendarDate(candidate, calendar);
      if (minDate && date < minDate) return null;
      if (date > maxDate) return null;
      return date;
    } catch {
      return null;
    }
  })();

  const previewDate = selectedDate ?? maxDate;
  const previewText = formatDate(previewDate, locale, calendar, { digits });

  const handleToday = () => {
    setDraft(toDraft(today));
  };

  const handleConfirm = () => {
    if (!selectedDate) return;
    onConfirm(selectedDate);
    onDismiss();
  };

  const calendarProps = {
    colorScheme: resolveScheme(scheme),
    seedColor: colors.primary,
    layoutDirection: isRtl ? ('rightToLeft' as const) : ('leftToRight' as const),
    matchContents: { vertical: true as const },
  };

  const idPrefix = testID ?? 'date-picker';

  return (
    <AppBottomSheet visible={visible} onDismiss={onDismiss} title={title} testID={testID}>
      <AppText
        role="label"
        tone="muted"
        testID={`${idPrefix}-preview`}
        accessibilityLiveRegion="polite">
        {previewText}
      </AppText>
      <View className="flex-row gap-2">
        <View className="flex-1">
          <Host {...calendarProps} style={{ width: '100%' }}>
            <Picker
              testID={`${idPrefix}-day`}
              selectedValue={safeDay}
              onValueChange={(next) => setDay(Number(next))}
              appearance="wheel"
              accessibilityLabel={title}>
              {days.map((day) => (
                <Picker.Item
                  key={day}
                  label={formatNumber(day, locale, digits)}
                  value={day}
                />
              ))}
            </Picker>
          </Host>
        </View>
        <View className="flex-1">
          <Host {...calendarProps} style={{ width: '100%' }}>
            <Picker
              testID={`${idPrefix}-month`}
              selectedValue={safeMonth}
              onValueChange={(next) => setMonth(Number(next))}
              appearance="wheel"
              accessibilityLabel={title}>
              {months.map((month) => (
                <Picker.Item
                  key={month.value}
                  label={month.label}
                  value={month.value}
                />
              ))}
            </Picker>
          </Host>
        </View>
        <View className="flex-1">
          <Host {...calendarProps} style={{ width: '100%' }}>
            <Picker
              testID={`${idPrefix}-year`}
              selectedValue={safeYear}
              onValueChange={(next) => setYear(Number(next))}
              appearance="wheel"
              accessibilityLabel={title}>
              {years.map((year) => (
                <Picker.Item
                  key={year}
                  label={formatYear(year, locale, digits)}
                  value={year}
                />
              ))}
            </Picker>
          </Host>
        </View>
      </View>
      <View className="gap-3">
        <Button variant="secondary" className="w-full" onPress={handleToday}>
          {t('common.today')}
        </Button>
        <View className="flex-row gap-3">
          <Button variant="secondary" className="flex-1" onPress={onDismiss}>
            {t('common.cancel')}
          </Button>
          <Button
            className="flex-1"
            disabled={!selectedDate}
            onPress={handleConfirm}>
            {t('common.done')}
          </Button>
        </View>
      </View>
    </AppBottomSheet>
  );
}
