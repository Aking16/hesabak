# Onboarding Feature

Two-screen first-run flow that creates the local ledger, from
`docs/specs/01-ONBOARDING.md` (branch `feature/onboarding`).

## Scope

### In scope

- **Preferences (`(onboarding)/preferences`):** progress `1/2`; privacy line
  (“No account. Your data stays on this device.”); language cards (فارسی first,
  then English) with a check indicator on the selected option; calendar
  Jalali/Gregorian defaulted from language (`fa` → Jalali, `en` → Gregorian)
  with a live sample date; Toman note with the Rial-later helper and no
  alternative currency; **Continue**.
- **Language changes** apply labels and digits live through
  `AppearanceProvider.updateAppearance({ language })`; the restart prompt shows
  only when the choice flips layout direction. Switching language keeps a
  calendar the user already chose.
- **First account (`(onboarding)/account`):** progress `2/2`; optional display
  name (trimmed, ≤40, empty allowed and stored as `''` → neutral «حسابک»
  greeting), required account name (trimmed 1–60), segment for
  `cash | bank | card`, required integer Toman opening balance (0 and negative
  allowed; Persian/Arabic-Indic/Latin digits and separators accepted;
  decimals/letters rejected). Inline localized errors appear after the first
  submit attempt; the submit button is disabled and shows a spinner while
  saving. Native stack header provides back.
- **Completion** calls `LedgerProvider.completeOnboarding(input)` which writes
  one ledger with `onboardingComplete: true`, settings (`language`, `theme:
  'system'`, `fontScale: 'medium'`, `currencyDisplay: 'toman'`,
  `appLockEnabled: false`), one active account (`sortOrder: 0`), all seeded
  expense/income categories, and zero transactions / empty collections. Then
  the draft is deleted and the root gate enters the app automatically.
- **Draft persistence** at `hesabak:v1:onboarding-draft` (AsyncStorage,
  in-memory fallback contract) with fields `screen`, `language`, `calendar`,
  `profileName`, `accountName`, `accountType`, `openingBalance` (typed strings
  for inputs); no sensitive data. Corrupt or stored-with-invalid-shapes drafts
  are ignored. An app kill resumes at the first incomplete screen with
  selections and form values prefilled.
- **Root gate** in `src/app/_layout.tsx` with Expo Router `Stack.Protected`:
  - ledger loading → blank loading view (never flashes tabs);
  - corrupt/unreadable ledger → full-screen error state with Retry;
  - missing or incomplete ledger → onboarding only (`index` smart-redirects to
    Preferences, or Account when the saved draft step is `account`);
  - completed ledger → app only; onboarding URLs redirect into the app and a
    completed ledger never routes back to onboarding;
  - back inside onboarding stays in onboarding (native header back from Account
    to Preferences, including when resuming directly on Account).

### Out of scope

- Login / sign-up (auth routes remain on disk but unmounted, redirecting to
  `/home`).
- Sample or demo transactions; the ledger starts with `transactions: []`.
- Additional accounts, Rial selection, other currencies, encryption, or a
  welcome carousel.
- Maestro fresh-install flow: authored after later transaction flows land
  (AC-9); first run is covered by the manual checklist below until then.

## Architecture

```
src/features/onboarding/
  types.ts                          draft/step/language/calendar/type unions
  schemas/
    onboarding-draft-schema.ts      storage key, initial draft, language helper, parse/serialize
  hooks/
    onboarding-draft-storage.ts     AsyncStorage-backed load/save/clear adapter
    onboarding-draft-context.tsx    OnboardingDraftProvider + useOnboardingDraft
    use-onboarding-account-form.ts  local form state, validation, submit guard
  components/
    onboarding-progress.tsx         localized `{step} of {total}` + ProgressBar
    language-picker.tsx             radio-group language cards with check icon
    calendar-picker.tsx             Jalali/Gregorian segmented + live sample date
    currency-note.tsx               Toman note + Rial-later helper
    onboarding-account-form.tsx     profile/account/type/opening balance form
  screens/
    preferences-screen.tsx          `/preferences` (step 1)
    account-screen.tsx              `/account` (step 2)
  __tests__/                        draft/schema, screen, form, gate mapping tests
  README.md

src/app/(onboarding)/
  _layout.tsx                       native Stack; anchor preferences; back safety
  preferences.tsx                   thin route re-export
  account.tsx                       thin route re-export

src/app/_layout.tsx                 root providers + ledger/gate + error/loading
src/app/index.tsx                   completion/draft-aware redirect
```

