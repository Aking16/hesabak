import { Host, Switch } from '@expo/ui';
import { View } from 'react-native';

import { AmountText } from '@/components/ui/amount-text';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListGroup, ListRow } from '@/components/ui/list';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useToast } from '@/components/ui/toast';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAppearance } from '@/lib/appearance/appearance-context';
import type { Calendar } from '@/lib/finance/types';
import { todayDateString } from '@/lib/finance/calendar';
import { useI18n } from '@/lib/i18n';
import type {
  AppearancePatch,
  CurrencyDisplay,
  DigitStyle,
  FontScale,
  Language,
  ThemeMode,
} from '@/lib/settings/types';
import { nativeColors, resolveScheme } from '@/theme/native-colors';

const THEME_OPTIONS: readonly { value: ThemeMode; labelKey: 'settings.appearance.theme.system' | 'settings.appearance.theme.light' | 'settings.appearance.theme.dark' }[] = [
  { value: 'system', labelKey: 'settings.appearance.theme.system' },
  { value: 'light', labelKey: 'settings.appearance.theme.light' },
  { value: 'dark', labelKey: 'settings.appearance.theme.dark' },
];

const FONT_SCALE_OPTIONS: readonly { value: FontScale; labelKey: 'settings.appearance.fontSize.small' | 'settings.appearance.fontSize.medium' | 'settings.appearance.fontSize.large' }[] = [
  { value: 'small', labelKey: 'settings.appearance.fontSize.small' },
  { value: 'medium', labelKey: 'settings.appearance.fontSize.medium' },
  { value: 'large', labelKey: 'settings.appearance.fontSize.large' },
];

const LANGUAGE_OPTIONS: readonly { value: Language; labelKey: 'settings.appearance.language.fa' | 'settings.appearance.language.en' }[] = [
  { value: 'fa', labelKey: 'settings.appearance.language.fa' },
  { value: 'en', labelKey: 'settings.appearance.language.en' },
];

const DIGIT_OPTIONS: readonly { value: DigitStyle; labelKey: 'settings.appearance.digits.latin' | 'settings.appearance.digits.persian' }[] = [
  { value: 'latin', labelKey: 'settings.appearance.digits.latin' },
  { value: 'persian', labelKey: 'settings.appearance.digits.persian' },
];

const CALENDAR_OPTIONS: readonly { value: Calendar; labelKey: 'settings.appearance.calendar.gregorian' | 'settings.appearance.calendar.jalali' }[] = [
  { value: 'gregorian', labelKey: 'settings.appearance.calendar.gregorian' },
  { value: 'jalali', labelKey: 'settings.appearance.calendar.jalali' },
];

const CURRENCY_SAMPLE_AMOUNT = 12500;

/**
 * Settings → Appearance section (specs/02-APPEARANCE.md, specs/10-SETTINGS.md).
 * Every change persists optimistically through `updateAppearance`; a failed
 * write reverts the control in the provider and shows a translated toast here.
 */
