import { View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl, type SegmentedOption } from '@/components/ui/segmented-control';
import { formatDate, useI18n } from '@/lib/i18n';

import type { OnboardingCalendar } from '../types';

/** Fixed, calendar-neutral sample day so the preview never depends on "today". */
const SAMPLE_DATE = '2026-11-20';

export type CalendarPickerProps = {
  value: OnboardingCalendar;
  onChange: (calendar: OnboardingCalendar) => void;
};

/**
 * Calendar confirmation with a live sample date. The sample is formatted from
 * the explicit calendar choice plus the active UI locale, never derived one
 * from the other.
 */
export function CalendarPicker({ value, onChange }: CalendarPickerProps) {
  const { t, locale, digits } = useI18n();

  const options: readonly SegmentedOption<OnboardingCalendar>[] = [
    {
      value: 'jalali',
      label: t('onboarding.calendar.jalali'),
      testID: 'onboarding-calendar-jalali',
    },
    {
      value: 'gregorian',
      label: t('onboarding.calendar.gregorian'),
      testID: 'onboarding-calendar-gregorian',
    },
  ];

  return (
    <View className="gap-3">
      <SectionHeader title={t('onboarding.calendar.title')} />
      <SegmentedControl<OnboardingCalendar>
        options={options}
        value={value}
        onChange={onChange}
        accessibilityLabel={t('onboarding.calendar.title')}
        testID="onboarding-calendar-control"
      />
      <AppText role="caption" tone="muted" testID="onboarding-calendar-meaning">
        {t('onboarding.calendar.meaning')}
      </AppText>
      <View
        testID="onboarding-calendar-sample-box"
        className="gap-1 rounded-control border border-border bg-surface px-4 py-3">
        <AppText role="caption" tone="muted">
          {t('onboarding.calendar.sampleLabel')}
        </AppText>
        <AppText role="label" testID="onboarding-calendar-sample">
          {formatDate(SAMPLE_DATE, locale, value, { digits })}
        </AppText>
      </View>
    </View>
  );
}
