import { Host, Picker, Switch } from '@expo/ui';
import { useState, type ReactNode } from 'react';
import { ScrollView, View, useColorScheme } from 'react-native';

import { GlassCanvas } from '@/components/shell/glass-canvas';
import { AmountInput } from '@/components/ui/amount-input';
import { AmountText } from '@/components/ui/amount-text';
import { AppIcon, IconTile, icon } from '@/components/ui/app-icon';
import { AppText, type AppTextRole } from '@/components/ui/app-text';
import { AppBottomSheet } from '@/components/ui/bottom-sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { DatePickerSheet } from '@/components/ui/date-picker-sheet';
import { GlassSurface } from '@/components/ui/glass-surface';
import { GradientFill } from '@/components/ui/gradient-fill';
import { IconButton } from '@/components/ui/icon-button';
import { ListGroup, ListRow } from '@/components/ui/list';
import { PickerSheet } from '@/components/ui/picker-sheet';
import { ProgressBar } from '@/components/ui/progress-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states';
import { TextField } from '@/components/ui/text-field';
import { useToast } from '@/components/ui/toast';
import { todayDateString } from '@/lib/finance/calendar';
import { formatNumber, formatDate, useI18n } from '@/lib/i18n';
import { nativeColors, resolveScheme } from '@/theme/native-colors';

const TOKEN_KEYS = [
  'background',
  'surface',
  'surfaceRaised',
  'surfaceSunken',
  'border',
  'borderStrong',
  'text',
  'textMuted',
  'primary',
  'glass',
  'glassRaised',
  'glassSunken',
  'hairline',
] as const;

const TYPE_ROLES: { role: AppTextRole; label: string; sample: string; sampleEn: string }[] = [
  { role: 'display', label: 'display · 34/44 · 700', sample: '۱۲٬۵۰۰٬۰۰۰', sampleEn: '12,500,000' },
  { role: 'title', label: 'title · 24/34 · 700', sample: 'حسابک', sampleEn: 'Hesabak' },
  { role: 'heading', label: 'heading · 18/28 · 600', sample: 'بخش‌های اصلی', sampleEn: 'Main sections' },
  { role: 'body', label: 'body · 16/26 fa · 16/24 en · 400', sample: 'شیشهٔ شبانه', sampleEn: 'Nocturne glass' },
  { role: 'label', label: 'label · 14/22 · 500', sample: 'برچسب کنار مبلغ', sampleEn: 'Row label' },
  { role: 'caption', label: 'caption · 12/18 · 400', sample: 'توضیح کوتاه', sampleEn: 'Helper caption' },
  { role: 'money-row', label: 'money-row · 16/24 · 600', sample: '−۴۸۰٬۰۰۰', sampleEn: '-480,000' },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <SectionHeader title={title} />
      {children}
    </View>
  );
}

