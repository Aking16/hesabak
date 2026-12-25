# Hesabak UI/UX Design Plan — "Calm ledger"

Approved visual direction and UX plan for the Hesabak Expo/React Native app,
updated for the implemented four-tab local-first structure on
`feature/transactions-foundation`.

**Approved product decisions**

- Visual direction: calm, tactile, local-first personal ledger inspired by
  Cashew, Actual Budget, and minimalist paper notebooks.
- Warm paper light theme (default) and charcoal dark theme, with semantic
  finance accents.
- Local-first on-device data with a subtle **On-Device Only** shield pill.
- Bilingual English (LTR) and Persian فارسی (RTL), switched live.
- Four bottom tabs — **Overview, Activity, Budgets, Accounts** — plus a
  prominent centered `+` FAB that opens an in-sheet keypad **Quick Log**.
- Real local budget CRUD; single stored currency with a Toman/Rial display
  toggle.

**Stack verified in the repo:** Expo SDK 58 (`expo ~58.1.4`), Expo Router 58
(including `expo-router/ui`), React Native 0.88.2, React 19.3, NativeWind 5 rc,
`@expo/ui` 58.2.0, `expo-symbols`, Reanimated 4.7, TypeScript 6.

---

## 1. Research basis → product rules

Benchmarks: Cashew, Actual Budget, minimalist paper notebooks, Apple HIG,
Material 3, Linear, WCAG 2.2, and Vazirmatn.

| #   | Rule                             | Hesabak application                                                                                   |
| --- | -------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | Value before setup               | Two-screen onboarding; privacy line instead of an account wall                                        |
| 2   | One primary action per screen    | Overview = quick log; budgets = add/edit budget; activity = find/record                               |
| 3   | Tabs navigate; actions separate  | Four mirrored tabs + centered quick-add FAB; no settings tab                                          |
| 4   | Amount-first entry               | Quick Log opens on the in-sheet keypad with a large amount display                                    |
| 5   | Progressive disclosure           | Quick capture in the sheet; longer edits on pushed screens or dedicated sheets                        |
| 6   | Surface obligations & progress   | Budget pace, safe-to-spend-today, and top categories are visible on Overview                          |
| 7   | Confirm only irreversible loss   | Native alert only for destructive actions; routine save = toast + dismiss                             |
| 8   | Design every state               | Loading, empty, error, and content states; never show empty while ledger resolves                     |
| 9   | Accessibility is a merge gate    | 44×44 pt targets (48 dp Android), WCAG AA contrast in both themes, labels/roles/state                 |
| 10  | RTL/Persian is first-class       | Logical layout, mirrored navigation and chevrons, Vazirmatn, Persian digits, Jalali calendar          |

**Banned anti-patterns:** bank-aggregator clutter; scores, tickers, promos, or
sync errors; everything-is-a-card grids; purple-gradient heroes; emoji icons;
colour-only status; mixed digit systems in one value; inaccessible touch
targets; layout that only works in LTR.

---

## 2. Design system

### 2.1 Direction

- **Light — "Warm Paper" (default):** quiet stone canvas, white surfaces,
  hairline borders, deep ink, firouzeh-teal primary.
- **Dark — "Charcoal Ledger":** deep charcoal canvas, stepped surface, soft
  borders, bright ink, mint-teal primary.
- Colour is reserved for money meaning and state. Structure comes from the
  type ramp, spacing, grouping, and hairlines.
- The web build resolves light/dark/system via `data-theme`; native uses the
  OS colour scheme unless the saved appearance forces light or dark.

### 2.2 Tokens

| Token            | Light     | Dark      |
| ---------------- | --------- | --------- |
| canvas           | `#F7F7F5` | `#0F1216` |
| surface          | `#FFFFFF` | `#171B21` |
| border           | `#E7E5E0` | `#262C36` |
| border-strong    | `#857E73` | `#8B95A3` |
| ink / text       | `#111827` | `#F3F4F6` |
| muted text       | `#6B7280` | `#9CA3AF` |
| primary          | `#0F766E` | `#2DD4BF` |

Semantic finance tokens:

| Meaning          | Accent light | Accent dark | Readable text light | Readable text dark |
| ---------------- | ------------ | ----------- | ------------------- | ------------------ |
| income           | `#10B981`    | `#34D399`   | `#047857`           | `#34D399`          |
| expense          | `#E11D48`    | `#FB7185`   | `#BE123C`           | `#FB7185`          |
| transfer         | —            | —           | `#1D4ED8`           | `#60A5FA`          |
| warning/at-limit | `#D97706`    | `#FBBF24`   | `#B45309`           | `#FBBF24`          |
| over-budget      | —            | —           | `#DC2626`           | `#F87171`          |

