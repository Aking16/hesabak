# 06 — Styling, RTL, and i18n

**Rule:** build for Persian and RTL first. Left-to-right is the special case.

For the full live-direction, icon, native-control, testing, and manual
verification contract, read [`../RTL.md`](../RTL.md). This file covers the
styling and i18n rules that apply on top of it.

NativeWind 5 (with `react-native-css`) plus the shared primitives in
`src/components/ui/` and `@expo/ui` universal controls. Styles are `className`,
not inline objects, unless a value is genuinely dynamic. Tokens and component
rules live in [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md); gluestack-ui was
removed (D47).

---

## Styling rules

- `className` for everything expressible in a class. `style` only for computed values
  (`transform: [{ scale }]`, animated values).
- No hardcoded hex colours in feature code or `src/components/ui/`. Use semantic
  Tailwind tokens from `src/global.css` (mirrored in `src/theme/native-colors.ts`
  for APIs that need hex). `src/constants/theme.ts` holds non-colour constants
  only.
- No magic numbers for spacing. Use the scale (`p-4`, `gap-2`).
- Variants go through `tailwind-variants`, already a dependency, not through ad hoc
  ternaries in `className`.
- Dark mode: use semantic tokens (`bg-background`, `text-foreground`), never
  `bg-white` / `text-black`.
- Fixed widths and heights are a smell. Use `flex`, `min-w-0`, and aspect ratios.

```tsx
// ❌
<View style={{ backgroundColor: '#fff', paddingLeft: 16 }} />

// ✅
<View className="bg-background ps-4" />
```

---

## Logical properties, always

Physical `left`/`right`/`marginLeft`/`paddingRight` do not flip when the layout flips.
Logical equivalents do.

| Physical | Logical |
| --- | --- |
| `ml-4` | `ms-4` |
| `mr-4` | `me-4` |
| `pl-4` | `ps-4` |
| `pr-4` | `pe-4` |
| `left-0` | `start-0` |
| `right-0` | `end-0` |
| `text-left` | `text-start` |
| `text-right` | `text-end` |
| `border-l` | `border-s` |
| `rounded-l-lg` | `rounded-s-lg` |

`flexDirection: 'row'` already mirrors in RTL on React Native. `row-reverse` does not
mean "RTL" — do not use it as a hack.

---

## Enabling RTL

- Native layout direction is locale-driven live: `DirectionRoot` feeds
  `isRtl` to expo-router's `LocaleProvider` and sets the root View's `direction`
  style, so logical utilities mirror immediately (including Expo Go Android,
  whose host manifest lacks `android:supportsRtl`). `AppText` sets
  `writingDirection` and emits logical `start`/`end`/`center` alignment; React
  Native mirrors explicit `left`/`right` under RTL, so keep logical values.
  Never derive live UI direction from `I18nManager.isRTL` mid-session.
- The native host preference (`I18nManager.forceRTL` when language flips plus
  `allowRTL(true)` at boot) is still written for real builds' native chrome on
  the next runtime start. `I18nManager.isRTL` is a bundle-load snapshot, so it
  never drives live app layout.
- Web: set `dir`/`lang` on `<html>` from the locale; it flips live when the
  language changes (`src/lib/appearance/platform.ts`).
- Verify both. A layout that only works in one direction is unfinished.

```tsx
// src/app/_layout.tsx (native + web) — live direction boundary
<LocaleProvider direction={direction}>
  <View collapsable={false} style={{ flex: 1, direction }}>
    {children}
  </View>
</LocaleProvider>
```

```ts
// src/lib/appearance/platform.ts — native host chrome preference only
I18nManager.allowRTL(true);
I18nManager.forceRTL(locale === 'fa');
```

`dir` is a DOM attribute. Do not pass it as a prop to a React Native `View`;
the cross-platform style key is `direction` (set at the `DirectionRoot` boundary).

---

## Persian typography

- Font: one Persian-capable family, loaded once with `expo-font`. Do not mix families
  per screen.
- **Never apply `letter-spacing`.** It breaks the joining of Persian letters.
- Increase line height for Persian (`leading-7`+); the script has more ascenders and
  descenders than Latin.
- Persian text is smaller at the same size than Latin at the same size — check at 100%
  and at the largest system font.
- Do not use `text-transform: uppercase`. It is meaningless and breaks the script.
- Keep ZWNJ (`\u200C`) intact. `می‌رود` is not `میرود`.

---

## Numbers, currency, and dates

```ts
const amount = new Intl.NumberFormat('fa-IR').format(balance);
const date = new Intl.DateTimeFormat('fa-IR', { calendar: 'persian', dateStyle: 'medium' }).format(d);
```

Rules:

- Format at the edge. Store numbers and ISO strings; format in the component.
- Never store a formatted string, and never parse one back.
- Currency comes from the data (`CurrencyCode`), not from a hardcoded symbol.
- Latin digits inside Persian text are acceptable only when the product decides so —
  decide once, apply everywhere.
- Do not hand-roll Jalali conversion. `Intl` with `calendar: 'persian'` is available in
  Hermes with full ICU; verify on device, and fall back to a library only if a target
  platform lacks it.

---

## Icons and images

- Directional icons (chevrons, arrows, back) flip in RTL.
- Logos, charts, and real-world objects do not flip.
- Flip with `transform: [{ scaleX: -1 }]` on the icon only, never on a container.
- Mirroring directional glyphs is explicit: `AppIcon` / `IconTile` accept
  `mirrorInRtl`, applied as `transform: [{ scaleX: -1 }]` on the symbol only and
  resolved from locale-bound `isRtl`, never `I18nManager.isRTL` mid-session.
  See [`../RTL.md`](../RTL.md) for what mirrors and what must not.

```tsx
<AppIcon name={icon('chevron.forward', 'chevron_right')} mirrorInRtl />
```

The same rule applies anywhere a directional glyph is rendered: mirror the
symbol itself via a wrapper or prop, one place, not scattered.

---

## Strings

- No user-facing string is written inline in a component. It goes through the
  translation layer so it can be corrected without touching logic.
- Persian strings live in one place, not duplicated across screens.
- Pluralisation and number agreement are handled by the formatter, not by string
  concatenation.
- English is not a fallback that ships accidentally. If a string is missing, it is a bug.

---

## Layout checks

Every screen is checked at:

- 320 pt wide (small phone) and a tablet width
- largest system font size (Dynamic Type / font scale)
- RTL and LTR
- light and dark
- with the longest realistic Persian string from the fixtures

---

## Verify

```bash
# physical direction properties
git grep -nE "(margin|padding)(Left|Right)|style=\{\{[^}]*(left|right):" -- "src/**"
# hardcoded colours
git grep -nE "#[0-9a-fA-F]{3,8}" -- "src/features/**"
# letter spacing
git grep -n "tracking-"
# inline user-facing Persian strings in components
git grep -nE ">[^<{]*[\u0600-\u06FF]" -- "src/features/**/components/**"
```

---

## Checklist

- [ ] Logical utilities only (`ms`/`me`/`ps`/`pe`/`start`/`end`/`text-start`)
- [ ] Theme tokens, no hardcoded colours, dark mode works
- [ ] Persian font loaded, no letter-spacing, line height increased
- [ ] Numbers, currency, and dates formatted with `Intl` at the edge
- [ ] Directional icons flip, logos do not
- [ ] Strings centralised, no inline Persian in components
- [ ] Verified at 320 pt, max font scale, both directions, both themes