Dependency direction: `screens → components → hooks → src/lib/finance` and
`src/lib/appearance` / `src/lib/i18n`. Components never fetch or mutate data.
All copy uses `t(...)` keys from `src/lib/i18n/{en,fa}.ts`; no hardcoded UI
strings or hex colours.

### Mock fields consumed

Draft fields: `screen`, `language`, `calendar`, `profileName`, `accountName`,
`accountType`, `openingBalance`. Fixtures: `emptyLedgerState`,
`seededCategories`, `completedLedgerFixture`. Mock repository helpers used by
tests: `failNextLoad`, `failNextMutation`, `getStored`.

## Acceptance criteria mapping

| AC | Implementation | Tests |
| --- | --- | --- |
| AC-1 | root gate loading view, onboarding-only guard, smart index | `src/app/__tests__/root-gate-test.tsx`, preferences/account screen tests |
| AC-2 | `LanguagePicker` order/check, `AppearanceProvider` live language, restart prompt on direction flip | preferences screen tests, appearance tests |
| AC-3 | `defaultCalendarForLanguage`, calendar picker override/live sample, ledger `calendar` write | draft/schema tests, preferences/account screen tests, ledger context tests |
| AC-4 | `CurrencyNote` Toman + Rial-later helper, no alternative currency control | preferences screen tests |
| AC-5 | account form validators/hook, localized inline errors, disabled while saving, invalid submit keeps input | hook/screen tests, validator tests |
| AC-6 | `createOnboardingLedger` + `completeOnboarding` + completion fixtures | ledger context tests, repository tests, account screen test |
| AC-7 | draft storage/context resume, root gate completed redirect, back safety | draft tests, root gate tests, screen resume/back tests |
| AC-8 | logical classes, no fixed widths/numberOfLines, wrapping copy, ≥44 pt targets, font-scale metrics | screen accessibility tests + manual checklist below |
| AC-9 | deferred until transaction flows land; manual first-run pass | manual checklist below |

## Manual checks

- Fresh install/clear app storage, open the app: Preferences appears without
  the tab shell flashing; progress reads `1/2`; privacy line, Toman note, and
  Rial-later helper are visible; no alternative currency control exists.
- Persian device default → فارسی selected first with check, Jalali selected,
  sample date in Persian digits; English device default → English, Gregorian.
- Switch language on Preferences: labels/digits update immediately; restart
  prompt appears only when direction flips; dismiss with “Later”, continue
  onboarding in the current direction, verify draft survives.
- Override calendar to the other option, switch language, verify the override
  remains, then create the account and verify `ledger.calendar` matches the
  chosen override.
- Submit the account screen with empty account name/opening balance, overlong
  name/profile, and decimal/letter balance: localized inline errors appear,
  input is retained, and no ledger is written.
- Enter Persian digits and separators (`۱٬۲۵۰٬۰۰۰`), a zero balance, and a
  negative balance: all parse as safe integer Toman.
- Kill the app on Preferences and on Account, relaunch: resume at the first
  incomplete screen with values prefilled; Back from Account returns to
  Preferences (including when resumed directly on Account); back never enters
  the app.
- Force a failed completion write (`failNextMutation`) and verify a translated
  error appears, values stay, and retrying succeeds. Verify double-tap Start
  creates one ledger and the draft key is removed after completion.
- After completion, relaunch and open `/preferences`: app opens at Home, never
  onboarding. Corrupt the stored ledger and relaunch: error screen with Retry;
  retry after fixing storage proceeds to onboarding/app.
- 320 pt width, 200% OS font scale, RTL and LTR, light and dark: all
  labels/buttons wrap without clipping; touch targets remain ≥44 pt.