Token sources:

- `src/global.css` — canonical CSS variables, theme overrides, and font tokens.
- `src/theme/native-colors.ts` — TypeScript mirror for native APIs that need
  hex values (navigation theme, status bar, SymbolView tint, charts).
- `src/constants/theme.ts` — non-colour constants (`Spacing`, `MaxContentWidth`,
  font names, locale font family).
- No hex literals in `src/features/**` or `src/components/ui/**`; parity and
  contrast tests guard the token sets.

### 2.3 Typography

- **Vazirmatn** for Persian, **Inter** for English (loaded in the root layout);
  only regular/medium/semibold/bold weights.
- Persian headings use Vazirmatn; no letter-spacing or italics on Persian.
- Money values use `tabular-nums` and bound locale formatters.
- Never truncate money (`numberOfLines={1}` is not used on amounts).

| Role       | Size / line-height           | Weight          | Use                                   |
| ---------- | ---------------------------- | --------------- | ------------------------------------- |
| display    | 34 / 44                      | 700             | Hero net balance, detail balance      |
| title      | 24 / 34                      | 700             | Empty-state / sheet heroes            |
| heading    | 18 / 28                      | 600             | Section headings, sheet titles        |
| body       | 16 / 24                      | 400             | Default text, inputs                  |
| label      | 14 / 22                      | 500–600         | Row titles, buttons, meta-emphasis    |
| caption    | 12 / 18                      | 400–500         | Dates, helper text, badges            |
| money-row  | 16 / 24                      | 600, tabular    | Trailing amounts                      |

App font-size multiplier: 0.9 / 1.0 / 1.15 × OS `fontScale`.

Display preferences are independent and live-updated:

- **Digits:** Latin `123` or Persian `۱۲۳`; applied everywhere via bound
  `formatNumber` / `formatCurrency` / `formatDate`.
- **Calendar:** Gregorian or Solar Hijri (Jalali); drives labels, pickers, and
  date grouping.
- **Currency display:** Toman or Rial; display-only conversion keeps unit
  isolated from amounts so bidi text never scrambles values.

### 2.4 Space, radius, elevation

- Spacing on a 4-pt grid: 4, 8, 12, 16, 20, 24, 32. Screen gutter 16; card
  padding 16–20; section gap 24–32; row min-height 56.
- Radii 12–16 for controls and rows; cards use soft rounded surfaces; pills for
  chips/account shortcuts. Avoid heavy shadows — hierarchy relies on borders,
  surfaces, and spacing.
- Touch targets minimum 44×44 pt (48×48 dp Android) and spaced ≥ 8 pt.

### 2.5 Icons & imagery

- Single `AppIcon` wrapper: SF Symbols on iOS, Material Symbols on Android/web.
- Directional icons mirror in RTL via `mirrorInRtl`; logos, clocks, numbers,
  and chart order never mirror.
- Category presets use the shared icon map and palette tokens.
- No illustration set or emoji icons. Empty states use a soft tinted icon tile,
  one sentence, and one action.

### 2.6 Motion & haptics

- Durations 120/200/280/380 ms; use spring/entrance motion sparingly for the
  quick-log sheet, pressed feedback, and bar transitions.
- Do not animate list scroll entrances, repeated tab switches, or count-up
  numbers.
- Reduce Motion turns transforms into ≤ 100 ms opacity or no motion.
- Haptics are optional enhancement; state is always conveyed by text, icon, and
  colour together.

---

## 3. Navigation & component strategy

### 3.1 Navigation

- Root Stack contains the tab shell plus detail/settings/form routes.
- Four bottom tabs, in logical order:
  1. **Overview** (`/home`)
  2. **Activity** (`/activity`)
  3. **Budgets** (`/budgets`)
  4. **Accounts** (`/accounts`)
- The tab bar is a custom headless `expo-router/ui` shell (`AppTabs`) rather
  than `NativeTabs`: this gives deterministic RTL mirroring, a centered FAB, and
  consistent web/native behaviour.
- The centered `+` quick-add FAB sits between tab 2 and tab 3; because the bar is
  rendered in logical order, RTL mirrors the whole row without reordering tabs.
- Settings is a root Stack screen at `/settings`, opened from the Overview gear.
- Legacy `/expenses`, `/incomes`, and `/analysis` routes redirect to
  `/activity`; old five-tab routes and top-level `budgets`/`accounts/index`
  routes are removed.
- Detail routes such as `/transactions/[id]`, `/accounts/[id]`,
  `/transactions/new`, `/categories`, and `/settings` retain native Stack
  presentation with translated titles and back navigation.

