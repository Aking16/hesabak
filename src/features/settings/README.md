# Settings Feature — Appearance

Phase 1 slice of `docs/specs/10-SETTINGS.md`, built in `feature/appearance`
under `docs/specs/02-APPEARANCE.md`. The Settings tab currently renders only the
Appearance section; Profile, Security (app lock), Data and About arrive with
`feature/settings-export`.

## Scope

### In scope

- **Theme:** System / Light / Dark (default `system`). Forced themes call
  `Appearance.setColorScheme()` at the root; `system` resolves to `'auto'` so
  `useColorScheme()`, NativeWind dark tokens, router `ThemeProvider`, status bar
  and native headers/tabs follow the OS live. On web (`setColorScheme` absent)
  the OS scheme remains in charge as documented for web.
- **Font size:** Small / Medium / Large (`0.9 / 1.0 / 1.15`, default `medium`)
  applied as a typography-role multiplier on top of React Native's own OS font
  scaling, so 200% system scale still composes. `AppText` and `TextField`/
  `AmountInput` read the numeric metrics from `src/theme/typography.ts`.
- **Language:** فارسی / English. Labels and digits update immediately from the
  dictionary and `Intl`; the setting persists to `settings.language`. Layout
  direction is never flipped live — `applyDirectionPreference()` writes the
  native preference on language flip and at boot, and the next reload/launch
  reads it. Web sets the document `dir` live.
- **Restart prompt:** a direction-flipping language change (`fa ↔ en`) opens a
  blocking modal on native (not web). **Restart now** writes the preference and
  calls `Expo.reloadAppAsync()` from `expo`, never `expo-updates`. **Later**
  dismisses it and keeps the new strings in the old direction until the next
  launch. A boot-time direction mismatch (first launch on a Persian device or
  stale preference) opens the prompt once.
- **Rial display:** a display-only switch (`toman | rial`). When enabled,
  every rendered amount is multiplied by 10 with the Rial label (`ریال` /
  `Rial`); inputs, storage and exports stay integer Toman.
- **Persistence:** AsyncStorage (`hesabak:v1:appearance`, `schemaVersion: 1`).
  Missing key uses defaults + device language (`fa` device → `fa`, else `en`).
  Corrupt or invalid records return a typed load error, keep defaults active and
  show a notice with **Try again** in Settings — never a silent reset. Writes
  are serialized through one queue; failures roll back the optimistic change
  and show a translated toast.

### Out of scope

- Profile name, app lock, data rows, export, About, backup/sync.
- Font-family picker, custom/high-contrast themes, Rial input/rounding.
- Live direction flips without restarting; auth-screen language persistence.

## Architecture

```
src/lib/settings/
  types.ts                          allowlists, defaults, AppearancePatch/Result types
  appearance-schema.ts              parsing, validation, merge and resolution
  appearance-repository.ts          AppearanceRepository interface
  async-storage-appearance-repository.ts   AsyncStorage impl + shared instance
  mock/fixtures.ts                  defaultAppearance, persianDarkAppearance, englishLightAppearance
  mock/appearance-repository.mock.ts       in-memory mock with failure injection

src/lib/appearance/
  platform.ts                       Appearance.setColorScheme + direction preference bridge
  restart.ts                        Expo.reloadAppAsync() / web reload
  appearance-context.tsx            AppearanceProvider, useAppearance, useOptionalAppearance

src/lib/i18n/
  i18n-provider.tsx                 controlled `locale` prop (uncontrolled for tests/auth)
  formatters.ts                     formatCurrency(value, locale, display), toDisplayAmount, getCurrencyLabel

src/theme/typography.ts             numeric typography roles mirrored from global.css × multiplier

src/features/settings/
  components/appearance-section.tsx Appearance controls, previews, load-error notice
  screens/settings-screen.tsx       Settings tab ScrollView
  __tests__/settings-screen-test.tsx

src/components/ui/restart-prompt.tsx
src/components/appearance-restart-prompt.tsx

src/app/_layout.tsx                 boot: fonts + settings load held under splash,
                                    launch direction + theme applied once before render,
                                    AppearanceProvider → I18nProvider → ToastProvider + prompt
src/app/(tabs)/settings/index.tsx   thin route re-export
```

Dependency direction: screens → components → context hooks → repository.
Features and primitives consume hooks (`useAppearance`, `useT`) only and contain
no user-facing strings or hex colours. `src/lib/appearance/platform.ts` and
`appearance-context.tsx` intentionally wrap React Native/Expo platform APIs
(the provider/context pattern matches `src/lib/auth`), while `src/lib/settings`
and `src/lib/i18n` stay platform-light.

