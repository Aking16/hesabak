# Decision Log

Record of every settled product and engineering decision from the grilling
rounds and earlier tooling decisions. **Status** is `accepted` unless marked
`superseded`. When a decision changes, add a new entry that cites the old one;
never rewrite history in this file — specs and code follow the latest accepted
entry.

Sources: `Qn` = grilling question round; `E` = earlier settled choice before the
grilling rounds.

---

## Decision log

| ID | Source | Decision | Consequence / supersedes |
| --- | --- | --- | --- |
| D01 | E | Tests: Jest 30 + `jest-expo` + `@testing-library/react-native` v14 for unit/component; Maestro for native E2E. | No Vitest, no Playwright, no `react-test-renderer`. |
| D02 | E | Tests use typed fixtures behind a repository interface; `EXPO_PUBLIC_API_MODE` chooses `mock` (default) or `live`. | Screens never import fixtures or mock repositories directly. |
| D03 | E | Persistence uses AsyncStorage behind the repository interface. | No SQLite, no memory-only store. See D12 for security posture. |
| D04 | E | i18n uses typed dictionaries (`en.ts`, `fa.ts`, `useT()`/`useI18n()`) with `expo-localization`; no i18next. | Keys must exist in both dictionaries; tests enforce parity. |
| D05 | E | Canonical money unit is integer Toman. | No floating point, no minor-unit decimals; see D23 for Rial display. |
| D06 | E | Git: `dev` integrates, `main` is release-only; features on `feature/<slug>` merged to `dev`; never push to `main` without explicit approval. | Bootstrap commit approval still pending. |
| D07 | Q1 | Multiple accounts, each with its own balance. | Supersedes the earlier single-ledger recommendation. Onboarding must create one account; transfers become real. See D13, D14. |
| D08 | Q2 | No login gate in v1: single local profile with a display name. Auth screens stay in the repo unmounted for the backend phase. | No password storage in v1. "Change account info" becomes "edit profile". |
| D09 | Q3 | One recurring entity with `kind: bill \| debt \| subscription` and a direction plus counterparty. Marking paid generates a transaction; the rule itself never contributes to totals. | Single source of truth for money movement; no double counting. |
| D10 | Q4 | One canonical calendar per ledger, fixed at onboarding (Jalali default for `fa`, Gregorian for `en`). Language changes labels and digits only. | Supersedes "language drives calendar". Period boundaries, budgets, and totals must not change on language switch. Requires refactor of existing `formatDate` (see `LOCALIZATION.md`). |
| D11 | Q5 | One currency per ledger, default Toman (`تومان`), chosen at onboarding; no conversion; mixed-currency transactions rejected. | Currency field exists in ledger but has one valid value in v1. |
| D12 | Q8 | Ledger stored as plaintext JSON in AsyncStorage plus a biometric/passcode app lock. Residual risk documented; encryption deferred. | See `security/03-DATA-AT-REST.md` accepted exception. App lock rules in D37. |
| D13 | Q10, Q21 | A transfer is **two linked transaction legs** sharing a `transferId`: an `out` leg on the source account and an `in` leg on the destination account. Both are excluded from income, expense, net, budgets, and category analysis. Editing or deleting one leg edits/deletes the other. Source ≠ destination. | Supersedes the single-transfer-record recommendation. Only visible in account histories / last transactions. |
| D14 | Q11, Q7 | Accounts have types `cash \| bank \| card`, require an opening balance at creation, allow negative balances (shown distinctly), and can only be **archived** once they have transactions. Archived accounts stay in history, are hidden from pickers, and do not count in total balance. | Total balance = sum of active accounts. Savings type deferred. |
| D15 | Q6, Q34 | Categories: seeded bilingual defaults (name resolved by translation key) plus user-created custom categories stored as typed names and never translated. Separate expense and income sets. Archive only, never hard-delete. Archived categories hidden from all pickers, retained on history and existing budgets with a marker; no new budget can target them. | Seeded ids are stable (`expense:food`, …); exact strings live in dictionaries. |
| D16 | Q7, Q15 | Budgets: one overall budget per period **and** optional per-category budgets. Periods `daily \| weekly \| monthly` from the canonical calendar (Jalali week starts Saturday; Gregorian week starts Monday). No rollover. Per-category budgets are independent of the overall budget. Visual over-budget state only (no notifications). Budgets count expenses only. | Budget matching period type is shown on the dashboard for the selected day/week/month. |
| D17 | Q9, Q36 | v1 excludes: receipt photos/attachments, push reminders, cloud sync/multi-device, import UI, bank integration, split expenses, camera, file picker, notifications, real Excel writer. | Export is JSON + CSV only (D26). |
| D18 | Q12, Q22 | Debt payment is one `debt_payment` transaction carrying `principal` and `interest`. Principal is excluded from expense totals; interest counts as expense (payable) or income (receivable, default). No amortization schedule or rate modeling. Partial payments allowed; remaining = `principalTotal − Σ paid principal`. | Interest needs a category (`categoryId` on rule, may be null → uncategorized analysis). |
| D19 | Q13 | Salary is owned by **jobs**; `salary` is removed from recurring kinds. Recurring kinds are `bill \| debt \| subscription`. | Supersedes Q3's `salary` kind. Jobs are the only salary source. |
| D20 | Q13, Q14, Q23 | Jobs support multiple concurrent jobs, kinds `hourly \| weekly \| monthly \| project`, gross amounts only (no tax modeling), no rate-history table. Rate changes affect future postings only; each transaction stores its own amount. | Weekly/monthly auto-post; hourly logs hours; project allows partial postings until marked complete. |
| D21 | Q15 | Expense totals for budgets and analysis include expense transactions and debt interest only; never transfers, adjustments, income, or debt principal. | Aggregate definitions live in `DATA_MODEL.md`. |
| D22 | Q16 | Dashboard content is exactly the ordered list in `specs/08-DASHBOARD.md`. | No charts on the dashboard. |
| D23 | Q24 | Rial toggle is **display-only**: all inputs are Toman; Rial = Toman × 10; formatting changes everywhere display is rendered. No rounding, no Rial input. | Exports stay canonical Toman with ASCII digits. |
| D24 | Q25 | Recurring rules: cadences `daily \| weekly \| monthly \| yearly` with positive integer interval, optional end date, pause/resume, one overdue item per rule (no backlog), marking paid settles exactly one occurrence and advances the pointer. | Occurrence tracking uses a single `currentDueDate` pointer per rule. |
| D25 | Q26 | Accounts are managed in Settings → Accounts. Opening balance is editable only while the account has zero transactions. | Corrections after that use an adjustment transaction (D38). |
| D26 | Q27, Q36 | Export = JSON full backup + CSV transactions only, delivered via the share sheet. No Excel writer (xlsx rejected), no import UI. | Excel opens the CSV. See `specs/11-EXPORT.md`. |
| D27 | Q28, Q29 | Jalali/Gregorian date picker is one shared modal with three `@expo/ui` pickers (year/month/day) driven by our own calendar helpers; no third-party date-picker library. | No chart library except D28. |
| D28 | Q40 | Chart library is **`react-native-chart-kit@7`** (MIT, import from `react-native-chart-kit/v2`), plus its skill installed project-local and committed (`npx skills add chart-kit/react-native-chart-kit`). | Supersedes Q28 "plain SVG only" and Q35's livechart (rejected: Skia, native-only, no bars, kills Expo Go). No Skia dependency. |
| D29 | Q41 | Charts live only on the Analysis screen (6-period income vs expense trend + category breakdown). Dashboard keeps numbers and plain budget bars. | No pie/donut, no dashboard chart. |
| D30 | Q30 | Accessibility merge gates: labels/roles on every control, 200% font scale without clipping, AA contrast, one screen-reader pass per feature. Formal audit deferred. | Applies to every feature spec. |
| D31 | Q31 | Testing bar: Jest/RNTL gate on every branch. Three Maestro flows added after the transactions feature lands, run on a development build. | Flows: add expense → dashboard; switch language; post salary. |
| D32 | Q32 | Every recurring rule binds a required account at creation (default first active account). Mark-paid never asks for an account. Archiving the bound account pauses its rules with a visible warning. | Rule's account cannot be archived silently; warning shown in accounts screen. |
| D33 | Q33 | Manual transactions may not be future-dated (date ≤ today). Future money is modeled only by recurring rules and upcoming salary hints. | Validation error at boundary. |
| D34 | Q34 | See D15. Budgets targeting a category that is later archived keep working with an archived marker; new budgets cannot pick archived categories. | Already covered. |
| D35 | Q35 | livechart/Skia route rejected. | Superseded by D28. |
| D36 | Q37 | Salary timing: each weekly/monthly job has a payday (weekday for weekly, day-of-month 1–31 for monthly, clamped to the last day of short months). The salary transaction is materialized when the app loads on or after that payday, once per period, dated on the payday. Before payday only a non-counting "upcoming salary" hint is shown. | Idempotency key: `jobId + periodKey`; the job stores `postedPeriodKeys` so deleting the posted transaction never causes a re-post. |
| D37 | Q38 | App lock: biometric or device-credential gate on cold start and after the app has been in the background ≥ 60 seconds; device passcode fallback; settings toggle to disable. | Never falls back to an unlocked app. Uses `expo-local-authentication` (to install). |
| D38 | Q39 | Adjustments are a dedicated transaction type with a signed integer amount on one account, excluded from income, expense, budgets, and analysis; created from the account screen. | See D23 for excluded-type rule. |
| D39 | Defaults | Details I chose without a question, changeable later by adding a decision entry: | |
| D39a | — | Account ordering: `sortOrder` ascending, then `createdAt`. New accounts append. | |
| D39b | — | Seeded expense categories: food, transport, housing, bills, shopping, health, education, entertainment, gifts, other. Seeded income categories: salary, freelance, business, investment, gift, other. Stable ids `expense:<slug>` / `income:<slug>`. | Names added to `en.ts`/`fa.ts` as `categories.expense.<slug>`. |
| D39c | — | Transaction sorting: date descending, then `createdAt` descending. Dashboard "last 5" uses the same order. | |
| D39d | — | CSV columns: `date,type,amount_toman,account,category,note,transfer_id,job_id,recurring_id,principal_toman,interest_toman`; UTF-8 with BOM; ASCII digits; Toman canonical; transfer types serialized as `transfer_out`/`transfer_in`; debt rows fill both split columns. | Formula-injection prefix for free-text fields; see `specs/11-EXPORT.md`. |
| D39e | — | Bundled font: Vazirmatn (SIL OFL) for both scripts, single font with three size steps (`small` 0.9, `medium` 1.0, `large` 1.15 multiplier) on top of OS font scaling. No font-family picker. | Exact multiplier tuned in appearance step. |
| D39f | — | Hourly income rounding: `Math.round(hours × rate)` Toman. Hours allow up to two decimals, max 24 per log. | |
| D39g | — | Receivable debt interest counts as income; payable interest counts as expense. | Symmetric extension of Q12; flagged in D18. |
| D39h | — | Budgets apply from the period in which they are created onward; no historical budget backfill. Unique active budget per `(scope, categoryId, period)`. | |
| D39i | — | Existing device-locale detection stays: device language `fa` → `fa`, otherwise `en`. Onboarding lets the user change it before completing. | |
| D39j | — | V1 target platforms are iOS and Android. Web keeps building but is untested; no web-specific feature work, no Playwright. | From Q19. |
| D39k | — | ~~Route/icon prerequisites: remove `explore` tab; add 4 new tab icon sets (`expenses`, `incomes`, `analysis`, `settings`, each 1x/2x/3x PNG) and reuse `home`.~~ | **Superseded by D46** — no PNG tab icon sets; native symbol icons. |
| D40 | Design | Visual direction **"Warm ledger, firouzeh"**: warm paper/stone neutrals, firouzeh `#0B6E75` light / `#5AC8CF` dark, saffron `#C2740C` family only in icon, splash, and onboarding art. Colour is reserved for money meaning and state; structure comes from type, spacing, grouping, and hairlines. | Tokens live in `DESIGN_SYSTEM.md` §2. |
| D41 | Design | Brand identity: «حسابک» wordmark (Vazirmatn Bold) + geometric monogram, firouzeh on warm paper, saffron micro-accent; config/bundle name `Hesabak`. Icon concepts are shown for user pick before wiring icon, adaptive icon, splash, and favicon. | Deliverables: 1024 icon, Android adaptive foreground/background/monochrome, splash mark, favicon. |
| D42 | Design | Copy voice: Persian informal, friendly, clean conversational (محاوره‌ای تمیز) with imperative buttons and direct errors; English plain "you", sentence case. Auth strings untouched (unmounted). | New strings only; see `DESIGN_SYSTEM.md` §7. |
| D43 | Onboarding | Onboarding is **two screens**: (1) Preferences - language (فارسی first, device-locale default), calendar, Toman note; (2) First account - optional display name, account name, type, opening balance. Supersedes the 4-step flow in spec 01. Draft key `hesabak:v1:onboarding-draft` is kept; completion writes ledger + seeded categories. | Direction flips live and locale-driven per D53 (replaces D50). |
| D44 | Navigation | Each tab is a folder owning its own native `Stack` (`_layout.tsx`) for the native header/large title; the root `Stack` wraps `(tabs)` with `headerShown: false` plus shared detail routes and form sheets, so Back returns to the originating tab. | Supersedes spec 00's "no nested tab stacks". Native headers only; no hand-rolled headers. |
| D45 | Navigation | Quick-add triggers: iOS header `+` on Home/Expenses/Incomes; Android extended FAB on Home and FAB on Expenses/Incomes. Home opens a 3-row Quick add sheet (Expense default, Income, Transfer) then a form with the 3-way type switch; Expenses/Incomes open the form directly with type locked. Adjustment is created only from account detail. | Forms are native `formSheet` routes. |
| D46 | Navigation | Tab icons come from `NativeTabs.Trigger.Icon` with `sf` + `md` default/selected pairs; no tab PNG sets. `explore` route/key and `assets/images/tabIcons/*` are removed. Web tab bar mirrors the 5 routes. | **Supersedes D39k.** |
| D47 | Stack | Drop gluestack-ui entirely (no `@gluestack-ui/*` runtime or dev deps). Styling is NativeWind; native behaviours come from `@expo/ui` universal components inside `Host`/`RNHostView`; icons from `expo-symbols` via one `AppIcon` wrapper taking `{ ios, android, web }` names; own primitives in `src/components/ui/` and one app-level Toast host. | Cleanup of starter gluestack wrappers happens once auth screens are ported. |
| D48 | Tokens | Token governance: `src/global.css` is the canonical CSS-variable source (light + dark); `src/theme/native-colors.ts` is a read-only TS mirror for APIs needing hex values. Jest tests enforce CSS↔TS parity and contrast ratios (text ≥4.5:1; functional borders/focus ring ≥3:1). Decorative hairlines (`border`) are exempt from 3:1. No hex in `src/features/**` or `src/components/ui/**`. | `src/constants/theme.ts` keeps non-colour constants only. |
| D49 | Typography | One font family: Vazirmatn UI variant Regular/Medium/SemiBold/Bold from the official repo (`v33.003`) bundled in `assets/fonts/` with `OFL.txt`; loaded through `expo-font` while the splash is held. Typography roles in `DESIGN_SYSTEM.md` §2.3. | Supersedes D39e's font naming detail; size multipliers unchanged. |
| D50 | Appearance | Direction restart uses `Expo.reloadAppAsync()` from `expo` (works in debug and release); no `expo-updates` dependency. The native direction preference (`forceRTL`/`allowRTL`) is persisted **when the language flips** and at boot, because `I18nManager.isRTL` is a bundle-load snapshot — the reload/next launch reads it. Fallback copy "Close and reopen the app" if the layout does not flip. Web applies `dir` live (no prompt). | **Superseded by D53.** Supersedes the `expo-updates` note in `LOCALIZATION.md` and spec 02. |
| D51 | Verification | A dev-only design gallery route (`/__design`) shows tokens, type ramp, primitives, states, and an `@expo/ui` spike (BottomSheet + RNHostView, Switch in a row, Picker in a sheet) for dark/light, fa/en, RTL/LTR, 200%, keyboard, and screen reader. The spike gate runs before primitives freeze; fallback is RN route sheets + `@expo/ui` pickers only. | Not linked from the tab shell. |
| D52 | Delivery | Phase 0 ships the design foundation only: token pipeline, Vazirmatn, primitive library, 5-tab native shell with placeholder screens, ported auth screens (still unmounted), brand assets, and design gallery. The app opens directly into the shell (auth `SessionProvider` gate removed). Android is verified on device; iOS is verified by construction until hardware is available. | Feature screens land in later phases per `UI_UX_PLAN.md` §7. |
| D53 | Appearance | Layout direction is **live and locale-driven**: `I18nProvider` derives `direction`/`isRtl` from the language; `DirectionRoot` feeds expo-router's `LocaleProvider` and an explicit non-collapsable root `View` `direction` style so app screens, headers/tabs and logical utilities mirror immediately (including Expo Go Android, whose host manifest lacks `android:supportsRtl`). `AppText` sets `writingDirection` and emits logical `start`/`end`/`center` alignment, letting the live Yoga direction resolve it (React Native mirrors explicit `left`/`right` under RTL, so physical values would double-flip). `forceRTL`/`allowRTL` are still persisted at boot and on language flips only for native host chrome on real builds. The restart prompt, `Expo.reloadAppAsync()` and its copy/tests are removed; still no `expo-updates` dependency. | **Supersedes D50.** Supersedes the restart-prompt contract in spec 02, `LOCALIZATION.md`, `DESIGN_SYSTEM.md` and onboarding/settings docs. |
| D54 | RTL icons | Directional icons mirror horizontally (`transform: [{ scaleX: -1 }]`) on the symbol only through `AppIcon`/`IconTile` `mirrorInRtl`, resolved from locale-bound `isRtl` (never `I18nManager.isRTL` mid-session). Quick-add leading arrows and trailing chevron opt in; logos, numbers, charts, media controls, and non-directional icons never mirror. Native `@expo/ui` controls receive explicit `Host layoutDirection` from `isRtl`. Horizontal mirroring is used instead of 180° rotation so up/down flow meaning is preserved and symmetric swap icons still flip. | Documented in [`RTL.md`](./RTL.md). Future directional icons must opt in at their `AppIcon`/`IconTile` usage. |