### 3.2 Quick Log model

- Tapping `+` on any tab opens the **in-sheet quick-log keypad** bottom sheet
  (`QuickAddSheet`), not a chooser.
- The sheet body mounts only while visible, so reopening starts clean.
- Structure:
  - `Expense | Income | Transfer` segmented control.
  - Large formatted amount display with currency unit, plus a Clear action.
  - In-sheet 3-column keypad: `1–9`, `00`, `0`, backspace (RTL-mirrored when
    needed).
  - Scrollable account chips (active accounts only); transfer mode shows both
    **From** and **To** chip rows.
  - Category icon grid filtered to active categories of the matching kind;
    hidden for transfers.
  - Optional one-line note and Save button.
- Local prechecks cover amount, account, destination account, and category;
  repository/schema errors appear inline (live region). Success shows a toast
  keyed by type and dismisses the sheet. Failure keeps the sheet open with
  input preserved.

### 3.3 Component inventory

`AppText`, `AmountText`, `Button`, `IconButton`, `TextField`, `Card`,
`SegmentedControl`, `Chip`, `AppIcon`, `IconTile`, `ProgressBar`, `Sparkline`,
`AppBottomSheet` (wraps `@expo/ui` `BottomSheet` + `RNHostView`),
`DatePickerSheet`, `EmptyState`, `ErrorState`, `Skeleton`, `Toast`, `ScreenHeader`,
`QuickAddSheet`, `BudgetCard`, `BudgetForm`, `TransactionRow`, `AccountRow`.

Stack rules:

- Keep **NativeWind + gluestack-ui** styling base and the token contract.
- Use **`@expo/ui`** where native behaviour matters: BottomSheet, pickers,
  switches.
- Every `@expo/ui` tree is hosted appropriately (`RNHostView` for RN content).
- Dates use the shared calendar-aware `DatePickerSheet` with year/month/day
  pickers, Today, and future-day blocking.
- Charts/sparklines use zero baseline, minimal gridlines, muted labels, and
  token colours; textual alternatives remain available.

---

## 4. Screen blueprints

### 4.1 Onboarding

Two screens, ≤ 60 s:

1. **Preferences:** privacy line, language choice (فارسی / English), calendar
   default from language, live sample date, and currency confirmation (“Toman —
   Rial display available later in Settings”).
2. **First account:** optional display name, account name, type segmented
   (Cash / Bank / Card), opening balance amount input, and primary “Start using
   Hesabak”.

- Progress “1 of 2”; back preserves the draft; direction mirrors live.
- Completion opens Overview with a dismissible first-run prompt to record the
  first expense; no fake transactions.

### 4.2 Overview (home tab)

Top-to-bottom:

1. **Header:** greeting/title, subtle **On-Device Only** shield pill, and
   controls for theme, language, calendar, and settings (gear).
2. **Hero net-balance card:** total balance in tabular display type with an eye
   button to hide/show the balance for privacy.
3. **Accounts strip:** horizontally scrollable active-account pills with
   balances; archived accounts excluded.
4. **Income / Expense pair:** side-by-side compact cards with totals and
   sparklines; income/expense accents carry readable text companions.
5. **Budget pace card:** spent vs limit bar, remaining amount, days left,
   safe-to-spend-today, and top-three category mini-bars. Links to Budgets.
6. **Recent activity:** recent transactions grouped by day with a day header,
   category icon, title/note, account badge, and trailing tabular signed
   amount. Opens transaction detail or full Activity.

States: loading skeleton mirroring the bands; empty totals with first-expense
guidance; error with translated message and Retry; content refresh preserves
existing data.

### 4.3 Activity (tab)

- Screen header, search/filter entry, and grouped transaction list by day with
  sticky/day headers and daily totals.
- Rows show category icon tile, title, account/note, and signed tabular amount;
  tapping opens transaction detail.
- Supports active filters (type/account/category/date/query) with removable
  chips and clear empty/error/loading states.
- Replaces the legacy Expenses, Incomes, and Analysis tabs; legacy routes
  redirect here.
- Add/edit remains available through Quick Log and transaction detail; forms
  use the amount-first flow, account picker, category picker, date picker,
  optional note, and transfer From/To validation.

### 4.4 Budgets (tab)

- List of active budgets plus an archived section.
- Each `BudgetCard` shows scope/category or overall, period, `spent / limit`,
  progress bar, status text + icon (ok, at-limit, over-budget), and remaining
  or overspent amount. Status is never colour-only.
