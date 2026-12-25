# Hesabak UI/UX Design Plan — "Warm ledger, firouzeh"

> **Visual direction superseded by D55.** The approved theme is now
> **Nocturne Glass / Daylight Glass** (glassmorphic dark default, light variant,
> gradient primaries). See [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) §2 and D55
> in [`DECISIONS.md`](./DECISIONS.md) for the live palette, radii, and glass
> rules; the product rules, UX flows and phases below remain the plan.

Approved visual direction and UX plan for the Hesabak Expo/React Native app.
Discussion artifact only — no code has been changed yet. Implementation starts on
`feature/design-foundation` and follows the phases in §7.

**Decisions already approved by the product owner**

- Visual direction: warm stone/paper neutrals + firouzeh turquoise primary.
- Existing feature specs may be amended where UX wins (logged in §7 and
  `DECISIONS.md` during the foundation step).

**Stack assumptions verified in the repo:** Expo SDK 58 (`expo ~58.1.4`), React
Native 0.88.2, React 19.3, Expo Router, NativeWind 5 rc, gluestack-ui v5,
`@expo/ui` 58.2.0 universal layer, `expo-symbols`, `expo-glass-effect`,
`expo-image`, Reanimated 4.7. `react-native-chart-kit` v2 is required for
Analysis (D28) and is not installed yet.

---

## 1. Research basis → product rules

Benchmarks: Apple HIG / iOS 26 Liquid Glass, Material 3 Expressive (2025),
Linear 2026 refresh, Copilot Money, Monzo, Nubank, NN/g, Vazirmatn docs,
WCAG 2.2.

What we borrow:

- **Apple HIG / iOS 26:** native tab bar, native headers, form sheets, system
  controls, large titles, concentric corners. No fake chrome.
- **Material 3 Expressive (Android):** tonal surfaces + spring motion only.
  Not its palette or bold shapes.
- **Linear 2026:** fewer borders, warmer grays, hierarchy from type/spacing.
  "Structure felt, not seen."
- **Copilot Money:** quiet neutral canvas; colour only where it carries
  meaning (money, categories, status). Surface upcoming obligations/progress
  on Home.
- **Monzo / Nubank:** plain-language trust, navigation by user mental model,
  no dark patterns.
- **NN/g:** light mode default; dark follows OS unless forced.

| #   | Rule                             | Hesabak application                                                                                  |
| --- | -------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1   | Value before setup               | Compress onboarding to 2 screens; privacy line, not an account wall                                  |
| 2   | One primary action per screen    | Home = add transaction; rule detail = Mark paid only when due                                        |
| 3   | Tabs navigate; actions separate  | 5 tabs, no raised center action tab                                                                  |
| 4   | Amount-first entry               | Autofocus amount, numeric keypad, default account/today, category chips                             |
| 5   | Progressive disclosure           | Short tasks = native sheets; long edits = pushed screens                                             |
| 6   | Surface obligations & progress   | Budgets, due bills, debt remainders, salary hints visible without digging                            |
| 7   | Confirm only irreversible loss   | Native alert only for delete/archive with side effects; no success dialogs                          |
| 8   | Design every state               | Loading, empty, error, offline; never empty state before ledger resolves                             |
| 9   | Accessibility is a merge gate    | 44/48 pt targets, 200% + app large, AA, labels/roles, no colour-only                                 |
| 10  | RTL/Persian is default           | Logical properties, Persian digits, Jalali dates, Vazirmatn, ZWNJ intact                             |

**Banned anti-patterns:** account wall; fake demo transactions; everything-is-a-
card; purple-gradient hero; hand-rolled headers; floating-pill tab bar; web
modal / X-only sheet; emoji icons; spinner blink; keyboard-hidden submit;
colour-only status; mixed Persian/Latin digits; count-up animation on every
number; legacy `shadow*`/`elevation`.

---

## 2. Design system

### 2.1 Direction

- Canvas: warm paper/stone. Primary: firouzeh teal `#0B6E75` (light) /
  `#5AC8CF` (dark).
