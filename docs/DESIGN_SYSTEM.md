# Hesabak Design System — "Warm ledger, firouzeh"

The implementation contract for every screen, component, and token in Hesabak.
It distils [`UI_UX_PLAN.md`](./UI_UX_PLAN.md) into rules the codebase can enforce.
When this document and an older spec disagree, the latest decision in
[`DECISIONS.md`](./DECISIONS.md) wins and the spec is amended.

---

## 1. Principles

1. **Value before setup.** The app opens into the five-tab shell. Privacy is a
   line of copy, not an account wall.
2. **One primary action per screen.** Home = add a transaction. A due rule =
   Mark paid only when it is due.
3. **Tabs navigate; actions are separate.** No raised centre action tab.
4. **Amount-first entry.** Amount is focused first, numeric keypad, sensible
   defaults (first active account, today), then category chips.
5. **Progressive disclosure.** Short tasks are native sheets; long edits are
   pushed screens.
6. **Surface obligations and progress.** Budgets, due bills, debt remainders and
   salary hints are visible without digging.
7. **Confirm only irreversible loss.** Native alert for delete/archive with side
   effects; routine success = dismiss + toast + haptic.
8. **Design every state.** Loading, empty, error, offline; never show an empty
   state before data resolves.
9. **Accessibility is a merge gate.** See §10.
10. **Persian/RTL is the primary locale.** Logical properties, Persian digits,
    Jalali calendar, Vazirmatn, ZWNJ intact.

**Banned:** account wall, fake demo data, everything-is-a-card, purple-gradient
hero, hand-rolled screen headers, floating-pill tab bar, web modal / X-only
sheet, emoji icons, spinner blink, keyboard-hidden submit, colour-only status,
mixed Persian/Latin digits, count-up animation on every number, legacy
`shadow*`/`elevation`.

---

## 2. Visual direction

- **Canvas:** warm paper/stone. **Primary:** firouzeh teal `#0B6E75` light /
  `#5AC8CF` dark.
- **Saffron** (`#C2740C` family) appears only in the app icon, splash, and
  onboarding art. Never reuse it as a warning token.
- **Colour carries money meaning and state.** Structure comes from the type
  ramp, spacing, grouping, and hairlines.

### 2.1 Tokens

`src/global.css` is the canonical source (CSS variables, light and dark).
`src/theme/native-colors.ts` is a read-only TS mirror for APIs that need a hex
value (NativeTabs, router theme, status bar, charts, symbol tint, Reanimated
static colours). `src/constants/theme.ts` keeps only non-colour constants.

| Token | Light | Dark | Notes |
| --- | --- | --- | --- |
| `background` | `#F5F2EC` | `#111110` | app canvas |
| `surface` | `#FFFFFF` | `#1B1A18` | cards, sheets, rows |
| `surface-raised` | `#FFFFFF` | `#252320` | raised / selected surface |
| `surface-sunken` | `#ECE7DF` | `#141312` | inputs, tracks |
| `border` | `#E2DACD` | `#332F2A` | decorative hairline only |
| `border-strong` | `#857B6E` | `#756C60` | functional border, ≥3:1 |
| `text` | `#1C1917` | `#F5F2EC` | primary ink |
| `text-muted` | `#6B6259` | `#A9A196` | secondary ink, ≥4.5:1 |
| `primary` | `#0B6E75` | `#5AC8CF` | firouzeh |
| `primary-foreground` | `#FFFFFF` | `#062A2D` | text on primary |
| `income` | `#0F7A4A` | `#46C886` | positive money |
| `expense` | `#BE3A2B` | `#F77E70` | negative money |
| `transfer` | `#2B5BB5` | `#84A6F5` | transfers |
| `warning` | `#9A5B05` | `#E6B24E` | at-limit, caution |
| `over-budget` | `#A82A1C` | `#F47266` | over limit |

Soft tints (`primary-soft`, `income-soft`, `expense-soft`, `warning-soft`) use
10–12% alpha for icon tiles and chips. Text always uses solid semantic tokens.