- **Add/edit budget** form: scope segmented (overall/category), category picker
  (active expense categories only), period, amount input, validation, and
  translated errors.
- Real CRUD: save, update, archive/unarchive, delete wired through repository,
  ledger context, mock repository, and error keys.
- Overview budget pace reads the same selectors.

### 4.5 Accounts (tab) & account detail

- Accounts tab: active accounts with type icon, name, and balance (negative
  distinct), archived section, and add-account entry.
- Detail screen: hero balance, info rows (opening balance with locked hint
  once transactions exist), actions (Adjustments, Edit, Archive/Unarchive,
  Delete when eligible), and grouped history using shared transaction rows.
- Archive warning lists paused recurring rules/jobs where applicable.

### 4.6 Categories

- Expense/Income segmented list of icon + colour + name rows (seeded categories
  translated, custom names literal) with archived markers.
- Add/edit form with icon preset grid and colour-preset grid.

### 4.7 Settings (`/settings`)

Grouped native-style list (opened from Overview gear):

- **Profile:** avatar/name row → edit sheet.
- **Appearance:** theme (System/Light/Dark), font size (Small/Medium/Large)
  with live sample, language, digits (Latin/Persian), calendar
  (Gregorian/Jalali), and currency display (Toman/Rial) with helper that Rial
  is display-only.
- **Security:** app lock switch with explanation; unavailable hardware stays
  off with a translated note.
- **Data:** Accounts, Categories, Budgets, Recurring rules, Export backup.
- **About:** app name/version and local-only privacy statement.

Language switches carry default digit/calendar choices to the new language when
the user has not explicitly overridden them; explicit overrides survive
language switches.

### 4.8 Quick Log sheet

Detailed in §3.2. Validation messages map to `quickLog.*` keys before submit;
repository errors map through the shared finance error keys. RTL and LTR use
logical layout, mirrored backspace only when directionally needed, and the
selected digit preference for keypad labels and amount display.

### 4.9 Four-state contract (all data screens)

- **Loading:** skeleton matching layout for first load; never show empty first.
- **Empty:** glyph + one sentence + one next action.
- **Error:** translated message + Retry; preserve existing content on refresh
  failure.
- **Content + refresh:** pull-to-refresh; stale content stays until new data
  resolves.

---

## 5. Persian / RTL requirements

- Logical utilities only (`ms/me/ps/pe/start/end/text-start`); never physical
  left/right margins.
- Mirror directional icons only (back, chevrons, swap, backspace/delete when
  directional). Never mirror logos, clocks, media controls, numbers, or chart
  numeric order.
- Persian digits via `Intl` for display when selected; parse Persian,
  Arabic-Indic, and Latin digits on input; never mix digit systems inside one
  value.
- Vazirmatn for Persian; no letter-spacing or uppercase; preserve ZWNJ and
  Persian ی/ک.
- Jalali labels/months/weekdays when the Jalali calendar is selected; week
  starts Saturday.
- Direction mirrors live from locale: root layout sets direction from locale;
  `AppText` sets writing direction and start/end alignment; native preference is
  persisted for host chrome on next start; no restart prompt; web applies `dir`
  immediately.
- Full contract and manual checklist: [`RTL.md`](./RTL.md).

---

## 6. Accessibility gates

- Every control: role, translated label when icon-only, state (`selected`,
  `disabled`, `busy`, `checked`); icon buttons labelled; rows grouped with
  full-value labels.
- Touch targets ≥ 44×44 pt / 48×48 dp, spaced ≥ 8 pt.
- Contrast: text ≥ 4.5:1, large text ≥ 3:1, UI borders/icons ≥ 3:1 in light and
  dark (token tests enforce).
- Meaning never colour-only: sign + arrow + label for money; status text + icon
  for budgets and archived state; check icon for selection.
- Text scales to OS 200% × app large without clipping; verify 320-pt width and
  long Persian strings.
- Forms: visible labels, errors attached to fields and announced via live
  region.
- Charts/sparklines: accessible summary + textual alternative.
- Reduce Motion honoured; no essential information conveyed only by motion.

---

## 7. Implementation status & phases

The approved refactor is implemented on `feature/transactions-foundation`:

- **Foundation:** tokens/themes, Inter + Vazirmatn loading, semantic finance
  tokens, native colour mirror, typography roles, shared primitives.
- **Appearance & i18n:** live theme (light/dark/system, web `data-theme`),
  language (en/fa with RTL mirroring), digits, calendar, and currency display;
  bound formatters and smart language defaults.
- **Transactions:** transaction display, activity selectors, activity screen,
  grouped recent activity, keypad Quick Log sheet, transaction form updates.
