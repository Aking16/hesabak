# Spec 09 — Analysis (Charts)

Charts screen using **`react-native-chart-kit@7`**. Branch:
`feature/analysis` (step 9). Depends on transactions, budgets, and chart
prerequisites (skill + package — see `ROADMAP.md`).

---

## Scope

### In scope

- **Chart library:** `react-native-chart-kit` v7 (import modern API from
  `react-native-chart-kit/v2`), MIT, pure `react-native-svg`, no Skia/native
  module, Expo Go kept working. Only this library; no pie/donut/heatmap charts.
- **Skill:** `npx skills add chart-kit/react-native-chart-kit` installed
  project-local and committed (D28).
- **Screen layout** (Analysis tab):
  1. Header + period granularity toggle: **Month / Week** (default Month) for
     the trend.
  2. **6-period income vs expense trend:** the 6 most recent canonical periods
     ending with the current one (current period included). Two series: income
     and expense from `periodTotals`. Rendering: grouped bars or two line series
     using the library's `BarChart` / `LineChart` with two series; colors from
     semantic theme (income/expense tokens), values formatted with locale
     formatter.
  3. **Category breakdown (expense) for the current period:** breakdown for the
     **current period matching the chosen granularity** (Month → this month;
     Week → this week) in the canonical calendar, plus an "Uncategorized"
     bucket for null categories and payable debt interest attributed to its
     category. Sorted spent descending; all categories with spent > 0 shown
     (scrollable if long).
  4. Summary line(s): income, expense, net for that period.
- All numbers respect **Toman/Rial display toggle** (Rial ×10) and **locale
  digits**; labels translated; dates/months labeled in the ledger's canonical
  calendar (`formatMonthLabel`/week label helpers).
- **Compact axis formatting:** values compacted with locale-aware formatter
  (e.g. `۱۲.۵ هـ` / `12.5k`) to fit small widths and 200% font scale.
- **Empty state:** when there are no transactions in the compared periods,
  show a friendly translated message instead of empty axes; when category
  breakdown is empty, show "No expenses in this period".
- **Web / unsupported:** keep building; static fallback (textual summary/list)
  when charts cannot render (web untested — D39j).
- Accessibility: each chart exposes an `accessibilityLabel` summary (totals,
  period range) with a textual alternative list below/next to it so data is
  never chart-only.
- Reduced motion: chart selection animations off/static (no auto animation);
  no gesture zoom required.

### Out of scope

- `react-native-livechart`, Skia, `victory-native`, `gifted-charts`, ECharts.
- Pie, donut, heatmap, radar, candlestick, real-time charts.
- Charts on the dashboard (spec 08 explicitly numbers + budget bars).
- Exporting chart images/PDF.
- Custom date range picker for analysis, comparisons between arbitrary ranges,
  forecasting, budget-vs-actual lines beyond the category bars.
- Interactive tooltips beyond what the library provides by default; any
  required custom tooltip is a stretch goal, not an AC.

---

## User stories

- As a user, I want to see whether my income or my spending has been trending
  up over the last six months.
- As a user, I want to see which categories consume most of my spending this
  month.
- As a Persian user, I want month labels in Jalali and Persian digits, in Rial
  or Toman per my display setting.
- As a VoiceOver/TalkBack user, I want the chart's meaning available as text.

---

## Data touched

Pure series builders in `src/lib/finance/selectors/analysis-series.ts`
(unit-tested, no UI):

```ts
type TrendPoint = { periodKey: DateString; label: string; income: number; expense: number };
buildTrendSeries(data, granularity: 'week' | 'month', today, count = 6): TrendPoint[]

type CategorySpend = { categoryId: string | null; labelKey?: string; label?: string; spent: number };
buildCategoryBreakdown(data, granularity: 'week' | 'month', today): CategorySpend[]
```

- Labels are produced by formatters using `ledger.calendar` + settings locale
  (month name/year for Jalali or Gregorian; week range label for weeks).
- Values passed to chart components are plain integers; formatting functions
  (`formatYLabel`, `formatXLabel`, tooltip format) close over locale, currency
  display, and compact formatter.
- No writes, no repository mutations.

---

## Rules

- Chart-kit eslint/type usage: import types from `react-native-chart-kit/v2`;
  never `any`; chart props typed via the package's exported types.
- All chart components are wrapped in one `analysis` chart wrapper that applies
  theme colors, width from `useWindowDimensions` minus padding, height fixed
  relative to font scale (larger at 200%), `accessibilityLabel`, and `testID`
  only for tests of wrapper (not for querying content in user tests).
- Data series use zero baseline (`yDomain` includes 0) so small values are not
  exaggerated.
- Zero/negative: income and expense are never negative; zero totals show zero
  bars.
- Number formatting uses shared formatters; don't let the library apply default
  `$` or Latin-only labels.
- 200% font scale: avoid clipped axis labels — reduce y tick count via
  `yTickCount`, compact labels, and allow horizontal scroll/hide labels if
  space is insufficient; manual device check required.
