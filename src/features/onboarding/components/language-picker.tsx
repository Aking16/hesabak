import { Pressable, View } from 'react-native';

import { AppIcon, icon } from '@/components/ui/app-icon';
import { AppText } from '@/components/ui/app-text';
import { SectionHeader } from '@/components/ui/section-header';
import { useI18n } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';

import type { OnboardingLanguage } from '../types';

const LANGUAGE_ORDER: readonly OnboardingLanguage[] = ['fa', 'en'];

const LANGUAGE_LABEL_KEYS: Record<OnboardingLanguage, TranslationKey> = {
  fa: 'onboarding.language.fa',
  en: 'onboarding.language.en',
};

export type LanguagePickerProps = {
  value: OnboardingLanguage;
  onChange: (language: OnboardingLanguage) => void;
  disabled?: boolean;
};

/**
 * Two large radio cards, Persian first. Selection is conveyed by a check icon
 * and the accessible `checked` state, not by colour alone.
 */
export function LanguagePicker({
  value,
  onChange,
  disabled = false,
}: LanguagePickerProps) {
  const { t } = useI18n();

  return (
    <View className="gap-3">
      <SectionHeader title={t('onboarding.language.title')} />
      <View accessibilityRole="radiogroup" className="gap-2">
        {LANGUAGE_ORDER.map((language) => {
          const selected = language === value;
          return (
            <Pressable
              key={language}
              testID={`onboarding-language-${language}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled }}
              accessibilityLabel={t(LANGUAGE_LABEL_KEYS[language])}
              disabled={disabled}
              onPress={() => {
                if (disabled) return;
                onChange(language);
              }}
              className={[
                'min-h-12 flex-row items-center justify-between gap-3 rounded-control border px-4 py-3',
                selected ? 'border-primary bg-primary-soft' : 'border-border-strong bg-glass',
              ].join(' ')}>
              <AppText role="heading" className="flex-1">
                {t(LANGUAGE_LABEL_KEYS[language])}
              </AppText>
              {selected ? (
                <AppIcon
                  name={icon('checkmark.circle.fill', 'check_circle')}
                  tone="primary"
                  size={22}
                  testID={`onboarding-language-${language}-check`}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