- Saffron (`#C2740C` family) only in app icon/splash/onboarding art. Never
  reused as warning.
- Colour is reserved for money meaning and state. Structure comes from the
  type ramp, spacing, grouping, and hairlines.

### 2.2 Tokens (verified contrast)

| Token             | Light     | Ratio on surface | Dark      | Ratio on surface |
| ----------------- | --------- | ---------------- | --------- | ---------------- |
| background        | `#F5F2EC` | —                | `#111110` | —                |
| surface           | `#FFFFFF` | —                | `#1B1A18` | —                |
| surface-raised    | `#FFFFFF` + L1 | —           | `#252320` | —                |
| surface-sunken    | `#ECE7DF` | —                | `#141312` | —                |
| border (hairline) | `#E2DACD` | 1.39             | `#332F2A` | 1.31             |
| border-strong     | `#857B6E` | 4.15 (≥3:1 UI)   | `#756C60` | 3.37             |
| text              | `#1C1917` | 17.49            | `#F5F2EC` | 15.56            |
| text-muted        | `#6B6259` | 5.97             | `#A9A196` | 6.81             |
| primary           | `#0B6E75` | 6.00             | `#5AC8CF` | 8.78             |
| primary-foreground| `#FFFFFF` | 6.00 on primary  | `#062A2D` | 7.70 on primary  |
| income            | `#0F7A4A` | 5.38             | `#46C886` | 8.17             |
| expense           | `#BE3A2B` | 5.48             | `#F77E70` | 6.77             |
| transfer          | `#2B5BB5` | 6.43             | `#84A6F5` | 7.25             |
| warning / at-limit| `#9A5B05` | 5.42             | `#E6B24E` | 8.98             |
| over-budget       | `#A82A1C` | 6.97             | `#F47266` | 6.17             |

Chart palette (fixed order, light): `#0B6E75`, `#C2740C`, `#3B5BDB`, `#B5475B`,
`#5E7F2E`, `#8A5A3C`; dark: `#5AC8CF`, `#E0A040`, `#84A6F5`, `#E2859A`,
`#9FC168`, `#C7997A`. All ≥3.2:1 on surface.

Add soft tints (`primary-soft`, `income-soft`, `expense-soft`, `warning-soft`)
at 10–12% alpha for icon tiles/chips; text always uses solid semantic tokens.

### 2.3 Token governance

Current drift: two token sources (`src/global.css` vs `src/constants/theme.ts`),
pink-tinted dark primary, missing income/expense/transfer/over-budget tokens,
starter splash/animated gradient hardcodes `#208AEF` / `#3C9FFE`.

Fix:

- `src/global.css` = canonical CSS variables for NativeWind/gluestack classes.
- `src/theme/native-colors.ts` = TS mirror only for APIs needing hex
  (NativeTabs, stack theme, status bar, charts, SymbolView tint, Reanimated
  static colors).
- `src/constants/theme.ts` reduced to non-colour constants (`Spacing`,
  `MaxContentWidth`, `BottomTabInset`, font names).
- Jest parity test: CSS vars = TS colours; contrast test for all text/surface
  pairs.
- Zero hex in `src/features/**` and `src/components/ui/**`.
- Replace Expo splash/animated-icon branding with Hesabak mark + canvas
  background.

### 2.4 Typography

- **Vazirmatn UI variant** (OFL), weights 400/500/600/700 only; bundle files +
  licence in `assets/fonts/`. No Inter fallback, no second family.
- Persian body line-height 1.6; headings 1.35. English body 1.45; headings 1.2.
- Never letter-spacing, uppercase, or `numberOfLines={1}` on money.

| Role       | Size / line-height        | Weight    | Use                                  |
| ---------- | ------------------------- | --------- | ------------------------------------ |
| display    | 34 / 44                   | 700       | Home balance, account-detail balance |
| title      | 24 / 34                   | 700       | Empty-state / sheet heroes           |
| heading    | 18 / 28                   | 600       | Section headings, sheet titles       |
| body       | 16 / 26 (fa), 16 / 24 (en)| 400       | Default text, inputs                 |
| label      | 14 / 22                   | 500–600   | Row titles, buttons, meta-emphasis   |
| caption    | 12 / 18                   | 400–500   | Dates, helper text, badges           |
| money-row  | 16 / 24                   | 600, tabular-nums | Trailing amounts              |

