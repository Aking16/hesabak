# 07 — Accessibility

**Rule:** every screen is usable with a screen reader, at maximum font size, and
without relying on colour.

This is a finance app. Users check balances in bright sunlight, with one hand, at large
text sizes, and with TalkBack or VoiceOver. Accessibility is not a later phase.

---

## Labels, roles, hints

```tsx
<Pressable
  accessibilityRole="button"
  accessibilityLabel="افزودن تراکنش"
  accessibilityHint="فرم ثبت تراکنش جدید را باز می‌کند"
  onPress={openForm}
>
  <PlusIcon />
</Pressable>
```

| Prop | Use |
| --- | --- |
| `accessibilityRole` | `button`, `link`, `header`, `image`, `switch`, `tab`, `summary` |
| `accessibilityLabel` | what it is; required when the control has only an icon |
| `accessibilityHint` | what happens on activation; only when non-obvious |
| `accessibilityState` | `disabled`, `selected`, `checked`, `busy` |
| `accessibilityValue` | `now`/`min`/`max`/`text` for sliders and progress |
| `accessibilityLiveRegion` | Android: announce changing text (errors, balances) |
| `accessibilityElementsHidden` / `importantForAccessibility` | hide decorative layers |

Rules:

- Every interactive element is reachable and has a label.
- Icon-only buttons **must** have a label. An unlabeled `Pressable` is invisible to a
  screen reader.
- Do not put a label on a `View` that contains focusable children — it swallows them.
- Group a row with `accessible={true}` when it reads as one unit, and make sure the
  label includes every value the row shows.

---

## Touch targets

Minimum **44 × 44 pt** on iOS, **48 × 48 dp** on Android.

```tsx
// ❌ a 16 pt icon with no hit area
<Pressable onPress={close}><CloseIcon width={16} /></Pressable>

// ✅
<Pressable hitSlop={12} className="h-11 w-11 items-center justify-center" onPress={close}>
  <CloseIcon width={16} />
</Pressable>
```

- Space adjacent targets at least 8 pt apart.
- Never place a destructive action next to a common one without spacing.
- Swipe-only actions always have a visible alternative.

---

## Text and scaling

- Never set a fixed `height` on a container that holds text. It clips at large font sizes.
- `numberOfLines` with `ellipsizeMode` where truncation is acceptable; otherwise let it wrap.
- `allowFontScaling` stays on (default). Do not disable it to protect a layout — fix the layout.
- Minimum body size 16 pt; secondary text no smaller than 13 pt.
- Test at 200% font scale. If a screen breaks, it is broken for a real user.

---

## Contrast and colour

- Body text ≥ 4.5:1 against its background; large text ≥ 3:1.
- Never encode meaning in colour alone. A red amount also needs a sign, a label, or an icon.
- Error text is not just red — it is red **and** text that says what is wrong.
- Dark mode is checked separately; tokens usually pass, hardcoded values usually do not.
- Focus indicators are visible in both themes.

---

## Forms

- Every input has a visible label, not just a placeholder. Placeholders disappear on typing.
- Associate errors with the field: `accessibilityHint` or a live region, not only a red border.
- Announce submission results: success and failure both.
- Autofill hints (`autoComplete`, `textContentType`) help everyone, including assistive tech.
- Keyboard type matches the data (`email-address`, `numeric`).

---

## Motion

- Respect reduce-motion: `AccessibilityInfo.isReduceMotionEnabled()`.
- No essential information conveyed only by animation.
- No flashing above 3 Hz.
- Animations under 300 ms for feedback; longer transitions are decorative and skippable.

---

## RTL and accessibility

- Reading order follows the visual order in both directions.
- Screen-reader traversal order is set explicitly when the visual order differs from the
  DOM/tree order.
- Persian labels read naturally: label the control by its action, not by its icon name.
- See [`RTL.md`](../RTL.md) for the direction, icon, native-control, and testing
  contract every UI feature must follow.

---

## Lists and long content

- Headers use `accessibilityRole="header"` so screen readers can jump between sections.
- Long lists announce position where useful ("3 of 12").
- Empty states are announced, not just visually empty.

---

## Verify

Manual, on device, with a screen reader on:

1. Enable TalkBack (Android) / VoiceOver (iOS).
2. Navigate the feature with the screen reader only, no sight.
3. Set font scale to maximum and repeat.
4. Check contrast with a picker on the primary text and the error text.

```bash
# interactive elements without a label
git grep -n "Pressable" -- "src/features/**"
git grep -n "accessibilityLabel" -- "src/features/**"
# disabled font scaling
git grep -n "allowFontScaling={false}"
```

---

## Checklist

- [ ] Every interactive element has a role and a label
- [ ] Icon-only buttons labelled
- [ ] Touch targets ≥ 44 pt, spaced
- [ ] Layout survives 200% font scale
- [ ] Contrast ≥ 4.5:1, meaning never colour-only
- [ ] Inputs have visible labels and announced errors
- [ ] Reduce-motion respected, no essential animation
- [ ] Screen-reader pass completed on device