export function DesignGalleryScreen() {
  const { locale, isRtl, t } = useI18n();
  const scheme = resolveScheme(useColorScheme());
  const colors = nativeColors[scheme];
  const { showToast } = useToast();

  const [switchOn, setSwitchOn] = useState(true);
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month');
  const [sheetVisible, setSheetVisible] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerValue, setPickerValue] = useState<'day' | 'week' | 'month'>('month');
  const [dateVisible, setDateVisible] = useState(false);
  const [dateValue, setDateValue] = useState(() => todayDateString());

  const handleDemoPress = () => {
    showToast(t('design.toastMessage'), { tone: 'success' });
  };

  const sample = locale === 'fa' ? (value: string, fallback: string) => value : (_value: string, fallback: string) => fallback;

  return (
    <GlassCanvas>
      <ScrollView className="flex-1" contentContainerClassName="gap-8 p-4 pb-16">
        <Section title={t('design.tokens')}>
          <View className="flex-row flex-wrap gap-2">
            {TOKEN_KEYS.map((key) => (
              <View key={key} className="w-[47%] gap-1">
                <View
                  className="h-12 rounded-chip border border-border"
                  style={{ backgroundColor: colors[key] }}
                />
                <AppText role="caption" tone="muted">
                  {key} · {colors[key]}
                </AppText>
              </View>
            ))}
          </View>
          <View className="flex-row flex-wrap gap-2">
            {colors.chart.map((colour, index) => (
              <View key={colour} className="w-[30%] gap-1">
                <View
                  className="h-10 rounded-chip border border-border"
                  style={{ backgroundColor: colour }}
                />
                <AppText role="caption" tone="muted">
                  chart-{index + 1} · {colour}
                </AppText>
              </View>
            ))}
          </View>
        </Section>

        <Section title={t('design.glass')}>
          <Card size="hero" className="gap-1.5">
            <AppText role="label" tone="muted">
              {t('design.glassHero')}
            </AppText>
            <AppText role="title">{t('design.sampleTitle')}</AppText>
          </Card>
          <GlassSurface radius="card" className="gap-1 p-4">
            <AppText role="label" tone="muted">
              {t('design.glassCard')}
            </AppText>
            <AppText role="body">{t('design.sampleSubtitle')}</AppText>
          </GlassSurface>
          <View className="flex-row gap-3">
            <GlassSurface radius="card" variant="raised" className="flex-1 gap-1 p-4">
              <AppText role="caption" tone="muted">
                {t('design.glassRaised')}
              </AppText>
              <AppText role="label">{t('design.sampleTitle')}</AppText>
            </GlassSurface>
            <GlassSurface radius="card" variant="sunken" className="flex-1 gap-1 p-4">
              <AppText role="caption" tone="muted">
                {t('design.glassSunken')}
              </AppText>
              <AppText role="label">{t('design.sampleTitle')}</AppText>
            </GlassSurface>
          </View>
          <View className="flex-row gap-3">
            <View className="flex-1 gap-1">
              <View className="h-12 overflow-hidden rounded-control">
                <GradientFill tone="primary" style={{ flex: 1 }} />
              </View>
              <AppText role="caption" tone="muted">
                {t('design.gradientPrimary')}
              </AppText>
            </View>
            <View className="flex-1 gap-1">
              <View className="h-12 overflow-hidden rounded-control">
                <GradientFill tone="destructive" style={{ flex: 1 }} />
              </View>
              <AppText role="caption" tone="muted">
                {t('design.gradientDestructive')}
              </AppText>
            </View>
          </View>
        </Section>

        <Section title={t('design.typography')}>
          <Card className="gap-4">
            {TYPE_ROLES.map((item) => (
              <View key={item.role} className="gap-1">
                <AppText role="caption" tone="muted">
                  {item.label}
                </AppText>
                <AppText role={item.role}>{sample(item.sample, item.sampleEn)}</AppText>
              </View>
            ))}
            <View className="gap-1">
              <AppText role="caption" tone="muted">
                {formatDate(dateValue, locale, locale === 'fa' ? 'jalali' : 'gregorian')} ·{' '}
                {formatNumber(12500000, locale)}
              </AppText>
              <AmountText amount={1250000} kind="income" showUnit />
            </View>
          </Card>
        </Section>

        <Section title={t('design.buttons')}>
          <View className="flex-row flex-wrap gap-2">
            <Button onPress={handleDemoPress}>{t('design.save')}</Button>
            <Button variant="secondary" onPress={handleDemoPress}>
              {t('design.secondary')}
            </Button>
            <Button variant="ghost" onPress={handleDemoPress}>
              {t('design.ghost')}
            </Button>
            <Button variant="destructive" onPress={handleDemoPress}>
              {t('design.destructive')}
            </Button>
            <Button disabled>{t('design.disabled')}</Button>
            <Button loading>{t('design.loading')}</Button>
          </View>
          <View className="flex-row items-center gap-2">
            <Button size="sm" onPress={handleDemoPress}>
              sm
            </Button>
            <Button size="md" onPress={handleDemoPress}>
              md
            </Button>
            <Button size="lg" onPress={handleDemoPress}>
              lg
            </Button>
            <IconButton
              icon={icon('plus', 'add')}
              accessibilityLabel={t('common.add')}
              variant="secondary"
            />
            <IconButton
              icon={icon('xmark', 'close')}
              accessibilityLabel={t('common.close')}
              variant="ghost"
            />
          </View>
        </Section>

        <Section title={t('design.inputs')}>
          <TextField
            label={t('design.sheetInputLabel')}
            placeholder={t('design.sheetInputPlaceholder')}
            helper={t('design.sampleSubtitle')}
          />
          <AmountInput
            label={t('design.sheetInputLabel')}
            placeholder={t('design.sheetInputPlaceholder')}
          />
          <TextField
            label={t('auth.signIn.passwordLabel')}
            placeholder={t('auth.signIn.passwordPlaceholder')}
            secure
          />
          <TextField
            label={t('design.sampleTitle')}
            placeholder={t('design.sampleSubtitle')}
            error={t('auth.error.emailInvalid')}
          />
        </Section>

        <Section title={t('design.chips')}>
          <View className="flex-row flex-wrap gap-2">
            <Chip label={t('design.periodMonth')} selected onPress={() => {}} />
            <Chip label={t('design.periodWeek')} onPress={() => {}} />
            <Chip
              label={t('design.sampleTitle')}
              icon={icon('tag', 'sell')}
              onRemove={() => {}}
              removeAccessibilityLabel={t('common.close')}
            />
          </View>
          <View className="flex-row flex-wrap gap-2">
            <Badge label={t('placeholder.comingSoon')} tone="primary" />
            <Badge label={t('common.income')} tone="income" />
            <Badge label={t('common.expense')} tone="expense" />
            <Badge label={t('common.transfer')} tone="transfer" />
            <Badge label={t('common.today')} tone="warning" />
          </View>
        </Section>

        <Section title={t('design.segmented')}>
          <SegmentedControl
            accessibilityLabel={t('design.pickerTitle')}
            value={period}
            onChange={setPeriod}
            options={[
              { value: 'day', label: t('design.periodDay') },
              { value: 'week', label: t('design.periodWeek') },
              { value: 'month', label: t('design.periodMonth') },
            ]}
          />
          <SegmentedControl
            disabled
            accessibilityLabel={t('design.segmented')}
            value="month"
            onChange={() => {}}
            options={[
              { value: 'day', label: t('design.periodDay') },
              { value: 'week', label: t('design.periodWeek') },
              { value: 'month', label: t('design.periodMonth') },
            ]}
          />
        </Section>

        <Section title={t('design.progress')}>
          <ProgressBar
            progress={0.68}
            tone="primary"
            accessibilityLabel={t('design.progress')}
            accessibilityValueText="68%"
          />
          <ProgressBar
            progress={1}
            tone="warning"
            accessibilityLabel={t('design.progress')}
            accessibilityValueText="100%"
          />
          <ProgressBar
            progress={0.35}
            tone="expense"
            accessibilityLabel={t('design.progress')}
            accessibilityValueText="35%"
          />
          <View className="flex-row flex-wrap items-center gap-4">
            <AmountText amount={250000} kind="income" />
            <AmountText amount={480000} kind="expense" />
            <AmountText amount={1200000} kind="transfer" />
            <AmountText amount={900000} kind="neutral" showUnit />
          </View>
        </Section>

        <Section title={t('design.lists')}>
          <ListGroup>
            <ListRow
              title={t('design.sampleTitle')}
              subtitle={t('design.sampleSubtitle')}
              leading={<IconTile icon={icon('wallet.bifold', 'account_balance_wallet')} tone="primary" />}
              trailing={<AmountText amount={1250000} kind="expense" />}
              showChevron
              onPress={handleDemoPress}
            />
            <ListRow
              title={t('design.switchLabel')}
              subtitle={t('design.switchHint')}
              trailing={
                <Host
                  colorScheme={scheme}
                  seedColor={colors.primary}
                  layoutDirection={isRtl ? 'rightToLeft' : 'leftToRight'}
                  matchContents>
                  <Switch
                    value={switchOn}
                    onValueChange={setSwitchOn}
                    label={t('design.switchLabel')}
                    testID="design-switch"
                  />
                </Host>
              }
            />
          </ListGroup>
        </Section>

        <Section title={t('design.states')}>
          <Card size="plain">
            <EmptyState
              icon={icon('receipt', 'receipt_long')}
              title={t('design.sampleTitle')}
              message={t('design.emptyMessage')}
              actionLabel={t('common.add')}
              onAction={handleDemoPress}
            />
          </Card>
          <Card size="plain">
            <ErrorState
              title={t('design.errorTitle')}
              message={t('design.errorMessage')}
              retryLabel={t('design.retry')}
              onRetry={handleDemoPress}
            />
          </Card>
          <View className="gap-2">
            <Skeleton height={56} radius="card" />
            <Skeleton height={20} width="60%" />
            <Skeleton height={20} width="40%" />
          </View>
        </Section>

        <Section title={t('design.expoUi')}>
          <Card className="gap-4">
            <Host
              colorScheme={scheme}
              seedColor={colors.primary}
              layoutDirection={isRtl ? 'rightToLeft' : 'leftToRight'}
              matchContents={{ vertical: true }}
              style={{ width: '100%' }}>
              <Picker
                selectedValue={period}
                onValueChange={(value) => setPeriod(value as 'day' | 'week' | 'month')}
                appearance="menu"
                accessibilityLabel={t('design.pickerTitle')}>
                <Picker.Item label={t('design.periodDay')} value="day" />
                <Picker.Item label={t('design.periodWeek')} value="week" />
                <Picker.Item label={t('design.periodMonth')} value="month" />
              </Picker>
            </Host>
            <View className="flex-row flex-wrap gap-2">
              <Button variant="secondary" onPress={() => setSheetVisible(true)}>
                {t('design.openSheet')}
              </Button>
              <Button variant="secondary" onPress={() => setPickerVisible(true)}>
                {t('design.openPicker')}
              </Button>
              <Button variant="secondary" onPress={() => setDateVisible(true)}>
                {t('design.openDate')}
              </Button>
            </View>
            <View className="flex-row items-center gap-2">
              <AppText role="caption" tone="muted">
                {formatDate(dateValue, locale, locale === 'fa' ? 'jalali' : 'gregorian')}
              </AppText>
              <AppIcon name={icon('calendar', 'calendar_today')} size={16} tone="muted" />
              <AppText role="caption" tone="muted">
                {t('design.emptyMessage')}
              </AppText>
            </View>
          </Card>
        </Section>

        <Section title={t('design.spike')}>
          <Button variant="secondary" onPress={handleDemoPress}>
            {t('design.toastTrigger')}
          </Button>
        </Section>
      </ScrollView>

      <AppBottomSheet
        visible={sheetVisible}
        onDismiss={() => setSheetVisible(false)}
        title={t('design.sheetTitle')}
        testID="design-sheet">
        <TextField
          label={t('design.sheetInputLabel')}
          placeholder={t('design.sheetInputPlaceholder')}
          keyboardType="number-pad"
        />
        <AppText role="body">{t('design.sheetLongText')}</AppText>
        <Button variant="secondary" onPress={() => setSheetVisible(false)}>
          {t('common.close')}
        </Button>
      </AppBottomSheet>

      <PickerSheet
        visible={pickerVisible}
        onDismiss={() => setPickerVisible(false)}
        title={t('design.pickerTitle')}
        selectedValue={pickerValue}
        onConfirm={setPickerValue}
        options={[
          { value: 'day', label: t('design.periodDay') },
          { value: 'week', label: t('design.periodWeek') },
          { value: 'month', label: t('design.periodMonth') },
        ]}
      />

      <DatePickerSheet
        visible={dateVisible}
        onDismiss={() => setDateVisible(false)}
        title={t('design.dateTitle')}
        value={dateValue}
        calendar={locale === 'fa' ? 'jalali' : 'gregorian'}
        maximumDate={todayDateString()}
        onConfirm={setDateValue}
      />
    </GlassCanvas>
  );
}