App font-size multiplier 0.9 / 1.0 / 1.15 × OS `fontScale`. No fixed heights on
text containers.

Digits: format through shared `Intl` formatters (`fa-IR` → Persian digits).
Inputs accept Persian, Arabic-Indic, and Latin digits; normalize to ASCII
integer Toman. Never mix digit systems in one value.

### 2.5 Space, radius, elevation

- Spacing 4-pt grid: 4, 8, 12, 16, 20, 24, 32, 48. Gutter 16; card padding 16
  (hero 20); section gap 28–32; group gap 12; row gap 4–8; row min-height 56.
- Radius: chip 12; input/button 14; card 20; hero 24; sheet top 28; pill 999.
  Always `borderCurve: 'continuous'`; nested corners concentric.
- Elevation: 3 levels. Light: hairline + `boxShadow: "0 1px 2px rgb(28 25 23 / .06), 0 8px 24px rgb(28 25 23 / .05)"`;
  raised/sheets `0 12px 32px rgb(28 25 23 / .14)`. Dark: no shadows — step
  surfaces `#111110 → #1B1A18 → #252320`. Never legacy `shadowColor`/`elevation`.

### 2.6 Icons & imagery

- Single `AppIcon` wrapper: SF Symbols iOS, Material symbols Android, mapped
  name pairs. No emoji glyphs in UI.
- Tabs: native `NativeTabs` icons. Spike `sf` + Android `drawable`; if Android
  drawables are impractical without native edits, keep template PNG sets for
  Android and SF Symbols for iOS. Update spec 00 / D39k accordingly.
- Category presets: curated 24-icon set (SF + Material pair) + 10-colour palette
  using chart tokens.
- No large illustration set. Empty states = soft tinted glyph tile + one
  sentence + one action. Brand mark = simple monogram/wordmark "حسابک" concept.

### 2.7 Motion & haptics

- Durations 120/200/280/380 ms. Springs: FAB→sheet (`stiffness 240, damping 20`),
  period thumb, budget bar width 380–450 ms cubic-out.
- Animate: sheet presentation, pressed feedback (buttons scale 0.97; rows
  highlight), period thumb, budget bars, chart bars once on mount (40 ms
  stagger), row removal.
- Do not animate: list scroll entrances, repeated tab switches, count-ups on
  every number, infinite shimmer over balances, chart reveal on every focus.
- Reduce motion: transforms/springs → ≤100 ms opacity; state still visible.
- Haptics (install `expo-haptics` via `expo install`): selection on period/type
  change, light impact on FAB/save, success on Record payment, warning on
  over-budget. Never sole signal.

---

## 3. Navigation & component strategy

### Navigation

- Keep 5 tabs: **Home, Expenses, Incomes, Analysis, Settings**. `NativeTabs`
  only. No raised center tab, no custom pill tab bar.
- Use native stack headers/large titles wherever a stack owns the screen.
  **Amend spec 00:** remove "hand-rolled tab titles/headers" convention;
  revisit "no nested tab stacks" so each tab root can carry native header
  config or root stack shows headers for tab routes.
- Detail routes: native stack header, translated title, back. Forms
  (`transactions/new`, `[id]`, budgets, recurring, jobs): routes presented as
  native `formSheet`/modal — not custom centered dialogs.
- Short action sheets (quick-add chooser, mark-paid, export, filters): `@expo/ui`
  `BottomSheet` (with `RNHostView` for RN content) or route form sheet — pick
  after spike.
- Consequential confirmations: native alert naming the item and side effects.
  Routine success: dismiss + toast + haptic; never a confirmation alert.

### Quick-add model (amends spec 08 layout note)