Chart palette (fixed order): light `#0B6E75`, `#C2740C`, `#3B5BDB`, `#B5475B`,
`#5E7F2E`, `#8A5A3C`; dark `#5AC8CF`, `#E0A040`, `#84A6F5`, `#E2859A`,
`#9FC168`, `#C7997A`. All ≥3.2:1 on their surface.

### 2.2 Token rules

- **No hex in `src/features/**` or `src/components/ui/**`.** Use Tailwind/NativeWind
  semantic classes or `nativeColors` from the theme module.
- **Contrast:** all text pairs ≥4.5:1 (≥3:1 for large text); functional UI
  borders, focus rings, and icon fills ≥3:1 in light and dark. Decorative
  hairlines (`border`, separators) are exempt. Enforced by Jest.
- **Parity:** a Jest test parses `src/global.css` and compares every colour
  variable with `native-colors.ts`.
- **Theme selection:** forced Light/Dark calls `Appearance.setColorScheme()` at
  the root and drives `useColorScheme()`; `system` follows the OS live. Native
  surfaces (tabs, headers, status bar) get matching colours from
  `native-colors.ts` and the router `ThemeProvider`.

### 2.3 Typography

- **One family:** Vazirmatn UI variant, OFL, bundled in `assets/fonts/` with
  `OFL.txt`. Weights 400 (Regular), 500 (Medium), 600 (SemiBold), 700 (Bold).
  No Inter fallback, no second family, no downloadable fonts.
- **Line height:** Persian body 1.6, headings 1.35; English body 1.45, headings
  1.2. Never letter-spacing, uppercase, or one-line money.
- **Roles:**

| Role | Size / line-height | Weight | Use |
| --- | --- | --- | --- |
| `display` | 34 / 44 | 700 | Home balance, account balance |
| `title` | 24 / 34 | 700 | empty-state / sheet heroes |
| `heading` | 18 / 28 | 600 | section headings, sheet titles |
| `body` | 16 / 26 fa, 16 / 24 en | 400 | default text, inputs |
| `label` | 14 / 22 | 500–600 | row titles, buttons, emphasis |
| `caption` | 12 / 18 | 400–500 | dates, helper text, badges |
| `money-row` | 16 / 24 | 600, tabular | trailing amounts |

- App font-size multiplier (`small` 0.9 / `medium` 1.0 / `large` 1.15, Phase 1)
  composes with OS `fontScale`. No fixed heights on text containers.
- Digits go through shared `Intl` formatters (`fa-IR` → Persian digits). Inputs
  accept Persian, Arabic-Indic, and Latin digits and normalize to integer
  Toman. Never mix digit systems in one value.

### 2.4 Space, radius, elevation

- **Spacing:** 4-pt grid — 4, 8, 12, 16, 20, 24, 32, 48. Screen gutter 16; card
  padding 16 (hero 20); section gap 28–32; group gap 12; row gap 4–8; row
  min-height 56.
- **Radius:** chip 12; input/button 14; card 20; hero 24; sheet top 28; pill 999.
  Use `borderCurve: 'continuous'`; nested corners stay concentric.
- **Elevation:** three levels only. Light: hairline + `boxShadow:
  "0 1px 2px rgb(28 25 23 / .06), 0 8px 24px rgb(28 25 23 / .05)"`; raised and
  sheets `0 12px 32px rgb(28 25 23 / .14)`. Dark: no shadows; step surfaces
  `background → surface → surface-raised`. Never legacy `shadow*`/`elevation`.

### 2.5 Icons and imagery

- One `AppIcon` wrapper around `expo-symbols` (`SymbolView`) with `name` mapped
  per platform: SF Symbol for iOS, Material Symbol for Android and web. No emoji
  glyphs in UI; no remote icon URLs.
- Tabs use `NativeTabs.Trigger.Icon` with `sf` and `md` state pairs; no tab PNG
  sets.
- Category presets: curated 24-icon set (SF + Material pair) and a 10-colour
  palette drawn from chart tokens.
- No large illustration set. Empty states = soft tinted glyph tile, one
  sentence, one action.

### 2.6 Brand

- Wordmark **«حسابک»** in Vazirmatn Bold with a small geometric monogram, firouzeh
  on warm paper, saffron only as a micro-accent. No illustration.
- Config/bundle name `Hesabak`; in-app wordmark «حسابک» (English wordmark
  `Hesabak` in English copy).
