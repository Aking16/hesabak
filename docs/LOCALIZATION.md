# Localization: Language, Calendar, Currency, Digits, RTL

Rules for every user-facing string, number, date, and direction in the app. Read
together with [`specs/02-APPEARANCE.md`](./specs/02-APPEARANCE.md) and
[`DECISIONS.md`](./DECISIONS.md) (D10, D11, D23).

---

## Languages

- Two locales: `fa` (Persian, RTL) and `en` (English, LTR).
- Source of truth: `src/lib/i18n/types.ts` derives `TranslationKey` from
  `en.ts`; `fa.ts` is typed `Dictionary` so a missing or extra key fails
  typecheck.
- Components never contain user-facing literals. Dynamic values are passed as
  `t('key', { name })` parameters.
- Device detection (`detectLocale`) maps device language `fa` → `fa`, otherwise
  `en`. Onboarding lets the user change it before completing; the choice is
  stored in the ledger's settings.

### Key namespaces

Existing: `common.*`, `tabs.*`, `auth.*`, `home.*`.

Add per feature (examples, exact names finalized when the feature is coded):

| Namespace | Owner |
| --- | --- |
| `onboarding.*` | onboarding |
| `settings.*`, `appearance.*` | settings / appearance |
| `accounts.*`, `categories.*` | finance core |
| `tx.*` (form, types, actions, errors) | transactions |
| `jobs.*`, `hours.*` | jobs |
| `recurring.*`, `debts.*` | recurring |
| `budgets.*` | budgets |
| `dashboard.*` | dashboard |
| `analysis.*` | analysis |
| `export.*` | export |
| `categories.expense.*`, `categories.income.*` | seeded category names |

`tabs.explore` is removed together with the explore route.

---

## Canonical calendar (fixed per ledger)

```
ledger.calendar: 'jalali' | 'gregorian'
```

- Chosen during onboarding; default follows the selected language at that step:
  `fa` → `jalali`, `en` → `gregorian`. The user can change it **only** in
  onboarding.
- Calendar is a property of the data, not of the UI language. It determines:
  - what "today" is for the day view / daily budgets,
  - week boundaries (Jalali: Saturday–Friday; Gregorian: Monday–Sunday),
  - month and year boundaries,
  - period keys used by budgets, analysis buckets, and salary idempotency,
  - date labels in pickers and lists.
- Switching language never changes any boundary, total, or budget status. Only
  labels and digits change.

### Formatting dates

`src/lib/i18n/formatters.ts` currently selects the calendar from the locale
(`fa` → `fa-IR-u-ca-persian`, else Gregorian). **This violates D10 and must be
refactored** when finance core lands:

```ts
formatDate(value: Date | string, locale: Locale, calendar: Calendar, options?): string
```

- The calendar picker (`Intl` locale-name extensions) comes from `calendar`:
  - `jalali`: `fa-IR-u-ca-persian` for digits/labels when locale is `fa`, and
    Latin transliteration when locale is `en` (e.g. `1405/08/29` or
    `1405-08-29`; exact pattern fixed by formatter options).
  - `gregorian`: `en-US` dates; for `fa` locale, Persian digits applied to the
    Gregorian date (e.g. `۲۰۲۶/۱۲/۲۰`).
- Digits always follow **locale** (`fa` → Persian digits `۰۱۲۳۴۵۶۷۸۹`, `en` →
  Latin digits), never the calendar.
- Internal/storage/export formats stay Gregorian ISO dates with ASCII digits.

### Date picker

One shared calendar-aware modal component (see
[`specs/04-TRANSACTIONS.md`](./specs/04-TRANSACTIONS.md) and D27):

- Three `@expo/ui` pickers: year, month, day, using our own conversion helpers
  and month lengths (Jalali leap years handled by the conversion module).
- Labels translated; digits per locale; RTL layout for `fa`.
- Both calendars are supported by the same component; no third-party picker.

### Calendar implementation

- Own conversion module in `src/lib/finance/calendar/` (`jalali.ts`, helpers)
  with unit tests against known dates, leap years, and month lengths; no
  external date library.
- All period math (`startOfPeriod`, `endOfPeriod`, `addPeriods`, `periodKey`,
  `occurrencesBetween`) takes `calendar` explicitly. No implicit "today"
  calendar.

---

## Currency and money display

- Canonical storage: **integer Toman** (`number`, `Number.isSafeInteger`), signed
  only for opening balances and adjustments; transaction amounts are non-negative
  integers except adjustments.