export function AppearanceSection() {
  const { settings, updateAppearance, reload, loadError } = useAppearance();
  const { showToast } = useToast();
  const { t, isRtl, formatDate, formatNumber } = useI18n();
  const scheme = resolveScheme(useColorScheme());
  const colors = nativeColors[scheme];
  const layoutDirection = isRtl ? 'rightToLeft' : 'leftToRight';

  const handleUpdate = async (patch: AppearancePatch) => {
    const result = await updateAppearance(patch);
    if (!result.ok) {
      showToast(t('appearance.error.saveFailed'), { tone: 'error' });
    }
  };

  const handleRialChange = (enabled: boolean) => {
    const currencyDisplay: CurrencyDisplay = enabled ? 'rial' : 'toman';
    void handleUpdate({ currencyDisplay });
  };

  return (
    <View className="gap-3">
      <SectionHeader title={t('settings.appearance.title')} />

      {loadError ? (
        <Card testID="appearance-load-error" className="gap-3 border-warning">
          <AppText role="label" tone="warning" accessibilityRole="alert">
            {t('settings.appearance.loadError')}
          </AppText>
          <Button
            variant="secondary"
            size="sm"
            onPress={() => {
              void reload();
            }}>
            {t('common.retry')}
          </Button>
        </Card>
      ) : null}

      <ListGroup>
        <View className="gap-2 px-4 py-4">
          <AppText role="label">{t('settings.appearance.theme.label')}</AppText>
          <SegmentedControl
            testID="appearance-theme"
            accessibilityLabel={t('settings.appearance.theme.label')}
            value={settings.theme}
            onChange={(theme) => {
              void handleUpdate({ theme });
            }}
            options={THEME_OPTIONS.map((option) => ({
              value: option.value,
              label: t(option.labelKey),
              testID: `appearance-theme-${option.value}`,
            }))}
          />
        </View>

        <View className="gap-2 px-4 py-4">
          <AppText role="label">{t('settings.appearance.fontSize.label')}</AppText>
          <SegmentedControl
            testID="appearance-font-size"
            accessibilityLabel={t('settings.appearance.fontSize.label')}
            value={settings.fontScale}
            onChange={(fontScale) => {
              void handleUpdate({ fontScale });
            }}
            options={FONT_SCALE_OPTIONS.map((option) => ({
              value: option.value,
              label: t(option.labelKey),
              testID: `appearance-font-size-${option.value}`,
            }))}
          />
          <AppText testID="appearance-font-preview" role="body" tone="muted">
            {t('settings.appearance.fontSize.preview')}
          </AppText>
        </View>

        <View className="gap-2 px-4 py-4">
          <AppText role="label">{t('settings.appearance.language.label')}</AppText>
          <SegmentedControl
            testID="appearance-language"
            accessibilityLabel={t('settings.appearance.language.label')}
            value={settings.language}
            onChange={(language) => {
              void handleUpdate({ language });
            }}
            options={LANGUAGE_OPTIONS.map((option) => ({
              value: option.value,
              label: t(option.labelKey),
              testID: `appearance-language-${option.value}`,
            }))}
          />
        </View>

        <ListRow
          title={t('settings.appearance.currency.label')}
          subtitle={t('settings.appearance.currency.subtitle')}
          trailing={
            <Host
              colorScheme={scheme}
              seedColor={colors.primary}
              layoutDirection={layoutDirection}
              matchContents>
              <Switch
                value={settings.currencyDisplay === 'rial'}
                onValueChange={handleRialChange}
                testID="appearance-currency-switch"
              />
            </Host>
          }
        />

        <View className="gap-2 px-4 py-4">
          <AppText role="label">{t('settings.appearance.digits.label')}</AppText>
          <SegmentedControl
            testID="appearance-digits"
            accessibilityLabel={t('settings.appearance.digits.label')}
            value={settings.digits}
            onChange={(digits) => {
              void handleUpdate({ digits });
            }}
            options={DIGIT_OPTIONS.map((option) => ({
              value: option.value,
              label: t(option.labelKey),
              testID: `appearance-digits-${option.value}`,
            }))}
          />
          <AppText testID="appearance-digits-preview" role="body" tone="muted">
            {t('settings.appearance.digits.preview')}: {formatNumber(1234567)}
          </AppText>
        </View>

        <View className="gap-2 px-4 py-4">
          <AppText role="label">{t('settings.appearance.calendar.label')}</AppText>
          <SegmentedControl
            testID="appearance-calendar"
            accessibilityLabel={t('settings.appearance.calendar.label')}
            value={settings.calendar}
            onChange={(calendar) => {
              void handleUpdate({ calendar });
            }}
            options={CALENDAR_OPTIONS.map((option) => ({
              value: option.value,
              label: t(option.labelKey),
              testID: `appearance-calendar-${option.value}`,
            }))}
          />
          <AppText testID="appearance-calendar-preview" role="body" tone="muted">
            {t('settings.appearance.calendar.preview')}:{' '}
            {formatDate(todayDateString(), { dateStyle: 'long' })}
          </AppText>
        </View>
      </ListGroup>

      <View
        testID="appearance-currency-preview"
        className="flex-row flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3">
        <AppText role="caption" tone="muted">
          {t('settings.appearance.currency.sample')}
        </AppText>
        <AmountText amount={CURRENCY_SAMPLE_AMOUNT} showUnit />
      </View>
    </View>
  );
}