---

## Superseded chain (quick reference)

| Original | Replaced by | Why |
| --- | --- | --- |
| Language drives calendar (`formatDate`) | D10 | Switching language must not change period boundaries or totals. |
| Single ledger recommendation | D07 | User chose multiple accounts with own balances. |
| Single transfer record | D13 | User chose two linked legs; `transferId` keeps them out of totals. |
| Recurring kind `salary` | D19 | Jobs own salary; two sources double-count. |
| Manual salary posting (earlier settled) | D20 + D36 | User wants salary auto-added per selected period. |
| `react-native-livechart` | D28 | Skia, native-only, no bars; replaced by chart-kit. |
| Real `.xlsx` export / "Both with Excel" | D26 | No safe npm writer; CSV opens in Excel. |
| Plain AsyncStorage without lock | D12 / D37 | Add local app lock while keeping plaintext storage accepted. |
| Charts on dashboard / plain SVG | D28 + D29 | chart-kit on Analysis only. |
| D39k PNG tab icon sets | D46 | Native `sf`/`md` tab icons; no tab PNG assets. |
| 4-step onboarding (spec 01) | D43 | Two screens: Preferences + First account. |
| No nested tab stacks (spec 00) | D44 | Per-tab native Stacks keep headers/back origin correct. |
| gluestack-ui component stack | D47 | NativeWind + `@expo/ui` + own primitives; gluestack removed. |
| `expo-updates` restart | D53 | Live locale-driven direction; no `expo-updates` dependency, no reload prompt. Supersedes D50. |
