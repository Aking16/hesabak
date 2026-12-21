# RTL Implementation Guide

**Read this before building any screen, component, overlay, chart, or native control.**
Persian (`fa`) is the primary locale and RTL is the default mental model; English
(`en`) is the LTR special case. RTL is not a translation patch applied later.

Companion docs:

- [`LOCALIZATION.md`](./LOCALIZATION.md) — language, digits, currency, calendars
- [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) — visual direction and icon principles
- [`clean-code/06-STYLING-RTL-I18N.md`](./clean-code/06-STYLING-RTL-I18N.md) — styling rules
- [`specs/02-APPEARANCE.md`](./specs/02-APPEARANCE.md) — live direction contract
- [`DECISIONS.md`](./DECISIONS.md) — D53 (live locale-driven direction) and D54 (icon mirroring)

---

## Non-negotiables

1. **Derive direction from the locale, never from `I18nManager.isRTL` mid-session.**
   `fa` is RTL; `en` is LTR. `I18nManager.isRTL` is a bundle-load snapshot and is
   permanently `false` in Expo Go Android because its host manifest lacks
   `android:supportsRtl`.
2. **Never resolve logical alignment to physical `left`/`right`.**
   React Native mirrors explicit `left`/`right` under RTL, so physical values
   double-flip.
3. **Use logical properties only.** No `left`/`right`, `marginLeft`/`marginRight`,
   `paddingLeft`/`paddingRight`, `text-left`/`text-right`, or `row-reverse`.
4. **All user-facing text goes through `AppText`.** It owns `writingDirection` and
   logical `textAlign`.
5. **Directional icons opt into `mirrorInRtl`.** Non-directional icons, logos,
   charts, and numbers never mirror.
6. **Native `@expo/ui` controls need explicit `layoutDirection`.** They do not
   reliably inherit the React Native root's Yoga direction.
7. **Every feature is verified in both `fa` and `en`.** Direction changes flip
   live with no restart prompt, reload, or `expo-updates` dependency.

---

## 1. Live direction architecture

The direction chain is:

```text
language setting (fa | en)
  -> AppearanceProvider
  -> I18nProvider
       direction: 'rtl' | 'ltr'
       isRtl: boolean
  -> DirectionRoot
       LocaleProvider direction={direction}   // expo-router navigation UI
       <View collapsable={false} style={{ flex: 1, direction }}>
         -> all screens, headers, tabs, sheets, and RN content
```

### `DirectionRoot` — the only direction boundary

`src/components/shell/direction-root.tsx` is mounted once in `src/app/_layout.tsx`:

```tsx
export function DirectionRoot({ children }: PropsWithChildren) {
  const { direction } = useI18n();

  return (
    <LocaleProvider direction={direction}>
      <View testID="direction-root" collapsable={false} style={{ flex: 1, direction }}>
        {children}
      </View>
    </LocaleProvider>
  );
}
```

Rules:

- Do not add another direction root or duplicate `direction` styles in screens.
- Do not pass `dir` as a prop to a React Native `View`; `dir` is a DOM attribute
  only. The RN style key is `direction`, set at `DirectionRoot`.
- Do not mount app UI outside `DirectionRoot`. If a future feature creates a
  separate root/portal, it must inherit or repeat this direction contract.
- `LocaleProvider` makes expo-router headers, back buttons, and tabs mirror from
  the same live locale value.

### What `I18nManager` is still allowed to do

`applyDirectionPreference(locale)` in `src/lib/appearance/platform.ts` is the
**only** place that writes `I18nManager.allowRTL`/`forceRTL`:

- Native: `allowRTL(true)` + `forceRTL(isRtl)` aligns native host chrome on a
  real build's **next** runtime start. It never flips the current runtime.
- Web: sets `document.documentElement.dir` and `.lang` live.
- It is called at launch and when the language changes.
- `react-native-web` + web screens mirror from `dir`; native app screens mirror
  from `DirectionRoot`.

Do not add a restart prompt, `Expo.reloadAppAsync()`, or `expo-updates`. The old
restart flow was removed by D53.

### Expo Go Android caveat