- Icon deliverables: 1024 app icon, Android adaptive foreground/background/
  monochrome, splash mark, favicon. Logo/monogram concepts are approved before
  wiring the final assets.
- Native splash uses the paper/canvas background with the mark; no Expo blue,
  no animated gradient.

### 2.7 Motion and haptics

- Durations 120 / 200 / 280 / 380 ms. Springs: FAB→sheet (`stiffness 240,
  damping 20`), period thumb, budget bar width 380–450 ms cubic-out.
- Animate: sheet presentation, pressed feedback (buttons scale 0.97; row
  highlight), period thumb, budget bars, chart bars once on mount (40 ms
  stagger), row removal.
- Do not animate: list scroll entrances, repeated tab switches, count-ups on
  every number, infinite shimmer over balances, chart reveal on every focus.
- Reduce Motion: transforms/springs become ≤100 ms opacity; state stays visible.
- Haptics (`expo-haptics`, added with the feature phase that uses it): selection
  on period/type change, light impact on FAB/save, success on Record payment,
  warning on over-budget. Haptics are never the only signal.

---

## 3. Navigation and shell

- **Five tabs:** Home, Expenses, Incomes, Analysis, Settings via `NativeTabs`
  (`expo-router/native-tabs`). No raised centre tab, no custom pill bar, no
  quick-add on Analysis/Settings.
- **Per-tab native Stack:** each tab is a folder with its own `_layout.tsx`
  `Stack`. That stack owns the native header, large-title behaviour, and any
  tab-local pushed screens.
- **Root Stack:** wraps `(tabs)` with `headerShown: false`, plus all shared
  detail routes (accounts, categories, budgets, recurring, jobs, hours) and
  create/edit forms. Shared routes push above the tab bar, so Back returns to
  the tab that opened them.
- **Titles:** Home uses a greeting as its collapsing large title («سلام، {name}»
  when a profile name exists, else «حسابک»). Other tabs use static translated
  titles. Detail routes use translated native header titles + back.
- **Forms:** presented as native `formSheet` on iOS/Android (`modal` on web).
  On Android form sheets have no native header, so the sheet body renders its
  own translated title and actions. Short action sheets use `@expo/ui`
  `BottomSheet` + `RNHostView` or a route form sheet, chosen by the spike.
- **Confirmations:** native alert naming the item and side effect. Routine
  success = dismiss + toast + haptic.
- **Tab icons:** `NativeTabs.Trigger.Icon` with `sf` and `md` default/selected
  pairs. `explore` route, keys, and `assets/images/tabIcons/*` are removed.
- **Web:** compiles; `app-tabs.web.tsx` mirrors the same five routes/labels. No
  web-specific feature work (D39j).
- **Auth:** `(auth)` files stay on disk unmounted; Phase 0 removes the auth gate
  and ports auth components to the new primitive APIs so tests stay green. No
  auth design work in v1.

---

## 4. Component stack and inventory

**Stack:** NativeWind (styling) + `@expo/ui` universal (native behaviours
BottomSheet, Switch, Picker). **gluestack-ui is removed** — no
`@gluestack-ui/*` runtime or dev dependencies. Every `@expo/ui` subtree is
wrapped in `Host`; RN content inside universal layout goes through `RNHostView`.

**Spike gate before primitives freeze:** `@expo/ui` BottomSheet +
`RNHostView` with keyboard, RTL, 200% scale, dark mode, screen reader; universal
`Switch` in a grouped row; `Picker` wheel/menu inside a sheet. Fallback: RN
route sheet + `@expo/ui` pickers only.

**Primitives in `src/components/ui/`:**

- `AppText` — typography roles, token colours, `accessibilityRole` pass-through
- `Button` — primary / secondary / ghost / destructive; `sm` / `md` / `lg`;
  `loading`; pressed scale; min 44×44 pt (48 dp Android)