- **Home:** iOS header `+` toolbar button; Android extended FAB. Opens
  **Quick add** sheet: three 64-pt rows — Expense (first/default), Income,
  Transfer — each with semantic icon tile. Expense opens amount form directly.
- **Expenses tab:** direct Add expense trigger (iOS header `+`, Android FAB).
  **Incomes tab:** direct Add income trigger.
- FAB bottom-trailing (logical end; bottom-left in RTL), 16 above tab bar; scroll
  content bottom padding ≥ 96 so it never covers the last row. No quick-add on
  Analysis/Settings.

### Component inventory (`src/components/ui` + shared)

`AppText`, `Button` (primary/secondary/ghost/destructive; sm/md/lg; loading),
`IconButton`, `TextField`, `AmountInput`, `Card` (surface only), `ListGroup` /
`ListRow` (hairline separators, 56-pt min), `SectionHeader`, `SegmentedControl`,
`Chip`, `Badge`, `ProgressBar`, `AmountText`, `AppIcon`, `BottomSheet` wrapper,
`DatePickerSheet`, `EmptyState`, `ErrorState`, `Skeleton`, `Toast/Snackbar`,
`PeriodSwitcher`, `TransactionRow`, `BudgetProgressRow`, `DueRow`,
`AccountRow`, `FilterSheet`.

Stack rules:

- Keep **NativeWind + gluestack-ui** as styling base; rework existing
  Button/Input/Text/Card variants to the token contract (current `h-9`/
  `rounded-md` buttons are below 44 pt and off-brand).
- Use **`@expo/ui` universal** where native behaviour matters: BottomSheet,
  Switch (settings toggles), Picker (calendar year/month/day wheels), possibly
  Menu. Every `@expo/ui` tree wrapped in `Host`.
- **Spike gate before primitives freeze:** BottomSheet + `RNHostView` with
  keyboard, RTL, 200% scaling, dark mode, VoiceOver/TalkBack; same for universal
  Switch inside grouped rows. Fallback: RN modal route sheet + `@expo/ui` picker
  wheels only.
- Charts: `react-native-chart-kit/v2` wrapper only (D28): `withShadow={false}`,
  zero baseline, horizontal gridlines only (≤3), transparent background, 11-pt
  muted labels, compact locale formatter.
- Dates: shared calendar-aware `DatePickerSheet` with three `@expo/ui` Pickers
  (year/month/day) + Today + Done; future days disabled.

---

## 4. Screen blueprints

### 4.1 Onboarding — amend spec 01: 4 steps → 2 screens, ≤ 60 s

**Screen 1 — Preferences:** privacy line "No account. Your data stays on this
device." Language cards (فارسی / English, check not colour-only). Calendar
segmented Jalali/Gregorian prefilled from language, with live sample date.
Currency confirmation row: "Toman — Rial display available later in Settings."

**Screen 2 — First account:** optional display name; account name; type
segmented Cash / Bank / Card; opening balance amount input with Toman suffix;
primary "Start using Hesabak".

- Progress "1 of 2"; back preserves draft; draft persisted
  (`hesabak:v1:onboarding-draft`) and resumes.
- Direction flip: layout mirrors live from the language choice; no restart
  prompt or relaunch. The persisted draft stays intact.
- Completion → empty Home with one dismissible first-run card: "Record your
  first expense" (no fake data).

### 4.2 Home dashboard — keep D22 section order, compress into 4 bands

1. **Hero band:** greeting + total balance (display, tabular, muted "تومان");
   negative = minus + down icon + text label + tinted border; active accounts as
   grouped rows inside/below hero (type icon, name, balance). No archived
   accounts.
2. **Period band:** Day/Week/Month segmented (default Month) + income / expense /
   net figures. Income = `+`/up arrow/income colour; expense = `−`/down
   arrow/expense colour; net emphasized. Unit shown once, rows omit unit.