Expo Go's host manifest lacks `android:supportsRtl`, so native host chrome
outside the React root may remain LTR. App-owned screens, headers, tabs, sheets,
and RN content still mirror live through `DirectionRoot` and `LocaleProvider`.
Use a development build / real build when verifying native host chrome beyond the
app root, and record any such manual caveat in the PR verification notes.

### Using direction in components

Use the locale-bound value from `useI18n()` (or `useOptionalI18n()` in leaf
primitives):

```tsx
const { isRtl, direction, locale, t } = useI18n();
```

Typical needs:

- Explicit `layoutDirection` for an `@expo/ui` `Host`: `isRtl ? 'rightToLeft' : 'leftToRight'`.
- Directional icon flag: `mirrorInRtl`.
- Formatting: pass `locale` to shared formatters, never hand-build digits.

Do not branch layout on `I18nManager.isRTL`, `Platform.OS`, or the device locale.

---

## 2. Styling and layout

Use NativeWind logical utilities. Full table is in
[`clean-code/06-STYLING-RTL-I18N.md`](./clean-code/06-STYLING-RTL-I18N.md); the
short version:

| Physical (avoid) | Logical (use) |
| --- | --- |
| `ml-*` / `mr-*` | `ms-*` / `me-*` |
| `pl-*` / `pr-*` | `ps-*` / `pe-*` |
| `left-*` / `right-*` | `start-*` / `end-*` |
| `text-left` / `text-right` | `text-start` / `text-end`, or `AppText align` |
| `border-l-*` / `border-r-*` | `border-s-*` / `border-e-*` |
| `rounded-l-*` / `rounded-r-*` | `rounded-s-*` / `rounded-e-*` |

Key rules:

- `flex-row` mirrors automatically from the Yoga direction. **Never use
  `row-reverse` as an RTL hack.**
- FABs, action buttons, and trailing accessories use logical `end-*`, `me-*`,
  and `ms-*` so they move to the mirrored side in RTL.
- Avoid fixed widths/heights; use `flex-1`, `min-w-0`, wrapping, and content
  sizing so Persian text and 200% font scale work in both directions.
- `style` is only for genuinely dynamic values (animation transforms, computed
  values). Direction itself belongs at `DirectionRoot`.

---

## 3. Text contract (`AppText`)

Use `AppText` for all app text: labels, headings, captions, buttons, list rows,
errors, and helper copy. Form entry uses the shared `TextField` / `AmountInput`
primitives rather than a raw `TextInput`. `AppText` reads `useOptionalI18n()`
and applies:

```tsx
const textAlign =
  align === 'center' ? 'center' : align === 'end' ? 'end' : 'start';
const textDirection = {
  writingDirection: isRtl ? 'rtl' : 'ltr',
  textAlign,
};
```

`align` accepts logical `'start' | 'center' | 'end'`. `align="end"` means the
logical end: right in LTR, **left** in RTL.

### Why `AppText` must never emit physical alignment

React Native 0.88 mirrors explicit `textAlign: 'left'`/`'right'` when the
paragraph direction is RTL on both platforms:

- Android Fabric resolves text gravity from the Yoga paragraph direction.
- iOS swaps `Left`/`Right` in `RCTResolveTextAlignment` under RTL.

If `AppText` resolved `start` to `'right'` for Persian, native RN would mirror
that to left again. That exact double-flip caused the historical Settings
labels (`زبان` / `پوسته`) and Quick-add sheet labels to sit left-aligned while
their icons had already mirrored. **Keep alignment logical.**

Useful checks:

- Default `AppText` in Persian should render with
  `{ writingDirection: 'rtl', textAlign: 'start' }`.
- Do not add `text-left`/`text-right` classes; use `align` or logical classes.
- For mixed Latin/Persian amounts, dates, and labels, rely on `AppText` plus
  `Intl` formatters; never reverse digits or manually insert bidi controls
  without a specific mixed-content reason.
- If a third-party API requires a raw RN `<Text>`, set both `writingDirection`
  from locale-bound `isRtl` and logical `textAlign` (`start`/`center`/`end`), or
  wrap it in a shared primitive so no feature repeats this logic.
- Labels on `ListRow`, `SegmentedControl`, `Button`, section headers, and sheet
  titles all flow through `AppText`; keep new primitives on the same path.