- `IconButton` — ≥44 pt target, required translated `accessibilityLabel`
- `TextField` — visible label, helper/error, live-region error, secure reveal
- `AmountInput` — numeric keypad, Toman suffix, inline validation
- `Card` — surface only; no nested card-on-card by default
- `ListGroup` / `ListRow` — hairline separators, 56-pt min, grouped a11y labels
- `SectionHeader`, `SegmentedControl`, `Chip`, `Badge`, `ProgressBar`
- `AmountText` — signed money with sign + arrow + label (never colour-only)
- `AppIcon` — cross-platform symbol wrapper; `IconTile` for soft tinted tiles
- `BottomSheet` wrapper, `DatePickerSheet`, `PickerSheet`
- `EmptyState`, `ErrorState`, `Skeleton`
- `Toast` / Snackbar provider — one app-level toast host, no per-screen snackbars
- `PeriodSwitcher`
- `TransactionRow`, `BudgetProgressRow`, `DueRow`, `AccountRow`, `FilterSheet`

Feature rows/sheets compose primitives; they do not re-implement colours,
spacing, or typography.

---

## 5. Quick-add and forms

- **Home:** iOS header `+` toolbar button; Android extended FAB. Opens the
  **Quick add** sheet with three 64-pt rows: Expense (first/default), Income,
  Transfer, each with a semantic icon tile.
- **Expenses tab:** direct Add expense trigger (iOS header `+`, Android FAB).
- **Incomes tab:** direct Add income trigger (iOS header `+`, Android FAB).
- Forms opened from Home's Quick add sheet show a 3-way Expense | Income |
  Transfer segmented switch at the top so a mis-tap is one tap to fix. Forms
  opened from Expenses/Incomes are locked to that tab's type.
- **Adjustment** is never in Quick add and never in the type switch; it is
  created only from account detail.
- FAB is bottom-trailing (logical end; bottom-left in RTL), 16 above the tab
  bar. Scroll content bottom padding ≥96 so it never covers the last row.

---

## 6. Screen contracts

### 6.1 Four-state contract (all data screens)

- **Loading:** skeleton matching layout on first load; never show empty first.
- **Empty:** glyph + one sentence + one next action.
- **Error:** translated message + Retry; keep existing content on refresh
  failure.
- **Content + refresh:** pull-to-refresh; stale content stays until new data
  resolves.

### 6.2 Screen blueprints

- **Home (D22 order, four bands):** hero (total balance + active account rows),
  period (Day/Week/Month + income/expense/net), plan & due (budget progress,
  due in 7 days, debt summary), recent (last 5 + See all). Only the hero and
  chart containers use Card surfaces.
- **Add/edit transaction:** amount-first; account picker; frequent/recent
  category chips + all-categories sheet; date row → `DatePickerSheet`; optional
  note ≤280; sticky footer above keyboard; edit mode has a destructive Delete
  row with a specific confirm alert.
- **Expenses / Incomes:** native title; due items payables/receivables; Incomes
  adds salary hint + Jobs row; period switcher; filters as removable chips;
  day-grouped list with sticky date headers; day total.
- **Mark-paid sheet:** rule, occurrence date, editable amount for bills, fixed
  account (D32), settlement date, category display, note; primary Record
  payment; errors keep sheet open; success closes + toast + haptic.
- **Budgets:** scope/category, period chip, spent/limit, 8-pt progress bar,
  status text + icon (ok/at-limit/over-budget), remaining/overspent. No colour
  only.
- **Jobs:** kind badge, employer, rate, next payday or project progress;
  detail summary + kind-specific primary action + postings; log-hours live
  preview.
- **Accounts / Categories:** grouped active rows, archived sections, account
  detail hero + info + actions + history; category icon/colour grids.
- **Analysis:** Week/Month, KPI row, 6-period grouped bars, top-6 + Other
  horizontal breakdown, textual alternative always rendered, one-sentence chart
  a11y label, RTL presentation order.
- **Settings:** grouped native-style sections — Profile, Appearance, Security,
  Data, About. Lock screen opaque over content. Export sheet JSON/CSV with
  Toman note.

---

## 7. Persian, RTL, and copy voice

- **Language default:** device detection `fa` → `fa`, otherwise `en`; فارسی
  listed first and preselected on Persian devices (D39i). "Persian is default"
  means primary locale, not a forced default.