3. **Plan & due band:** budget progress rows (overall + up to 2 category
   budgets; status text + icon + colour + remaining); "Set a budget" link when
   none. Due in next 7 days: grouped Overdue / Today / Upcoming rows with
   translated date + day count, bound account, amount, `Mark paid` button ≥44 pt.
   Debt summary two rows (owed by me / owed to me). Hairlines + section headers,
   not separate cards.
4. **Recent band:** last 5 transactions using shared `TransactionRow`; "See all"
   link; quick-add triggers.

Only hero + chart containers use Card surface. Loading = skeleton mirroring
bands; empty = zero totals + first-expense card; error = translated message +
Retry. Pull-to-refresh. Mark-paid success → toast + haptic + refreshed selectors
(no success alert).

### 4.3 Add / edit transaction

- Amount-first sheet: large amount field autofocused, numeric keypad, muted
  Toman suffix; validation inline.
- Type switch only when entered from generic Quick add (Expense / Income /
  Transfer). Adjustment only from account detail.
- Account row → picker sheet (active accounts). Category = frequent/recent chips
  first + "All categories" picker sheet; optional "No category"; archived
  category shown as marker only when editing existing value.
- Date row default today → `DatePickerSheet`; future blocked.
- Note optional, multiline, 280 max.
- Sticky footer Save above keyboard (`react-native-keyboard-controller` or
  keyboard-aware scroll; `keyboardShouldPersistTaps="handled"`); button shows
  pending spinner, blocks double save; failure keeps input + inline/error banner
  with live region.
- Transfer: From / To rows + swap icon, same amount/date/note; source ≠
  destination inline error.
- Edit mode: Delete destructive row at bottom → native alert naming item + exact
  consequence (both transfer legs / recurring revert / salary not re-posted).

### 4.4 Expenses & Incomes tabs

Native title. Top section: due items (payable on Expenses, receivable on
Incomes) with Mark paid; Incomes adds upcoming salary hint row (clearly
informational, non-counting) and Jobs entry row.

Below: period switcher with prev/next + period label (canonical calendar);
filter button → filter sheet; active filters shown as removable chips. List
grouped by day with sticky date header + daily total. Row: 40-pt category icon
tile, title/category, account + note preview, signed tabular amount. Empty state
= glyph + one sentence + Add expense/income. Loading skeleton rows; error with
Retry; pull-to-refresh.

### 4.5 Mark-paid sheet & recurring rules

Sheet: rule title, occurrence date, amount prefilled (editable for bills), fixed
account row read-only (D32), settlement date default today, category display
(archived marker when needed), optional note. Debt: principal + interest fields
with remaining principal helper; validation inline. Primary **Record payment**;
pending state; errors keep sheet open. Success closes sheet, toast, pointer
advances, Home/lists refresh.

Rule index: grouped active rules with status chips (overdue/due/upcoming/paused/
completed) + archived section. Rule detail: summary card, primary Mark paid only
when due/overdue, secondary actions (Pause/Resume, Edit, Archive, Delete if
eligible) in overflow/menu; generated history list.

### 4.6 Budgets

Rows: scope/category, period chip, `spent / limit`, progress bar (8 pt,
rounded), status label + icon: ok (primary/income tone), at-limit (warning),
over-budget (expense/over) — never colour only; remaining or overspent amount.
Archived section with marker. Add/edit form sheet: scope segmented, category
picker (active expense only), period segmented, amount input; duplicate error
inline.

### 4.7 Jobs

List: active jobs grouped; row = kind badge, title/employer, rate formatted, next
payday/upcoming hint or project paid/total progress; inactive/completed section.
Detail: summary + kind-specific primary action (Log hours / Post payment),
postings history list; overflow: Pause/Activate, Edit, Mark complete, Delete when
no postings. Hour log form shows live computed preview.

### 4.8 Accounts & Categories

Accounts: active grouped rows with type icon + balance (negative distinct),
archived section, Add account. Account detail: hero balance, info rows (opening
balance with locked hint once transactions exist), actions (Adjustment, Edit,
Archive/Unarchive, Delete when eligible), grouped history using
`TransactionRow`. Archive warning alert lists paused rules/jobs.

