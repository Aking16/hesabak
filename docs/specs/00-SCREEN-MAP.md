# Spec 00 — Screen Map and Navigation

Routes, tabs, icons, and navigation rules for v1. Every route is a thin
re-export; screens live in `src/features/<feature>/screens/`
(see [`ARCHITECTURE.md`](../ARCHITECTURE.md)).

---

## Scope

### In scope

- Root routing: onboarding gate vs main app; auth routes unmounted (D08).
- 5 bottom tabs replacing the starter `home` + `explore` pair:
  **Home, Expenses, Incomes, Analysis, Settings**.
- Detail/modal stack routes for transactions, accounts, categories, budgets,
  recurring rules, jobs, and hour logs.
- Tab icon assets (4 new sets + existing `home`; delete `explore` assets).
- Web tab bar kept building; no web feature work (D39j).

### Out of scope

- Auth login/signup navigation (D08 — files stay, unmounted).
- Deep links / universal links (Expo Router `scheme` stays `hesabak`; no
  marketing link handling).
- Nested tab stacks (each tab's root is a screen; detail screens are pushed on
  the root stack).
- New navigation libraries.

---

## Route map

```
src/app/_layout.tsx                       root: onboarding gate → Stack
src/app/(onboarding)/_layout.tsx
src/app/(onboarding)/language.tsx
src/app/(onboarding)/calendar.tsx
src/app/(onboarding)/currency.tsx
src/app/(onboarding)/account.tsx
src/app/(tabs)/_layout.tsx                → components/app-tabs (native) / app-tabs.web
src/app/(tabs)/index.tsx                  → Home (dashboard)
src/app/(tabs)/expenses.tsx               → Expenses tab
src/app/(tabs)/incomes.tsx                → Incomes tab
src/app/(tabs)/analysis.tsx               → Analysis tab
src/app/(tabs)/settings.tsx               → Settings tab
src/app/transactions/new.tsx              → add expense/income/transfer/adjustment (params: kind)
src/app/transactions/[id].tsx             → edit/delete transaction
src/app/accounts/index.tsx                → Accounts list (also reachable from Settings)
src/app/accounts/[id].tsx                 → account history, opening balance, adjustment, archive
src/app/categories.tsx                    → Categories management
src/app/budgets.tsx                       → Budgets management
src/app/recurring/index.tsx               → All recurring rules + due list
src/app/recurring/new.tsx                 → create rule
src/app/recurring/[id].tsx                → rule detail, edit, pause, mark paid
src/app/jobs/index.tsx                    → jobs list
src/app/jobs/new.tsx                      → create job
src/app/jobs/[id].tsx                     → job detail, postings, mark complete
src/app/hours/new.tsx                     → log hours for an hourly job
```

- `transactions/new` and create/edit forms may be presented as modals on native
  and as pages on web (Expo Router `Stack.Screen options={{ presentation: 'modal' }}`
  on native; same route file).
- Background of root `(auth)` group: login/signup route files remain on disk for
  the backend phase but are not registered in the root navigator and are not
  reachable by any link or redirect in v1. Ensure a direct attempt to navigate
  to them cannot bypass the onboarding/app gate.
- Until `ledger.onboardingComplete` is true (or no ledger exists), the root
  stack shows only `(onboarding)`. After completion, only `(tabs)` + detail
  routes. Storage error shows a dedicated error screen (no silent reset).

---

## Tabs

| Order | Route | Label key | Icon asset (`assets/images/tabIcons/`) | Content |
| --- | --- | --- | --- | --- |
| 1 | `index` | `tabs.home` | `home.png` (+ `@2x`, `@3x`) — exists | Dashboard (`specs/08`) |
| 2 | `expenses` | `tabs.expenses` | `expenses.png` (+2x/3x) — **to add** | Expense list, bills/subscriptions payable, add expense (`specs/04`, `06`) |
| 3 | `incomes` | `tabs.incomes` | `incomes.png` (+2x/3x) — **to add** | Income list, jobs, salary hints, add income (`specs/04`, `05`) |
| 4 | `analysis` | `tabs.analysis` | `analysis.png` (+2x/3x) — **to add** | Charts (`specs/09`) |
| 5 | `settings` | `tabs.settings` | `settings.png` (+2x/3x) — **to add** | Settings (`specs/10`) |

