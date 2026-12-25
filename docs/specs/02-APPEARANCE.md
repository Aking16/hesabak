# Spec 02 — Appearance and Display Settings

Theme, font, language, Rial display, and live locale-driven direction. Branch:
`feature/appearance` (step 1). Persists through the settings slice of the ledger
repository (see `DATA_MODEL.md`), so it introduces the AsyncStorage dependency
and the settings read/write path early.

---

## Scope

### In scope

- **Theme:** `system | light | dark` (fresh-install default `dark`; existing
  stored values unchanged), applied app-wide:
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
- **Live locale-driven direction:** switching language mirrors layout direction
  immediately (`fa` → RTL, `en` → LTR) without a restart prompt. `DirectionRoot`
  passes the locale direction to expo-router's `LocaleProvider` and an explicit
  non-collapsable root `View` `direction` style; `AppText` sets
  `writingDirection` and emits logical `start`/`end`/`center` alignment that
  resolves through the live Yoga direction. The native
  host preference (`I18nManager.forceRTL(locale === 'fa')` + `allowRTL(true)`) is
  still persisted at launch and when language flips so native chrome outside the
  React root matches on real builds' next runtime start (D53).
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
- Delegating app layout direction to `I18nManager.isRTL` or requiring a restart.
- Saving language choice on the auth screens (unmounted).

---

## User stories

- As a user, I want the app to open in the signature dark glass theme by
  default while still letting me force light, dark, or follow my phone.
- As a Persian reader, I want a proper Persian font and larger text without
  clipping.
- As a bilingual user, I want to switch the interface language without changing
  my calendar or totals, and see the layout mirror immediately.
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
- Before a ledger exists (onboarding), in-memory defaults apply: theme `dark`,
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
- **Direction boundary:** `DirectionRoot` wraps the app inside `I18nProvider`
  and feeds expo-router `LocaleProvider` + the root View `direction` style from
  the locale-derived `isRtl`. Web sets document `dir`/`lang` as well.
- **Root providers:** appearance context provides `theme`, `fontScale`, `t`,
  `locale`, `isRtl`, `currencyDisplay`, and formatters bound to
  `ledger.calendar` (once finance core lands). Screens consume hooks only.

---

## Rules and edge cases

- Switching language updates dictionary, digits, month/date labels and layout
  direction immediately. It never changes `ledger.calendar`, transaction dates,
  period boundaries, budgets, or totals (D10).
- Direction is always derived from the locale (`language === 'fa'`), never from
  the cached `I18nManager.isRTL` snapshot. `DirectionRoot` updates navigation
  locale and the root View direction live; `AppText` sets `writingDirection`
  from `isRtl` and logical start/end alignment. Directional icons (quick-add
  arrows, chevrons, swap/send) use `mirrorInRtl`; native `@expo/ui` controls
  receive explicit `layoutDirection` from `isRtl`. No restart prompt or reload
  exists. Full implementation and test contract: [`RTL.md`](./RTL.md).
- Native direction preference (`I18nManager.forceRTL/allowRTL`) is written when
  the language flips and again at launch, always from stored language. It only
  affects native host chrome on real builds' next start; it never drives live
  app layout and is a no-op in Expo Go Android (host manifest lacks
  `android:supportsRtl`).
- Theme `system` listens to OS scheme changes; forced themes ignore OS changes.
- All colors come from semantic tokens in `src/global.css` (canonical CSS
  variables, light + dark) mirrored by `src/theme/native-colors.ts` for APIs
  that need hex values (D48). No hardcoded hex in components or features; Jest
  tests enforce CSS↔TS parity and AA contrast. `src/constants/theme.ts` holds
  only non-colour constants.
- Visual system: **Nocturne Glass** (dark, fresh-install default) and
  **Daylight Glass** (light) per D55. Screens wrap content in `GlassCanvas`
  (one Android `BlurTargetView` + static `AuroraBackdrop`); `GlassSurface` owns
  container blur/tint/sheen/hairline with a tint-only fallback on old Android
  or missing blur target, and an opaque solid surface when Reduce Transparency
  is on. Primary/destructive actions and active states use `GradientFill`
  tokens (`#7C3AED → #5B4BE8 → #4F46E5`, destructive `#BE185D → #BE123C`, white
  `onGradient` text), mirrored horizontally in RTL. Gradient/glass tokens live
  in `src/theme/gradients.ts` and `src/theme/glass.ts`.
- Native tabs, headers, status bar, and sheets keep their native components
  and are tinted from the new palette; no navigation architecture change.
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

- **AC-1** *(unit/component)* — Defaults are `theme: dark` (fresh install only;
  stored themes stay as saved), `fontScale: medium`, `currencyDisplay: toman`;
  language follows stored settings, else device detection `fa` → `fa` else
  `en`.
- **AC-2** *(component)* — Changing theme updates `Appearance.setColorScheme()`,
  router theme, status bar, native tabs/headers, and semantic tokens; `system`
  follows `useColorScheme()` changes.
- **AC-3** *(component/manual)* — Font scale changes typography across screens;
  at OS 200% plus `large`, labels and buttons wrap without clipping on a 320 pt
  screen.
- **AC-4** *(component)* — Changing language updates all visible strings and
  digit formatting immediately and persists to `settings.language`.
- **AC-5** *(component)* — Direction-flipping language change mirrors the app
  layout live (`DirectionRoot` locale/root `direction`, text `writingDirection`
  and start/end alignment) and persists the native host preference for real
  builds' next start. No restart prompt or reload appears. Web applies `dir`
  live too.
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
- **AC-10** *(unit)* — No source file references a restart/reload surface
  (`reloadAppAsync`, restart prompt) and no source file imports or depends on
  `expo-updates`.
- **AC-11** *(unit/component)* — Glass and gradient tokens resolve from
  `src/global.css`/`native-colors.ts`; primary gradient stops mirror in RTL;
  `GlassSurface` falls back to tint-only when blur is unavailable and to an
  opaque solid surface when Reduce Transparency is enabled.

---

## Mock fields consumed

`Settings.theme`, `Settings.fontScale`, `Settings.language`,
`Settings.currencyDisplay`; `Ledger.calendar` (for formatter binding).
Fixtures: settings subsets for each combination (light/dark, fa/en, toman/rial).

---

## Edge cases

- Switch language and kill app immediately: next launch applies stored language
  and its direction consistently.
- Switching fa→en→fa quickly: every switch mirrors live; only the last stored
  value matters on next launch, and the native preference follows the last
  language.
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
- [x] Language switch + live locale-driven direction (`DirectionRoot`,
      `AppText` direction/alignment) + native preference launch/flip writes.
- [x] Rial display formatter wiring + toggle setting.
- [x] Translation keys; tests per mapping.

Verification: `pnpm typecheck`, `pnpm lint`, `pnpm test` (29 suites / 217
tests), and `pnpm exec expo-doctor` (20/20 checks) pass. `pnpm audit --prod`
reports only pre-existing moderate advisories in transitive Expo/Jest and
`react-native-svg` dependencies; AsyncStorage adds none. Manual dev-build
checks on iOS/Android (200% OS text + Large at 320 pt, native theme chrome,
live RTL mirroring in Expo Go Android and real builds) still need a physical
device/simulator.

## References

- [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md), [`LOCALIZATION.md`](../LOCALIZATION.md),
  [`DATA_MODEL.md`](../DATA_MODEL.md),
  [`DECISIONS.md`](../DECISIONS.md) (D04, D10, D12, D23, D37, D39e, D48, D49,
  D53, D55), `specs/10-SETTINGS.md`.