Categories: Expense/Income segment; rows with icon tile + colour swatch + name
(seeded translated, custom literal) + archived marker; archived subsection.
Add/edit form with icon preset grid + colour preset grid.

### 4.9 Analysis

Native title + Week/Month segmented. Period KPI row: income, expense, net
(formatted, signed cues). Trend card: grouped bars for 6 canonical periods, zero
baseline, income/expense tokens + direct legend labels, compact axis. Category
breakdown: horizontal bars sorted spent desc, top 6 + Other (neutral), each row
also shows name, formatted amount, percent; no pie/donut. RTL: chronological
start at reading-start side (right in RTL), bars grow from start; chart internals
may stay LTR with reversed presentation data. Empty states for both charts;
textual alternative list always rendered; chart wrapper carries one-sentence
`accessibilityLabel`. Chart bars animate once unless Reduce Motion.

### 4.10 Settings, app lock, export

Grouped native-style list sections (no cards per row):

- **Profile:** initial avatar + name row → edit sheet (1–40, validation).
- **Appearance:** theme segmented (System/Light/Dark), font size segmented + live
  sample, language, currency display Toman/Rial with helper "Display only —
  amounts are entered in Toman".
- **Security:** App lock switch + subtitle explaining cold start and 60-second
  background lock; unavailable hardware → translated explanation, stays off.
- **Data:** Accounts, Categories, Budgets, Recurring rules, Export backup rows
  with leading icon tile + trailing chevron.
- **About:** name, version, "Your data stays on this device. No account, no
  network."

Lock screen: opaque canvas over app content (no balances visible), brand mark,
"Hesabak is locked", short explanation, primary Unlock, Cancel keeps locked,
retry hint on failure. Export sheet: JSON / CSV option rows, "Amounts are in
Toman" note, pending state, inline error; share sheet dismissal is not an error.
Toast component instead of custom snackbars per screen.

### 4.11 Four-state contract (all data screens)

- **Loading:** skeleton matching layout for first load; never show empty first.
- **Empty:** glyph + one sentence + one next action.
- **Error:** translated message + Retry; preserve existing content on refresh
  failure.
- **Content + refresh:** pull-to-refresh; stale content stays until new data
  resolves.

---

## 5. Persian / RTL requirements

- Logical utilities only (`ms/me/ps/pe/start/end/text-start`); never physical
  margins/left-right.
- Mirror directional icons only (back, chevrons, swap, send). Never mirror logos,
  clocks, media controls, numbers, charts' numeric order.
- Persian digits via `Intl` for display; parse all digit forms on input. Never
  Arabic-Indic `٠١٢` or Latin digits inside `fa` values.
- Vazirmatn everywhere; no letter-spacing/uppercase; preserve ZWNJ; Persian ی/ک
  (not Arabic ي/ك) in dictionary and fixtures.
- Jalali calendar labels/months/weekdays; week starts Saturday; weekend Thu–Fri
  awareness in copy only (no logic beyond canonical calendar).
- Charts: RTL reading order as above; axis numerals never reversed; compact
  labels use locale digits.
- Mixed Latin tokens (brand "Hesabak", URLs) isolated in bidi text; no Latin
  punctuation in Persian sentences.
- Direction mirrors live from locale: `DirectionRoot` drives expo-router
  `LocaleProvider` and the root View `direction`; `AppText` sets
  `writingDirection` and logical start/end alignment. The native preference
  (`I18nManager.forceRTL` + `allowRTL`) is still written on language flip and at
  launch for real-build host chrome next start. No restart prompt/reload; web
  applies `dir` immediately too. Directional icons opt into `mirrorInRtl`
  (`AppIcon`/`IconTile`); native `@expo/ui` controls pass `layoutDirection`.
  Full contract, tests, and manual checklist: [`RTL.md`](./RTL.md).

---

## 6. Accessibility gates (per screen, not deferred)

- Every control: role, translated label when icon-only, state (`selected`,
  `disabled`, `busy`, `checked`); icon buttons labelled; rows grouped with
  full-value labels.