- Performance: datasets are 6 points + category count (typically < 30), no
  memoisation required under React Compiler unless identity matters.
- Loading/error/empty states through the same hook pattern as other screens.

---

## Screens / components

- `/analysis` route → `AnalysisScreen`:
  - summary header
  - granularity toggle (Week/Month)
  - `TrendChart` (wrapped chart-kit chart; bar or grouped line — implementation
    picks the one that renders cleanest in both themes and RTL)
  - `CategoryBreakdown` (wrapped chart-kit horizontal BarChart) + textual
    category list with amounts and percentages
  - textual summary list serving as accessible alternative
- Chart wrapper handles web fallback by rendering the textual list only.

---

## Acceptance criteria

- **AC-1** *(unit)* — `buildTrendSeries` returns exactly 6 points ending with
  the current canonical period, in ascending order, with income/expense values
  matching `periodTotals`, for both weeks and months, in both Jalali and
  Gregorian calendars (including month/year boundary crossings).
- **AC-2** *(unit)* — `buildCategoryBreakdown` sums expense transactions and
  payable debt interest in the current period, groups by category with an
  uncategorized bucket for null, sorts descending, and excludes transfers,
  adjustments, income, receivable interest, and debt principal.
- **AC-3** *(component)* — Analysis screen renders both charts with locale
  formatted labels and compact axis values; enabling Rial multiplies displayed
  values ×10 without changing data; toggling Week/Month rebuilds both charts.
- **AC-4** *(component)* — Empty states render translated messages instead of
  blank charts when no data exists for the periods; a loading and error state
  exist for the screen.
- **AC-5** *(unit/component)* — Chart components receive an
  `accessibilityLabel` summary and a textual alternatives list is rendered;
  numbers follow locale digits.
- **AC-6** *(unit)* — Series/data builders never produce `any` and chart
  wrappers import only from `react-native-chart-kit/v2`; chart-kit is present in
  Jest `transformIgnorePatterns` and tests do not assert SVG internals (they
  assert data props / wrapper output).
- **AC-7** *(manual)* — On iOS and Android dev build: both charts render in
  light/dark, LTR/RTL, 200% font scale, 320 pt width without clipped axis labels
  or overlapping text; scrolling works with long category lists; web build
  compiles and shows the textual fallback.
- **AC-8** *(manual/security)* — The chart skill is committed project-local;
  `pnpm audit --prod` clean (chart-kit + `paths-js`); no remote code, no CDN
  assets.

---

## Mock fields consumed

No new persisted fields. Selectors return: `periodKey`, `label`, `income`,
`expense`; `categoryId`, `labelKey`/`label`, `spent`. Fixtures: six months of
mixed data with transfer/adjustment/debt noise (to prove exclusion), empty
ledger, single-category, many categories (long list), Persian long category
names, Rial-sized numbers, week granularity across a Jalali week boundary.

---

## Edge cases

- Zero income and zero expense in all 6 periods → empty state.
- Current period midway (partial week/month) — included as-is; label marks
  current.
- Category archived after transactions — breakdown still shows category name
  with archived marker/label from stored nameKey/name (historical data keeps
  category).
- Payable debt interest with null category → Uncategorized; with category →
  that category.
- Rial display ×10 can produce very large axis values → compact formatting.
- Week granularity across year boundary (Jalali 1404→1405 and Gregorian
  2026→2027).
- Long labels at 200% font scale: truncate with accessible full label.
- Locale switch fa↔en while on screen: series rebuild with new labels and
  digits; numbers unchanged.
- Chart width changes on rotation (orientation locked portrait in app.json but
  window may change on tablets/web).

---

## Security notes

- Chart library is client-side only; no data leaves the device. Supply chain
  reviewed per `security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md` (D28: chart-kit
  7.0.4, MIT, transitive `paths-js@0.4.11`; no native module; no remote
  scripts). No logging of financial data.

## Test mapping

- series builders + formatting: AC-1, AC-2 (unit).
- component tests with chart-kit mocked/jest-expo handling: AC-3, AC-4, AC-5,
  AC-6.
- manual device matrix: AC-7, AC-8.

---

## Tasks

- [ ] Install and commit chart-kit skill (project-local).
- [ ] Install `react-native-chart-kit@7`; update Jest transform allowlist.
- [ ] `analysis-series` selectors + label formatters + tests (units first).
- [ ] Chart wrapper components + screen `/analysis` + routes.
- [ ] Textual accessible summary + empty/loading/error states + web fallback.
- [ ] Translation keys; fixtures; manual device pass; update `TESTING.md`
      notes if needed.

## References

- [`DECISIONS.md`](../DECISIONS.md) (D28, D29, D39j), [`DATA_MODEL.md`](../DATA_MODEL.md),
  [`ROADMAP.md`](../ROADMAP.md) prerequisites, chart docs:
  `https://chartkit.io/docs/react-native/charts/bar` and `.../line`,
  `specs/08-DASHBOARD.md`, `specs/07-BUDGETS.md`.