---

## 4. Directional icons

`AppIcon` and `IconTile` accept `mirrorInRtl`:

```tsx
<AppIcon name={icon('chevron.forward', 'chevron_right')} size={18} tone="muted" mirrorInRtl />
<IconTile icon={row.icon} tone={row.tone} size="lg" mirrorInRtl />
```

Behavior:

- The flag is resolved from locale-bound `isRtl` inside `AppIcon`
  (`useOptionalI18n()`), never `I18nManager.isRTL`.
- In RTL it applies `transform: [{ scaleX: -1 }]` **to the symbol only**.
- In LTR no transform is applied.
- `IconTile` forwards the flag to its inner `AppIcon`; the background tile is
  not transformed.

### What to mirror

Mirror **directional** icons that encode left/right reading or flow:

- Back/forward chevrons (`chevron.backward`, `chevron.forward`, `chevron_right`,
  `chevron_left`)
- Diagonal/directional money-flow arrows (`south_west` / `north_east`, expense /
  income arrows)
- Transfer/swap arrows (`arrow.left.arrow.right`, `swap_horiz`)
- Send, undo, redo, reply, and similar directional actions

### What never to mirror

- Logos, brand marks, app icons
- Real-world objects, illustrations, photos
- Clocks, calculators, locks, plus/minus, checkmarks, close `X`
- Numbers, digits, chart axis labels
- Charts themselves (presentation order rules apply separately)

### Mirror, don't 180° rotate