- Touch targets ≥ 44×44 pt iOS / 48×48 dp Android, spaced ≥ 8 pt.
- Contrast: text ≥ 4.5:1, large ≥ 3:1, UI borders/icons ≥ 3:1 light + dark (token
  tests enforce).
- Meaning never colour-only: sign + arrow + label for money; status text + icon
  for budgets, overdue, archived; check icon for selection.
- Text scales OS 200% × app large with no clipping. Verify 320-pt width and
  longest Persian fixture strings.
- Forms: visible labels (not placeholder-only), errors attached to fields +
  announced via live region, results announced.
- Charts: label summary + textual alternative.
- Motion: Reduce Motion honoured; no essential info only animated.
- Screen-reader pass: one VoiceOver or TalkBack traversal per feature, recorded
  in PR.

---

## 7. Implementation plan in repo

New branch before `feature/appearance`: **`feature/design-foundation`**.

| Phase | Scope | Gate |
| --- | --- | --- |
| 0. Design foundation | Tokens in `global.css`, `theme/native-colors.ts`, parity/contrast tests; Vazirmatn + licence; AppIcon wrapper; primitives (`Button`, `TextField`, `AmountInput`, `Card`, `ListRow`, `SectionHeader`, `SegmentedControl`, `ProgressBar`, `EmptyState`/`ErrorState`/`Skeleton`, `Toast`); native header/tab shell; replace Expo splash/animated icon; `@expo/ui` spike (BottomSheet/Switch/Picker) | Typecheck, lint, tests, token parity, a11y role tests, iOS + Android spike screenshots RTL/LTR, light/dark, 200% |
| 1. `feature/appearance` | Theme/font/language/Rial controls using final primitives + lock-ready provider; live direction boundary | Per spec 02 + 200% matrix |
| 2. `feature/finance-core` | Accounts + Categories screens using blueprints | Per spec 03 |
| 3. `feature/onboarding` | 2-screen flow per amended spec 01, live direction handling | Per updated spec 01 |
| 4. `feature/transactions` | Amount-first form sheet, date picker, transaction rows, lists, filters, delete alert | Per spec 04 + Maestro add-expense |
| 5. `feature/jobs` | Jobs list/detail/forms, salary hint, hours preview | Per spec 05 |
| 6. `feature/recurring` | Rule screens, Mark-paid sheet, due rows | Per spec 06 |
| 7. `feature/budgets` | Budget rows/form/status | Per spec 07 |
| 8. `feature/dashboard` | Home blueprint, platform quick-add, empty first-run card | Per spec 08 + Maestro add-expense E2E |
| 9. `feature/analysis` | Chart wrapper styling, charts, textual alternatives | Per spec 09 |
| 10. `feature/settings-export` | Settings groups, lock screen, export sheet | Per specs 10–11 |
| 11. `feature/e2e` | Maestro flows, device matrix, screen-reader passes, polish | Spec 12 + usability test |

Doc updates needed at foundation start:

- Add `docs/DESIGN_SYSTEM.md` (tokens, typography, components, motion, copy
  voice).
- Amend: `specs/00` (native headers; icon strategy), `specs/01` (2-screen
  onboarding), `specs/02` (token source), `specs/08` (platform triggers; compact
  visual bands; same section order), `LOCALIZATION.md` (chart RTL order).
- Add decision entries: visual direction, onboarding compression, quick-add
  placement, token governance, `@expo/ui` usage, native header/nav policy.

Out of scope: no new features; auth screens stay unmounted and unstyled; no
custom onboarding carousel; no extra chart types; no cloud/sync.

---

## 8. Verification

**Automated**

- Token parity CSS ↔ TS; contrast ratios for all text/surface pairs.
- Component tests: roles/labels/states, loading/empty/error branches, 200%-safe
  layout not asserted via styles.
- Existing Jest/Maestro gates unchanged; ACs updated where specs amended.

**Manual device matrix per feature**