### Persistence contract

Record under `hesabak:v1:appearance`:

```ts
{ schemaVersion: 1, language: 'fa' | 'en', theme: 'system' | 'light' | 'dark',
  fontScale: 'small' | 'medium' | 'large', currencyDisplay: 'toman' | 'rial' }
```

Patches are allowlisted per field; unknown keys or out-of-allowlist values are
rejected (`invalid_patch`) without writing. Storage errors map to
`read_failed`, `write_failed`, or `corrupt_settings`. `resolveAppearanceSettings`
lets stored values win over device language. This standalone key is documented
in `docs/DATA_MODEL.md` as the pre-ledger settings slice until the finance
ledger lands.

### Mock fields consumed

`Settings.theme`, `Settings.fontScale`, `Settings.language`,
`Settings.currencyDisplay`. Fixtures cover Toman/English/system/default,
Rial/Farsi/dark/large, and Toman/English/light/small. The mock repository never
imports screens; it records updates and can inject the next load/update error
without altering the stored snapshot.

## Accessibility and layout

- Segmented controls expose `tablist`/`tab` roles with selected state; each
  option and button is at least 44 pt tall; the Rial toggle uses the native
  `@expo/ui` `Switch` inside `Host`.
- Font sizes and line heights scale per role (`display 34/44`, `title 24/34`,
  `heading 18/28`, `body 16/26 fa · 16/24 en`, `label 14/22`, `caption 12/18`,
  `money-row 16/24`); previews show the change live and layouts wrap.
- The restart dialog is modal, labelled by a header, offers two 44 pt actions
  and falls back to "close and reopen" copy if native direction does not change.
- Load errors and toasts use live-region/alert semantics and translated copy;
  all new keys exist in both `en.ts` and `fa.ts`.

## Test mapping

- `src/lib/settings/__tests__/appearance-schema-test.ts` — AC-1 defaults and
  resolution, schema corruption, patch allowlist.
- `src/lib/settings/__tests__/async-storage-appearance-repository-test.ts` —
  AC-1, AC-7/AC-8 persistence, corrupt/version errors, failed writes, queued
  serialized writes.
- `src/lib/appearance/__tests__/platform-test.ts` — AC-2 `setColorScheme`,
  AC-5/AC-6 launch direction.
- `src/lib/appearance/__tests__/appearance-context-test.tsx` — AC-1/2/4/5/8
  provider state, optimistic updates, rollback, prompt, reload.
- `src/lib/appearance/__tests__/appearance-assets-test.ts` — AC-6/9/10
  dictionary keys, font assets + OFL + `expo-font`, source rules (no
  `expo-updates` import, `forceRTL` only in the direction preference helper, no hex in
  features/primitives).
- `src/lib/i18n/__tests__/formatters-test.ts` — AC-7 Rial ×10 formatting,
  negatives, labels, large values.
- `src/theme/__tests__/typography-test.ts` — AC-3 CSS↔TS role parity and
  multiplier math.
- `src/components/ui/__tests__/appearance-primitives-test.tsx` — AC-3 `AppText`/
  `TextField` scaling; AC-7 `AmountText` Rial labels and `AmountInput` Toman
  invariant.
- `src/components/ui/__tests__/restart-prompt-test.tsx` — restart dialog roles,
  actions, hidden state.
- `src/features/settings/__tests__/settings-screen-test.tsx` — AC-1/2/3/4/5/7/8/10
  controls, previews, language switch + prompt + Later + next-launch direction,
  `Expo.reloadAppAsync()`, Rial toggle, rollback toasts (en/fa), load-error retry.

## Manual checks on a dev build (not runnable in this environment)

- iOS and Android: switch System/Light/Dark and confirm native headers, tabs,
  status bar and controls follow; switch back to System and toggle device
  appearance.
- 320 pt width at OS 200% text with Font size Large: labels, segmented options,
  helper text, preview and restart dialog wrap without clipping; 44 pt targets.
- Persian/English at 200%: RTL/LTR direction preserved, prompt appears only on
  direction-flipping changes, Later keeps strings, Restart now reloads into the
  stored direction, and cold-kill before restart applies it next launch.
- Rial toggle on ledger-like values (large totals, negatives) shows ×10 with
  Rial labels; amount entry still accepts and displays Toman.