- **Budgets:** selectors, validation, repository/context/mock CRUD, budget
  form/card/screen.
- **Overview:** new dashboard with balance privacy, account pills, sparklines,
  budget pace, and recent activity.
- **Navigation:** four-tab headless shell with centered FAB, flat tab routes,
  root Stack detail/settings screens, legacy redirects.

### Verification

**Automated (current branch):**

- `npx jest --runInBand`: 53 suites / 593 tests passing.
- `npx tsc --noEmit`: passing.
- `npx expo lint`: passing.
- `npx expo export --platform web`: passing.
- Token parity/contrast, schema, repository, selector, screen, and shell tests
  updated for the new appearance fields and navigation.

**Web visual QA completed (headless Chrome, 430×900 mobile viewport):**

- Overview (light EN, dark FA RTL): header controls, On-Device pill, hero
  balance, account balance pills, income/expense sparklines, budget pace,
  singular/plural day counts, transfer-only days without a bogus `0` total.
- Quick Log sheet: light EN and dark FA RTL, in-sheet keypad, whole-unit
  Toman/Rial amounts, account/category selection, save + toast placement
  above the tab bar, sheet reopen resets to `0`.
- Budgets screen and add-budget sheet in dark mode; duplicate-budget
  validation error stays in-sheet.
- Activity screen: search/filter controls, period switcher, Spent/Received
  summary, day groups with singular counts.
- Live language (EN ↔ FA with direction mirroring and smart digit/calendar
  defaults) and theme toggles from Overview without reload.
- No browser console errors or React warnings.

**Manual visual verification (still required before release):**

- iOS and Android native rendering (light/dark, system theme transitions).
- Persian RTL across pushed detail screens, account detail, categories, and
  Settings appearance controls (no clipped text at 320-pt and 200% scaling).
- Keyboard-open Quick Log note input and native bottom-sheet behavior.
- Empty/loading/error states, Activity filters, and budget edit/archive/delete
  actions on device.
- Screen-reader traversal and Reduce Motion passes.

### Follow-up phases

- Visual QA fixes from the manual matrix above.
- Complete jobs/recurring/export flows within the existing screen patterns.
- E2E/device passes and screen-reader traversal per feature.

---

## 8. Verification matrix (release gate)

**Automated**

- Token parity CSS ↔ TS; contrast ratios for all text/surface pairs.
- Component tests: roles/labels/states, loading/empty/error branches, RTL and
  digit preferences, repository failure paths.
- Existing Jest gates updated for the four-tab shell and appearance fields.

**Manual device matrix per feature**

iOS + Android + web; 320-pt width; 200% OS + app large; RTL/LTR; light/dark;
Reduce Motion; screen-reader traversal; keyboard-open form check; long Persian
strings; large Rial-sized amounts; negative balances; light/dark screenshots.

**Screen definition of done:** hierarchy obvious first; spacing groups related
items; all four states; RTL/LTR; light/dark; 200% scale; AA contrast; 44/48
targets; no hardcoded hex; loading never clips; primary action reachable with
keyboard open; screen-reader pass recorded.

---

## 9. Open risks

1. **`@expo/ui` BottomSheet + RNHostView** with keyboard, RTL, 200% scaling,
   dark mode, and screen readers still needs the manual visual pass.
2. **RTL in Expo Go Android:** host chrome cannot mirror because Expo Go's
   manifest lacks `android:supportsRtl`; app screens, headers, and tabs mirror
   live via locale-driven direction. No `expo-updates` dependency required.
3. **Web theme parity:** verify `data-theme` overrides track native colour
   mirror for every token as the palette evolves.
4. **Chart/sparkline RTL:** keep numeric order unreversed while mirroring
   layout; retain textual alternatives.

---

## Sources

- Apple HIG: [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars),
  [Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets),
  [Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback),
  [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility),
  [Color](https://developer.apple.com/design/human-interface-guidelines/color),
  [RTL](https://developer.apple.com/design/human-interface-guidelines/right-to-left)
- Material 3: [Navigation bar](https://m3.material.io/components/navigation-bar/guidelines),
  [Bottom sheets](https://m3.material.io/components/bottom-sheets)
- Cashew and Actual Budget — local-first budgeting references
- [Linear design refresh](https://linear.app/now/behind-the-latest-design-refresh)
- NN/g: [Dark mode](https://www.nngroup.com/articles/dark-mode/),
  [Confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/)
- [Vazirmatn](https://rastikerdar.github.io/vazirmatn/fa/docs/HELP-fa)
- WCAG 2.2: [Contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html),
  [Non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html),
  [Target size minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