iOS + Android; 320-pt width; 200% OS + app `large`; RTL/LTR; light/dark; Reduce
Motion; screen reader traversal; keyboard-open form check; long Persian strings;
large Rial-sized amounts; negative balances; light-mode and dark-mode screenshots
in PR.

**Usability test plan (6 users, 45 min, moderated)**

| Task | Success criterion |
| --- | --- |
| T1 Fresh start | Reaches Home ≤ 60 s; understands local-only privacy; no help |
| T2 Record + edit + delete expense | Amount focused; done ≤ 30 s; correct default account/today; specific delete alert |
| T3 Mark due bill paid | ≤ 3 taps from Home due row; fixed account + date clear; balance/budget update; no success dialog |
| T4 Review money | Correct budget status, largest category, 6-period trend; Week/Month toggle works without chart-only reliance |
| T5 Personalize | Language switch + live direction mirroring understood; Rial helper clarifies display-only; lock returns from background; export found |

Pass bar: ≥ 80% task success, zero critical errors, SEQ ≥ 5.5/7; any Persian
glyph/digit/RTL mirroring defect = blocker.

**Screen definition of done:** hierarchy obvious first; spacing groups related
items; all four states; RTL/LTR; light/dark; 200% scale; AA contrast; 44/48
targets; no hardcoded hex; loading never clips; primary action reachable with
keyboard open; screen-reader pass recorded.

---

## 9. Open risks

1. **`@expo/ui` universal compatibility:** BottomSheet/Switch/Picker inside RTL
   + RTL keyboard + 200% + RN content needs a spike; fallback ready.
2. **Android native tab icons:** `drawable` prop vs template PNG sets; spike
   before deleting assets.
3. **RTL in Expo Go Android:** host chrome cannot mirror because Expo Go's
   manifest lacks `android:supportsRtl`. App screens, headers and tabs mirror
   live via explicit locale-driven direction (D53); no `expo-updates` dependency
   is needed.
4. **`react-native-chart-kit` RTL/styling limits:** wrapper owns colours/labels/
   reversal; textual alternative always present.

---

## Sources

- Apple HIG: [Accounts](https://developer.apple.com/design/human-interface-guidelines/managing-accounts),
  [Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding),
  [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars),
  [Data entry](https://developer.apple.com/design/human-interface-guidelines/entering-data),
  [Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets),
  [Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback),
  [Loading](https://developer.apple.com/design/human-interface-guidelines/loading),
  [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility),
  [Color](https://developer.apple.com/design/human-interface-guidelines/color),
  [RTL](https://developer.apple.com/design/human-interface-guidelines/right-to-left),
  [Motion](https://developer.apple.com/design/human-interface-guidelines/motion),
  [Haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics)
- Material 3: [Expressive](https://design.google/library/expressive-material-design-google-research),
  [Navigation bar](https://m3.material.io/components/navigation-bar/guidelines),
  [Bottom sheets](https://m3.material.io/components/bottom-sheets),
  [Structure](https://m3.material.io/foundations/designing/structure),
  [Android haptics](https://developer.android.com/develop/ui/views/haptics/haptics-principles)
- [Apple iOS 26 / Liquid Glass](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/)
- [Linear design refresh 2026](https://linear.app/now/behind-the-latest-design-refresh)
- [Copilot Money review](https://9to5mac.com/2025/06/26/copilot-money-is-the-budgeting-app-youve-been-looking-for/)
- [Monzo trust design](https://monzo.com/blog/more-than-money-back-reimagining-payment-disputes-at-monzo)
- [Nubank tabs](https://building.nubank.com/how-we-created-tabs)
- NN/g: [Dark mode](https://www.nngroup.com/articles/dark-mode/),
  [Confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/)
- [Vazirmatn FAQ](https://rastikerdar.github.io/vazirmatn/fa/docs/HELP-fa)
- WCAG 2.2: [Contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html),
  [Non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html),
  [Target size minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html),
  [Target size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)
- ONS: [Axes and gridlines](https://service-manual.ons.gov.uk/data-visualisation/guidance/axes-and-gridlines)
