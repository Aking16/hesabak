import { Host, Picker } from '@expo/ui';
import { useMemo, useState } from 'react';
import { View, useColorScheme } from 'react-native';

import { formatNumber, useI18n } from '@/lib/i18n';
import { getNativeColors, resolveScheme } from '@/theme/native-colors';

import { AppBottomSheet } from './bottom-sheet';
import { Button } from './button';

export type DatePickerSheetProps = {
  visible: boolean;
  onDismiss: () => void;
  value: Date;
  onConfirm: (date: Date) => void;
  title: string;
  minimumDate?: Date;
  maximumDate?: Date;
  testID?: string;
};

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/**
 * Shared date picker sheet built from three `@expo/ui` Pickers. The calendar
 * label formatting follows the locale; canonical Jalali date mapping lands
 * with the transactions feature.
 */
export function DatePickerSheet({
  visible,
  onDismiss,
  value,
  onConfirm,
  title,
  minimumDate,
  maximumDate,
  testID,
}: DatePickerSheetProps) {
  const { t, locale, isRtl } = useI18n();
  const scheme = useColorScheme();
  const colors = getNativeColors(scheme);

  const [draft, setDraft] = useState(() => ({
    year: value.getFullYear(),
    month: value.getMonth(),
    day: value.getDate(),
  }));
  const [wasVisible, setWasVisible] = useState(visible);

  // Reset the draft to the current value whenever the sheet opens.
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setDraft({
        year: value.getFullYear(),
        month: value.getMonth(),
        day: value.getDate(),
      });
    }
  }

  const { year, month, day } = draft;
  const setYear = (next: number) => setDraft((current) => ({ ...current, year: next }));
  const setMonth = (next: number) => setDraft((current) => ({ ...current, month: next }));
  const setDay = (next: number) => setDraft((current) => ({ ...current, day: next }));

  const minYear = minimumDate?.getFullYear() ?? 2000;
  const maxYear = maximumDate?.getFullYear() ?? new Date().getFullYear() + 10;
  const years = useMemo(
    () => Array.from({ length: Math.max(1, maxYear - minYear + 1) }, (_, i) => minYear + i),
    [maxYear, minYear]
  );
  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        value: index,
        label: new Intl.DateTimeFormat(locale === 'fa' ? 'fa-IR' : 'en-US', {
          month: 'long',
        }).format(new Date(2026, index, 1)),
      })),
    [locale]
  );
  const maxDay = daysInMonth(year, month);
  const days = useMemo(
    () => Array.from({ length: maxDay }, (_, i) => i + 1),
    [maxDay]
  );
  const safeDay = Math.min(day, maxDay);

  const calendarProps = {
    colorScheme: resolveScheme(scheme),
    seedColor: colors.primary,
    layoutDirection: isRtl ? ('rightToLeft' as const) : ('leftToRight' as const),
    matchContents: { vertical: true as const },
  };

  return (
    <AppBottomSheet visible={visible} onDismiss={onDismiss} title={title} testID={testID}>
      <View className="flex-row gap-2">
        <View className="flex-1">
          <Host {...calendarProps} style={{ width: '100%' }}>
            <Picker
              selectedValue={day}
              onValueChange={(next) => setDay(Number(next))}
              appearance="wheel"
              accessibilityLabel={title}>
              {days.map((d) => (
                <Picker.Item key={d} label={formatNumber(d, locale)} value={d} />
              ))}
            </Picker>
          </Host>
        </View>
        <View className="flex-1">
          <Host {...calendarProps} style={{ width: '100%' }}>
            <Picker
              selectedValue={month}
              onValueChange={(next) => setMonth(Number(next))}
              appearance="wheel"
              accessibilityLabel={title}>
              {months.map((m) => (
                <Picker.Item key={m.value} label={m.label} value={m.value} />
              ))}
            </Picker>
          </Host>
        </View>
        <View className="flex-1">
          <Host {...calendarProps} style={{ width: '100%' }}>
            <Picker
              selectedValue={year}
              onValueChange={(next) => setYear(Number(next))}
              appearance="wheel"
              accessibilityLabel={title}>
              {years.map((y) => (
                <Picker.Item key={y} label={formatNumber(y, locale)} value={y} />
              ))}
            </Picker>
          </Host>
        </View>
      </View>
      <View className="flex-row gap-3">
        <Button
          variant="secondary"
          className="flex-1"
          onPress={() => {
            const today = new Date();
            setDraft({
              year: today.getFullYear(),
              month: today.getMonth(),
              day: today.getDate(),
            });
          }}>
          {t('common.today')}
        </Button>
        <Button
          className="flex-1"
          onPress={() => {
            onConfirm(new Date(year, month, safeDay));
            onDismiss();
          }}>
          {t('common.done')}
        </Button>
      </View>
    </AppBottomSheet>
  );
}