- Implemented with `expo-router/native-tabs` `NativeTabs` + `NativeTabs.Trigger`
  as the starter does; icons use `renderingMode="template"` tinted from theme
  colors so light/dark work.
- Web uses `src/components/app-tabs.web.tsx` with 5 entries matching the same
  routes and labels; layout uses logical spacing for RTL.
- `tabs.explore` key and `explore` assets removed; `(tabs)/explore.tsx` deleted.
- Tab labels translated; icons come from `assets`, never remote URLs.

### Where each feature is entered

| Feature | Entry points |
| --- | --- |
| Add expense | Expenses tab FAB / Dashboard quick-add / Home budget cards |
| Add income | Incomes tab FAB / Dashboard quick-add |
| Transfer / adjustment | Expense or income form has type switch? No — "New transaction" sheet on quick-add offers Expense, Income, Transfer, Adjustment; account detail offers Adjustment; accounts screen offers Transfer |
| Budgets | Dashboard budget cards → Budgets screen; Settings → Budgets |
| Recurring rules | Expenses tab (payable) / Incomes tab (receivable) section → rule list/detail; Dashboard due items → rule detail/mark paid |
| Jobs | Incomes tab → Jobs; Settings? (no) |
| Accounts | Settings → Accounts; Dashboard account row → account detail |
| Categories | Settings → Categories |
| Export | Settings → Export |
| Analysis | Analysis tab |

---

## Screen conventions

- Tab root screens render their own header/title (translated) respecting safe
  areas; detail routes show a native header with translated title and back
  button (logical direction via `I18nManager`).
- Every screen has loading, empty, and error states where data is read; error
  copy goes through `t()`.
- Touch targets ≥ 44 pt; text scales to 200% without clipping (see
  `12-ACCESSIBILITY-AND-TESTS.md`).
- Direction comes from the locale context; no component sets `direction`
  manually except at the app root.

---

## Acceptance criteria

- **AC-1** *(component, manual)* — Root renders onboarding while
  `onboardingComplete` is false / no ledger, and the tab app once complete; the
  auth group is unreachable.
- **AC-2** *(component)* — Bottom tab bar shows exactly 5 tabs in order Home,
  Expenses, Incomes, Analysis, Settings with translated labels.
- **AC-3** *(manual)* — Each tab icon renders in light and dark mode from the
  bundled asset; `explore` route, label key, and assets no longer exist.
- **AC-4** *(component)* — Each detail route re-exports the feature screen and
  carries only route param parsing in the route file.
- **AC-5** *(manual)* — Every route in the map above opens and returns to its
  parent tab; no dead links; RTL layout mirrors correctly with Persian labels.
- **AC-6** *(manual, unit for dictionary)* — Web tab bar lists the same 5 routes
  and builds without type errors; web is otherwise untested.

---

## Mock fields consumed

None directly; each screen's spec lists its fields. Navigation consumes
`ledger.onboardingComplete` and storage load status.

---

## Edge cases

- Ledger missing vs ledger corrupt (error screen with retry — never bounce to
  onboarding).
- Onboarding started but incomplete (e.g. app killed on step 3): resumes at
  first incomplete step with previously chosen language/calendar prefilled.
- 320 pt wide screen: 5 tabs still show labels (native tab bar handles safe
  area); long Persian labels must not truncate unreadably.
- 200% font scale on tab labels.
- RTL back button and tab ordering.
- Storage loading state at root: do not flash onboarding before the ledger read
  resolves.

---

## Test mapping

- Root routing test (`_layout` / gate hook): AC-1, incomplete onboarding.
- Tab bar component test (mock platform tabs if needed): AC-2, labels in fa/en.
- Screen-map lint/manual: AC-3, AC-4, AC-5, AC-6.

---

## Tasks

- [ ] Root gate + onboarding route group + detail routes (skeleton screens
      re-exporting feature screens as they land).
- [ ] Add 4 tab icon sets; remove explore assets and route/key.
- [ ] 5-tab `app-tabs.tsx` and `app-tabs.web.tsx`.
- [ ] Dictionary keys for new tab labels and route titles.
- [ ] Tests per mapping.

## References

- [`ARCHITECTURE.md`](../ARCHITECTURE.md), [`DECISIONS.md`](../DECISIONS.md)
  (D08, D39j, D39k), `specs/01`, `specs/08`, `specs/10`.