- Currency: one per ledger, default `toman`; no conversion, no mixed currency.
- Display setting `currencyDisplay: 'toman' | 'rial'`:
  - `toman`: render `formatCurrency(amount, locale)` (`۱۲٬۵۰۰ تومان` /
    `12,500 Toman`).
  - `rial`: render `amount × 10` with the Rial label (`۱۲۵٬۰۰۰ ریال` /
    `125,000 Rials`). Exact integer multiplication; no rounding.
- Inputs are always Toman. No input field accepts Rial; no decimal amounts are
  accepted. Rial toggle affects display only (including charts, lists, budgets,
  salary hints). Exports stay Toman (see `specs/11-EXPORT.md`).
- Formatting is one module (`src/lib/i18n/formatters.ts` or a finance
  formatter); never string-concatenate currency in components.
- Compact chart labels use a compact formatter (e.g. `۱۲.۵ هـ` / `12.5k`) that
  still respects digits and RTL. Exact unit strings chosen at implementation.

---

## RTL

- Direction follows the UI language: `fa` → RTL, `en` → LTR.
- **Implementation playbook:** read [`RTL.md`](./RTL.md) before any UI work.
  Styling uses logical properties (`start`/`end`, `ms-`/`me-`, row direction)
  and NativeWind logical utilities. No left/right hardcoding. See also
  [`clean-code/06-STYLING-RTL-I18N.md`](./clean-code/06-STYLING-RTL-I18N.md).
- Layout direction mirrors live from the locale: `DirectionRoot` passes
  `isRtl`-derived direction to expo-router's `LocaleProvider` and sets the root
  View's `direction` style (`collapsable={false}`), so logical utilities
  (`ms-`/`me-`, start/end) mirror without a restart — including Expo Go
  Android, whose host manifest lacks `android:supportsRtl`. `AppText` sets
  `writingDirection` and emits logical `start`/`end`/`center` alignment that
  resolves through that live Yoga direction (React Native mirrors explicit
  `left`/`right` under RTL, so physical values would double-flip). Components
  derive direction from the locale-bound `isRtl`, never
  from the cached `I18nManager.isRTL` mid-session.
- Directional icons opt into horizontal mirroring with `mirrorInRtl` on
  `AppIcon`/`IconTile` (e.g. chevrons, money-flow arrows, swap arrows); logos,
  charts, media controls, and numerals never mirror. Native `@expo/ui` controls
  receive explicit `layoutDirection` from `useI18n().isRtl`. See
  [`RTL.md`](./RTL.md) for the full component and testing contract.
- The native preference (`I18nManager.forceRTL(true/false)` + `allowRTL(true)`)
  is still written at boot and immediately when the language flips, only so
  native host chrome outside the React root matches on real builds' next launch
  (D53). It never gates live layout; web applies `dir` live too. There is no
  restart prompt or reload action.
- Switching `fa` ↔ `en` always updates labels, digits and layout direction
  immediately. Persian text inside LTR is wrapped with appropriate direction
  where mixed content appears.
- Charts stay LTR internally; axis labels use the locale formatter and never
  reverse numerals. In RTL the chart container mirrors presentation order:
  chronological series start at the reading-start side (the right in RTL) and
  bars grow from the start; the presentation layer reverses the series data
  when needed (`DESIGN_SYSTEM.md` §7).

---

## Number and string rules

- Numbers: grouping and digits by locale via `Intl.NumberFormat`.
- Negative amounts use the locale minus formatting (Intl output), never
  hand-built `-`.
- Dates in lists: relative labels (`Today`, `Yesterday`) translated; absolute
  dates formatted with calendar + locale.
- Counters/plurals: simple `{count}` patterns until a plural need appears in both
  languages; no hardcoded grammar in components.
- ZWNJ (نیم‌فاصله) is preserved in Persian strings and fixtures.
- Text fields accept both Persian and Latin digits on input; the numeric parser
  normalizes Persian/Arabic-Indic digits to ASCII, strips grouping separators,
  and outputs an integer Toman value or a typed error.

---

## Verification

- Unit tests for every formatter: both locales × both calendars × both currency
  displays, including negative numbers and zero.
- Dictionary parity test (exists) fails on missing/extra keys.
- A unit test asserts `formatDate` uses the passed calendar, not the locale.
- Visual/manual pass for RTL on every screen: margins, icons, back arrows,
  pickers, chart labels, and 200% font scale.
- No test asserts strings hardcoded in a component; tests import the dictionary
  or query by role/label.
