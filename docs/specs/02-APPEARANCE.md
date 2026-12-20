# Spec 02 — Appearance and Display Settings

Theme, font, language, Rial display, and direction restart. Branch:
`feature/appearance` (step 1). Persists through the settings slice of the ledger
repository (see `DATA_MODEL.md`), so it introduces the AsyncStorage dependency
and the settings read/write path early.

---

## Scope

### In scope

- **Theme:** `system | light | dark` (default `system`), applied app-wide:
  forced Light/Dark calls `Appearance.setColorScheme()` at the root and drives
  `useColorScheme()`; Expo Router navigation theme, status bar, native
  headers/tabs, and semantic color tokens follow. `system` follows the OS
  appearance live.
- **Font:** one bundled Persian/Latin family (Vazirmatn UI Regular/Medium/
  SemiBold/Bold, SIL OFL; TTF files + `OFL.txt` committed in `assets/fonts/`)
  applied app-wide; **font size** setting `small | medium | large` (default
  `medium`), implemented as a typography scale multiplier (proposed 0.9 / 1.0 /
  1.15) composed with OS font scaling, so 200% system scale still works.
- **Language:** `fa` (RTL) / `en` (LTR), switchable from Settings. Labels and
  digits update immediately; persistence to settings.
- **Direction restart prompt:** if switching language flips layout direction,
  show a blocking prompt explaining that right-to-left/left-to-right layout needs
  a restart, with **Restart now** and **Later**. The native preference is
  persisted immediately (`I18nManager.forceRTL(locale === 'fa')` +
  `allowRTL(true)`) and again at launch; `I18nManager.isRTL` is read once at
  bundle load, so the reload/next launch picks up the new direction.
- **Rial display toggle:** `currencyDisplay: toman | rial` (default `toman`).
  Display only: every formatted amount renders ×10 with the Rial label when
  enabled; all inputs, storage, exports stay Toman (D23).
- Persistence: `updateSettings(patch)` via repository; optimistic UI with error
  rollback and translated error message if the write fails.
- New translation keys and tests.

### Out of scope

- Encryption, PIN app lock (spec 10).
- Font-family picker, custom fonts, downloadable fonts.
- Multiple accent themes, high-contrast theme, pure-black override beyond the
  existing dark tokens.
- Rial input, rounding, or conversion.
- Live direction flipping without restart.
- Saving language choice on the auth screens (unmounted).

---

## User stories

- As a dark-mode user, I want the app to follow my phone by default and let me
  force light or dark.
- As a Persian reader, I want a proper Persian font and larger text without
  clipping.
- As a bilingual user, I want to switch the interface language without changing
  my calendar or totals, and be told clearly when a restart is needed.
- As someone who thinks in Rial, I want to see Rial everywhere without changing
  what I type.

---

## Data touched

`Settings` fields (all persisted, all with defaults before first write):

```ts
type AppearancePatch = Partial<Pick<Settings,
  'theme' | 'fontScale' | 'language' | 'currencyDisplay'
>>;
```

- Reads: `settings` from `LedgerData` (context/provider at root).
- Before a ledger exists (onboarding), in-memory defaults apply: theme `system`,
  font scale `medium`, currency display `toman`; language comes from the
  onboarding draft/provider.
- No other entity is modified by any appearance setting.

---

## Screens and controls

- **Settings → Appearance section** (within `specs/10-SETTINGS.md`):
  - Theme segmented control: System / Light / Dark.
  - Font size: Small / Medium / Large (sample text preview).
  - Language: فارسی / English.
  - Currency display: Toman / Rial toggle with helper line "Display only —
    amounts are entered in Toman".
- **Restart prompt** (modal dialog): title, one-sentence reason, actions
  **Restart now** and **Later**. Native: **Restart now** writes the direction
  preference and calls `Expo.reloadAppAsync()` from `expo` (works in debug and
  release; no `expo-updates` dependency, D50). If the restart does not flip
  native layout direction, fall back to "Close and reopen the app" copy. Web:
  applying `dir` directly flips live with no prompt. Dismissing ("Later")
  keeps the new language strings in the old direction until the next launch;
  direction is always derived at launch from the stored language.
- **Root providers:** appearance context provides `theme`, `fontScale`, `t`,
  `locale`, `isRtl`, `currencyDisplay`, and formatters bound to
  `ledger.calendar` (once finance core lands). Screens consume hooks only.

---

## Rules and edge cases

- Switching language updates dictionary, digits, month/date labels immediately.
  It never changes `ledger.calendar`, transaction dates, period boundaries,
  budgets, or totals (D10).
- Prompt appears only when RTL-ness changes (`fa ↔ en`). Web may prompt too or
  apply `dir` immediately if the platform supports it; native always prompts.
- Direction preference (`I18nManager.forceRTL/allowRTL`) is written when the
  language flips and again at launch, always from stored language. `forceRTL`
  only applies on the next JS/native runtime start (it never flips the live
  session); never derive layout from the cached `I18nManager.isRTL` snapshot
  mid-session — use the locale-derived `isRtl` from the provider. If the
  runtime's `I18nManager.isRTL` disagrees with the stored language at boot
  (first launch on a Persian device, or stale preference), show the restart
  prompt once.
- Theme `system` listens to OS scheme changes; forced themes ignore OS changes.
- All colors come from semantic tokens in `src/global.css` (canonical CSS
  variables, light + dark) mirrored by `src/theme/native-colors.ts` for APIs
  that need hex values (D48). No hardcoded hex in components or features; Jest
  tests enforce CSS↔TS parity and AA contrast. `src/constants/theme.ts` holds
  only non-colour constants.
