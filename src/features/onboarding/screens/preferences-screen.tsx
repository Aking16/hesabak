import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { useAppearance } from '@/lib/appearance/appearance-context';
import { useI18n } from '@/lib/i18n';

import { CalendarPicker } from '../components/calendar-picker';
import { CurrencyNote } from '../components/currency-note';
import { LanguagePicker } from '../components/language-picker';
import { OnboardingProgress } from '../components/onboarding-progress';
import { useOnboardingDraft } from '../hooks/onboarding-draft-context';
import type { OnboardingLanguage } from '../types';

/**
 * Step 1 of onboarding: language, calendar and the fixed Toman note. Language
 * changes apply labels/digits live through the appearance provider; a failed
 * save rolls the draft language back and reports it with a toast. The restart
 * prompt for direction flips is mounted by the root layout, never here.
 */
export function PreferencesScreen() {
  const { t } = useI18n();
  const { draft, setLanguage, setCalendar, setScreen } = useOnboardingDraft();
  const { updateAppearance } = useAppearance();
  const { showToast } = useToast();

  useFocusEffect(
    useCallback(() => {
      setScreen('preferences');
    }, [setScreen])
  );

  const handleLanguageChange = useCallback(
    async (next: OnboardingLanguage) => {
      if (!draft || next === draft.language) return;
      const previous = draft.language;
      // The draft language switches first so the UI updates synchronously; the
      // chosen calendar is preserved by the draft context.
      setLanguage(next);
      const result = await updateAppearance({ language: next });
      if (!result.ok) {
        setLanguage(previous);
        showToast(t('appearance.error.saveFailed'), { tone: 'error' });
      }
    },
    [draft, setLanguage, updateAppearance, showToast, t]
  );

  const handleContinue = useCallback(() => {
    setScreen('account');
    router.push('/account');
  }, [setScreen]);

  if (!draft) {
    return null;
  }

  return (
    <View testID="onboarding-preferences-screen" className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-6 p-5 pb-10"
        keyboardShouldPersistTaps="handled">
        <OnboardingProgress step={1} />
        <AppText role="body" tone="muted" testID="onboarding-privacy">
          {t('onboarding.privacy')}
        </AppText>
        <LanguagePicker
          value={draft.language}
          onChange={(next) => {
            void handleLanguageChange(next);
          }}
        />
        <CalendarPicker value={draft.calendar} onChange={setCalendar} />
        <CurrencyNote />
        <Button
          size="lg"
          fullWidth
          testID="onboarding-continue-button"
          onPress={handleContinue}>
          {t('common.continue')}
        </Button>
      </ScrollView>
    </View>
  );
}

export default PreferencesScreen;