Use horizontal mirroring (`scaleX: -1`), not `rotate: '180deg'`, for directional
icons. For diagonal arrows, a 180° rotation swaps up/down meaning as well as
left/right (expense's down-left becomes up-right, which looks like income). For
rotationally symmetric icons such as `swap_horiz`, a 180° rotation is visually a
no-op. Horizontal mirroring flips left/right while preserving up/down.

### Android font symbols do not auto-mirror

`expo-symbols` on Android renders Material Symbols through a font glyph. The
glyph itself does not automatically flip for RTL. Explicitly set `mirrorInRtl`
on every directional usage. Do not rely on platform auto-mirroring or CSS
`rtl:` variants in native views.

### Historical regression

Quick-add rows on the Home FAB sheet had correctly mirrored layout (icons moved
to the right) but the arrow glyphs still pointed in LTR directions. The fix was
`mirrorInRtl` on the three leading `IconTile`s and the trailing chevron. Check
this pattern in any new row, list, or sheet.

---

## 5. Native `@expo/ui` controls and sheets

`@expo/ui` universal controls render in a separate native hierarchy (Compose on
Android / SwiftUI on iOS). The React Native root's `direction` reaches RN views
through Yoga, but native controls inside a `@expo/ui` `Host` need an explicit
layout direction prop.

Pattern:

```tsx
const { isRtl } = useI18n();
const layoutDirection = isRtl ? 'rightToLeft' : 'leftToRight';

<Host
  colorScheme={scheme}
  seedColor={colors.primary}
  layoutDirection={layoutDirection}
  matchContents>
  <Switch ... />
</Host>
```

Existing examples to follow:

- Settings Appearance `Switch` in `src/features/settings/components/appearance-section.tsx`
- `PickerSheet` in `src/components/ui/picker-sheet.tsx`
- `DatePickerSheet` in `src/components/ui/date-picker-sheet.tsx`
- Design gallery spikes in `src/features/design/screens/design-gallery-screen.tsx`

Rules for future `@expo/ui` work:

- Always wrap native controls with `Host` and pass `layoutDirection` from `isRtl`.
- Verify pickers, wheels, switches, sliders, and any new native control in both
  languages, inside and outside sheets.
- Do not assume a control inherits direction just because surrounding RN layout
  mirrored.

### Sheets and `RNHostView`

`AppBottomSheet` (`src/components/ui/bottom-sheet.tsx`) wraps `@expo/ui`
`BottomSheet` and hosts RN content through `RNHostView`:

- RN content inside `RNHostView` inherits the root Yoga direction, so `flex-row`
  rows, logical margins, `AppText`, and `mirrorInRtl` icons mirror correctly.
- The universal `BottomSheet` native container does not expose a
  `layoutDirection` prop in the current universal API. Native controls embedded
  inside its RN content still need their own `Host layoutDirection`.
- If a future `@expo/ui` version adds a sheet-level direction prop, wire it from
  `isRtl` and verify with a sheet screenshot; do not derive it from
  `I18nManager.isRTL`.

---

## 6. Numbers, dates, and charts

- Format numbers and currency with `Intl` / shared formatters
  (`src/lib/i18n/formatters.ts`), passing the active locale and calendar. Never
  reverse digits manually.
- `AmountText` keeps sign, arrow icon, and kind label meaningful in both
  directions. If it gains a direction-dependent icon, use `mirrorInRtl` only
  where directional.
- Charts stay LTR internally for math and drawing. In RTL, mirror the
  **presentation order**: chronological series start at the reading-start side
  (right in RTL) and bars grow from the start. Axis numerals are never reversed.
  See [`LOCALIZATION.md`](./LOCALIZATION.md) and [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md).
- Do not depend on text direction for arithmetic or date logic. Layout direction
  is presentation only; switching `fa` ↔ `en` never changes ledger values,
  calendar boundaries, or totals.

---

## 7. Testing RTL

Wrap tests in the real locale provider (`I18nProvider` / `createAppearanceWrapper`)
with explicit `fa` or `en`. Do not mock `I18nManager.isRTL` to simulate RTL;
live direction comes from the locale provider.

### Assert the direction contract, not physical layout

Style assertions are allowed for the RTL contract (this is the documented
exception to the general "don't assert style objects" test rule):

```tsx
expect(StyleSheet.flatten(screen.getByText('پوسته').props.style)).toMatchObject({
  writingDirection: 'rtl',
  textAlign: 'start',
});
```

Directional icon regression:

```tsx
expect(StyleSheet.flatten(icon.props.style)).toMatchObject({
  transform: [{ scaleX: -1 }],
});
// LTR: expect(...?.transform).toBeUndefined();
```

What to test for new features:

- `AppText` text uses `writingDirection: 'rtl'`/`'ltr'` and logical
  `textAlign: 'start' | 'center' | 'end'`; **never assert `'left'`/`'right'`**
  for `AppText` alignment in RTL/LTR tests.
- Live language switch flips labels, direction, writing direction, and logical
  alignment without a reload/restart message.
- Directional icons in a new row/header receive `mirrorInRtl` in RTL and no
  transform in LTR.
- Native controls receive the expected `layoutDirection` prop (`rightToLeft` /
  `leftToRight`) from locale state.
- `I18nManager.forceRTL`/`allowRTL` is only called by the platform direction
  helper, not by components during render (existing static test covers this).

Testing gotchas:

- `IconTile` sets `accessibilityElementsHidden` /
  `importantForAccessibility="no-hide-descendants"` because the icon is
  decorative. RNTL default queries hide those descendants; pass
  `{ includeHiddenElements: true }` when asserting the symbol transform, as in
  `src/components/shell/__tests__/quick-add-sheet-test.tsx`.
- Mock `expo-symbols` `SymbolView` must forward `style` if the test checks
  `mirrorInRtl`. Keep the mock's `testID` based on `props.name.ios` or pass an
  explicit `testID`.
- Use `StyleSheet.flatten` before `toMatchObject`; React Native style arrays
  include typography metrics and direction together.
- Do not test third-party native rendering internals; test the props we pass
  (`layoutDirection`, `writingDirection`, logical `textAlign`, `mirrorInRtl`).
- Keep fixtures covering Persian text and long RTL strings; see
  `src/lib/finance/mock/fixtures.ts`.

Existing regression coverage to learn from:

- `src/components/ui/__tests__/appearance-primitives-test.tsx`
- `src/features/settings/__tests__/settings-screen-test.tsx`
- `src/features/onboarding/__tests__/preferences-screen-test.tsx`
- `src/components/shell/__tests__/quick-add-sheet-test.tsx`

### Manual verification checklist

Run on device/simulator in **both** `fa` and `en`:

- Settings: switch language; verify labels (`زبان`, `پوسته`), section headers,
  segmented controls, switch, currency preview, and nav header mirror live.
- Home: FAB moves to the logical trailing side; open Quick-add; verify title and
  invoice/income/transfer labels align to reading start, leading arrows mirror,
  and trailing chevron mirrors.
- Lists, account/category rows, forms: leading/trailing icons swap sides, text
  aligns to start, labels do not truncate at 320 pt.
- Pickers, date picker, switches, any `@expo/ui` control: wheel/picker content
  and selection order use RTL direction.
- Charts: bars/series start on the reading-start side; axis numerals remain
  readable and are not reversed.
- Long strings and 200% OS font scale + app `large`; light/dark; both iOS and
  Android. Note any Expo Go Android native-host-chrome caveat separately from
  app-owned UI.

---

## 8. Common failure modes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Labels stay left in RTL while icons/rows mirror | Physical `textAlign: 'left'/'right'` double-flipped by RN | Emit logical `start`/`end`/`center` in `AppText` |
| Arrow/chevron points wrong way in RTL | Icon has no `mirrorInRtl`; Android font symbols don't auto-mirror | Add `mirrorInRtl` to `AppIcon`/`IconTile` |
| Whole row fails to mirror | Physical `left`/`right` or `row-reverse` hack | Logical `start`/`end`, `ms`/`me`; let `flex-row` mirror |
| Direction doesn't change until app restart | Reading `I18nManager.isRTL` or relying on `forceRTL` live | Read locale-bound `useI18n().isRtl`; keep `DirectionRoot` boundary |
| `@expo/ui` picker/switch stays LTR inside RTL screen | Native control has no explicit direction | Wrap in `Host` with `layoutDirection={isRtl ? 'rightToLeft' : 'leftToRight'}` |
| Numbers/dates reorder or digits reverse | Manual string reversal or wrong formatter options | Use `Intl` + shared formatters; never reverse digits |
| Chart order wrong in RTL | Series rendered in LTR order without presentation reversal | Reverse presentation data for RTL; keep chart internals LTR |
| Icons mirror in wrong axis / expense points up | Used 180° rotation instead of horizontal mirror | Use `scaleX: -1` via `mirrorInRtl` only |

---

## 9. Verification commands

Run these before declaring an RTL-sensitive feature done:

```bash
# Docs/static guard examples (run from repo root)
rg -n "I18nManager\\.isRTL" src --glob "*.ts" --glob "*.tsx"
rg -n "(margin|padding)(Left|Right)|\\b(left|right):|text-(left|right)|row-reverse" src --glob "*.tsx" --glob "*.ts"
rg -n "textAlign: ['\"](left|right)['\"]" src --glob "*.tsx" --glob "*.ts"
rg -n "layoutDirection" src --glob "*.tsx"

npx expo lint
npx tsc --noEmit
npx jest --runInBand
```

Expected notes:

- `I18nManager.forceRTL`/`allowRTL` appear only in
  `src/lib/appearance/platform.ts` and tests.
- `layoutDirection` appears on every `@expo/ui` `Host`/native control usage.
- Physical `textAlign` `left`/`right` must not appear for `AppText` alignment.

---

## 10. Definition of done for future features

- [ ] All user-facing strings flow through `t()` with matching `en.ts`/`fa.ts` keys
- [ ] Layout uses logical properties (`ms`/`me`/`ps`/`pe`/`start`/`end`);
      no physical left/right or `row-reverse`
- [ ] Text uses `AppText`; if raw RN `Text` is unavoidable, direction and logical
      alignment are set once in a shared wrapper
- [ ] Directional icons pass `mirrorInRtl`; non-directional icons/logos do not
- [ ] Native `@expo/ui` controls receive `layoutDirection` from locale `isRtl`
- [ ] Sheet/overlay RN content verified; native controls inside verified in RTL
- [ ] Numbers, currency, dates use shared locale/calendar formatters
- [ ] Charts follow RTL presentation order and never reverse numerals
- [ ] Tests cover live `fa` ↔ `en` direction or alignment contract for the feature
- [ ] Manual pass in `fa` and `en` at 320 pt, 200% font scale, light/dark,
      iOS/Android; Expo Go host-chrome caveat noted if relevant
- [ ] `npx expo lint`, `npx tsc --noEmit`, `npx jest --runInBand` pass
