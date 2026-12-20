import { RestartPrompt } from '@/components/ui/restart-prompt';
import { useAppearance } from '@/lib/appearance/appearance-context';
import { restartApp } from '@/lib/appearance/restart';
import { useT } from '@/lib/i18n';

/**
 * Root-level restart dialog driven by the appearance provider. Shown only when
 * a language change flips the layout direction; "Restart now" uses
 * `Expo.reloadAppAsync()` through `restartApp()`.
 */
export function AppearanceRestartPrompt() {
  const { restartPromptVisible, dismissRestartPrompt, language } = useAppearance();
  const t = useT();

  return (
    <RestartPrompt
      visible={restartPromptVisible}
      title={t('appearance.restart.title')}
      message={t('appearance.restart.message')}
      hint={t('appearance.restart.hint')}
      restartLabel={t('appearance.restart.restartNow')}
      laterLabel={t('appearance.restart.later')}
      onRestart={() => {
        void restartApp(language);
      }}
      onLater={dismissRestartPrompt}
    />
  );
}