- Font: root loads Vazirmatn UI via `expo-font`; until loaded, hold the splash
  (no flash of fallback). If loading fails, fall back to system font and
  continue (log-free, no crash).
- Font scale affects typography tokens; layout uses wrap/flexible heights so
  200% OS scale plus `large` does not clip.
- Rial display: every amount uses `formatCurrency(value, locale, display)` (or
  equivalent bound formatter). Charts axis labels use the same compact
  formatter. Inputs keep showing/entering Toman with label "تومان/Toman".
- Persistence failure: revert the optimistic setting and show translated error.
- Language selection before onboarding completion (step 1) is part of the
  onboarding draft, not settings; after completion it writes settings.

---

## Acceptance criteria

- **AC-1** *(unit/component)* — Defaults are `theme: system`, `fontScale:
  medium`, `currencyDisplay: toman`; language follows stored settings, else
  device detection `fa` → `fa` else `en`.
- **AC-2** *(component)* — Changing theme updates `Appearance.setColorScheme()`,
  router theme, status bar, native tabs/headers, and semantic tokens; `system`
  follows `useColorScheme()` changes.
- **AC-3** *(component/manual)* — Font scale changes typography across screens;
  at OS 200% plus `large`, labels and buttons wrap without clipping on a 320 pt
  screen.
- **AC-4** *(component)* — Changing language updates all visible strings and
  digit formatting immediately and persists to `settings.language`.
- **AC-5** *(component)* — Direction-flipping language change writes the
  direction preference immediately and opens the restart prompt; "Later"
  persists the language without live direction flip; the next reload/launch
  boots with the new direction. A boot-time preference/language mismatch opens
  the prompt once. Web applies `dir` live without prompting.
- **AC-6** *(unit)* — Direction is derived only from `locale === 'fa'`; no
  component calls `I18nManager.forceRTL` during render (only the platform
  direction helper does).
- **AC-7** *(unit/component)* — Enabling Rial multiplies displayed amounts by 10
  with Rial labels everywhere formatted values appear; stored values and input
  fields remain Toman; disabling restores exact Toman display.
- **AC-8** *(unit)* — Setting write failure reverts the optimistic value and
  surfaces a translated error.
- **AC-9** *(unit)* — New keys exist in both `en.ts` and `fa.ts`; Vazirmatn UI
  font assets (4 weights) and `OFL.txt` are present and loaded via `expo-font`.
- **AC-10** *(unit)* — Restart prompt "Restart now" calls
  `Expo.reloadAppAsync()` and no source file imports `expo-updates`.

---

## Mock fields consumed

`Settings.theme`, `Settings.fontScale`, `Settings.language`,
`Settings.currencyDisplay`; `Ledger.calendar` (for formatter binding).
Fixtures: settings subsets for each combination (light/dark, fa/en, toman/rial).

---

## Edge cases

- Switch language then kill app before restart: next launch must apply stored
  language and its direction consistently.
- Switching fa→en→fa quickly: only the last stored value matters on launch;
  prompt shown once per change when direction differs.
- Rial toggle while viewing charts / budgets / negative amounts: labels and
  grouping follow locale; negative sign from Intl; no precision loss (integer
  ×10 stays exact).
- Large values in Rial (`۹٬۹۹۹٬۹۹۹٬۹۹۰٬۰۰۰` style) wrap, not clip.
- Font load failure.
- Theme change during modal / prompt open.
- Both light and dark contrast on accent colors for over-budget state.

---

## Security notes

- None sensitive: preferences only, stored in AsyncStorage per
  `03-DATA-AT-REST.md`. No secrets, no network, no logging of amounts.

## Test mapping

- formatter/locale provider unit tests: AC-1, AC-6, AC-7.
- settings hook/repository tests: AC-4, AC-5, AC-8.
- appearance screen/context component tests: AC-2, AC-3, AC-5.
- dictionary + asset presence test: AC-9.

---

## Tasks

- [x] Install `@react-native-async-storage/async-storage`; settings repository
      load/update with defaults and error result.
- [x] Settings/appearance context provider at root; drive theme through
      `Appearance.setColorScheme()` + router `ThemeProvider` + `native-colors.ts`.
- [x] Bundle Vazirmatn UI weights + `OFL.txt`; load with `expo-font`; typography
      scale tokens.
- [x] Language switch + direction launch logic + restart prompt
      (`Expo.reloadAppAsync()`).
- [x] Rial display formatter wiring + toggle setting.
- [x] Translation keys; tests per mapping.

Verification: `pnpm typecheck`, `pnpm lint`, `pnpm test` (29 suites / 217
tests), and `pnpm exec expo-doctor` (20/20 checks) pass. `pnpm audit --prod`
reports only pre-existing moderate advisories in transitive Expo/Jest and
`react-native-svg` dependencies; AsyncStorage adds none. Manual dev-build
checks on iOS/Android (200% OS text + Large at 320 pt, native theme chrome,
native `reloadAppAsync` direction flip) still need a physical device/simulator.

## References

- [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md), [`LOCALIZATION.md`](../LOCALIZATION.md),
  [`DATA_MODEL.md`](../DATA_MODEL.md),
  [`DECISIONS.md`](../DECISIONS.md) (D04, D10, D12, D23, D37, D39e, D48, D49,
  D50), `specs/10-SETTINGS.md`.