- **Direction:** `fa` = RTL, `en` = LTR. Layout direction mirrors live from the
  locale via `DirectionRoot` (`LocaleProvider` + non-collapsable root View
  `direction` style) and `AppText` (`writingDirection` + logical `start`/`end`
  alignment), including in Expo Go Android (D53). The native host preference
  `I18nManager.allowRTL(true)` + `I18nManager.forceRTL(locale === 'fa')` is
  still persisted at launch and on language flips for real builds' native host
  chrome next start, but no restart prompt or reload exists. Web applies `dir`
  live too. Direction changes keep the onboarding draft intact.
- **Logical properties only:** `ms/me/ps/pe/start/end/text-start`; no physical
  left/right margins or alignment. Mirror directional icons only (back,
  chevrons, swap, send) via `AppIcon`/`IconTile` `mirrorInRtl`; never mirror
  logos, clocks, media controls, numbers, or chart numeric order. Native
  `@expo/ui` controls pass `layoutDirection` from locale `isRtl`. See
  [`RTL.md`](./RTL.md) for the complete RTL implementation and verification
  guide.
- **Digits and calendar:** display through `Intl`; Persian digits in `fa`;
  never Arabic-Indic `٠١٢` or Latin digits inside Persian values. Jalali dates,
  months, weekdays; week starts Saturday; canonical calendar is per-ledger and
  language never changes boundaries (D10).
- **Charts in RTL:** chronological start at reading-start side (right in RTL),
  bars grow from start; internals may stay LTR with presentation data reversed;
  axis numerals never reversed.
- **Mixed Latin tokens:** isolate brand "Hesabak" and URLs in bidi text; no
  Latin punctuation in Persian sentences.
- **Copy voice — Persian:** informal, friendly, clean conversational
  (محاوره‌ای تمیز): contractions (رو، می‌تونی، حسابت), imperative buttons («ثبت
  کن»، «ادامه بده»), friendly direct errors («مبلغ باید بیشتر از صفر باشه.»).
  No slang, no bureaucratic phrasing, no formal «شما» unless unavoidable.
  Preserve ZWNJ and Persian ی/ک.
- **Copy voice — English:** plain, friendly "you", sentence case, imperative
  buttons ("Save", "Continue"), direct errors ("Enter an amount greater than
  zero."). No exclamation marks in errors.
- Auth strings stay untouched (unmounted); all other new strings follow this
  voice.

---

## 8. Accessibility

- Every control has a role and a translated label when icon-only; state
  (`selected`, `disabled`, `busy`, `checked`) is exposed.
- Touch targets ≥44×44 pt iOS / ≥48×48 dp Android, spaced ≥8 pt.
- Contrast per §2.2. Never colour-only: sign + arrow + label for money; status
  text + icon for budgets, overdue, archived; check icon for selection.
- Text scales to OS 200% × app `large` with no clipping at 320-pt width and
  longest Persian strings. No fixed heights on text.
- Forms: visible labels, errors attached to fields and announced via live
  region; results announced.
- Charts: `accessibilityLabel` summary + textual alternative.
- Reduce Motion honoured; no essential information only animated.
- One screen-reader traversal (TalkBack on Android in Phase 0) recorded in the
  PR per feature.

---

## 9. Verification

**Automated (Phase 0):** typecheck, lint, Jest, token parity CSS ↔ TS, contrast
ratios for all text and functional-UI pairs, dictionary parity, primitive
role/label/state tests.

**Manual device matrix (per feature):** Android + iOS; 320-pt width; 200% OS +
app large; RTL/LTR (fa/en); light/dark; Reduce Motion; screen reader; keyboard
open on forms; long Persian strings; large Rial-sized amounts; negative balance;
(Phase 1+) Rial display. Phase 0 hardware is an Android phone; iOS remains
verified by construction until an iOS device/simulator is available.

**Dev design gallery:** a dev-only route (`/__design`) shows tokens, type ramp,
primitives, the `@expo/ui` spike, and the four-state components in the selected
theme/locale for review. It is not linked from the tab shell.

---

## 10. Out of scope for the foundation

No new features. Auth screens stay unmounted and unstyled beyond primitive
compatibility. No onboarding carousel, no extra chart types, no cloud/sync.
Phase 1 (`feature/appearance`) owns theme/font/language/Rial controls and the
live locale-driven direction boundary using these primitives.
