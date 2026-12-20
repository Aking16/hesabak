# Spec 00 — Screen Map and Navigation

Routes, tabs, icons, and navigation rules for v1. Every route is a thin
re-export; screens live in `src/features/<feature>/screens/`
(see [`ARCHITECTURE.md`](../ARCHITECTURE.md)).

---

## Scope

### In scope

- Root routing: onboarding gate vs main app; auth routes unmounted (D08).
- 5 bottom tabs: **Home, Expenses, Incomes, Analysis, Settings**.
- Per-tab native stacks for tab roots; shared detail/modal routes on the root
  stack (D44, `DESIGN_SYSTEM.md` §3).
- Native headers and large titles; no hand-rolled screen headers.
- Tab icons from `NativeTabs.Trigger.Icon` `sf` + `md` state pairs; no PNG tab
  icon sets.
- Web tab bar kept building with the same five routes; no web feature work
  (D39j).

### Out of scope

- Auth login/signup navigation (D08 — files stay, unmounted).
- Deep links / universal links (Expo Router `scheme` stays `hesabak`; no
  marketing link handling).
- New navigation libraries.

---

## Route map

```
src/app/_layout.tsx                       root Stack: (tabs) + shared detail/form routes
src/app/(tabs)/_layout.tsx                NativeTabs (5 triggers)
src/app/(tabs)/home/_layout.tsx           Home native Stack (greeting large title)
src/app/(tabs)/home/index.tsx             → Home (dashboard)
src/app/(tabs)/expenses/_layout.tsx       Expenses native Stack
src/app/(tabs)/expenses/index.tsx         → Expenses tab
src/app/(tabs)/incomes/_layout.tsx        Incomes native Stack
src/app/(tabs)/incomes/index.tsx          → Incomes tab
src/app/(tabs)/analysis/_layout.tsx       Analysis native Stack
src/app/(tabs)/analysis/index.tsx         → Analysis tab
src/app/(tabs)/settings/_layout.tsx       Settings native Stack
src/app/(tabs)/settings/index.tsx         → Settings tab
src/app/(onboarding)/_layout.tsx          onboarding gate (2 screens, spec 01)
src/app/(onboarding)/preferences.tsx      preferences (language, calendar, Toman)
src/app/(onboarding)/account.tsx          first account
src/app/transactions/new.tsx              → add expense/income/transfer/adjustment (params: kind) — formSheet
src/app/transactions/[id].tsx             → edit/delete transaction — formSheet
src/app/accounts/index.tsx                → Accounts list (also reachable from Settings)
src/app/accounts/[id].tsx                 → account history, opening balance, adjustment, archive
src/app/categories.tsx                    → Categories management
src/app/budgets.tsx                       → Budgets management (list + form sheet)
src/app/recurring/index.tsx               → All recurring rules + due list
src/app/recurring/new.tsx                 → create rule — formSheet
src/app/recurring/[id].tsx                → rule detail, edit, pause, mark paid
src/app/jobs/index.tsx                    → jobs list
src/app/jobs/new.tsx                      → create job — formSheet
src/app/jobs/[id].tsx                     → job detail, postings, mark complete
src/app/hours/new.tsx                     → log hours for an hourly job — formSheet
src/app/__design.tsx                      dev-only design gallery (not linked; excluded in production)
src/app/(auth)/…                          files stay on disk, not registered in the root Stack
```

- Each tab folder owns a `Stack`; the tab root screen is that folder's
  `index.tsx`. The root `Stack` renders `(tabs)` with `headerShown: false` and
  registers every shared detail/form route above the tabs, so Back returns to
  the tab that opened it.
- `transactions/new`, `[id]` and create/edit forms use native `presentation:
  'formSheet'` on iOS/Android (`modal` on web). Android form sheets render no
  native header, so form screens render their own title/actions (see
  `DESIGN_SYSTEM.md` §3).
- Background of the root `(auth)` group: route files stay on disk for the
  backend phase but are not registered and are not reachable by any link or
  redirect in v1. Until `ledger.onboardingComplete` is true (or no ledger
  exists), the root stack shows only `(onboarding)`; after completion only
  `(tabs)` + detail routes. Storage error shows a dedicated error screen (no
  silent reset).
- **Foundation exception (Phase 0):** onboarding and the ledger repository do
  not exist yet, so the root layout mounts the tab shell directly. The auth
  `SessionProvider` gate is removed in Phase 0; the onboarding gate is added in
  `feature/onboarding`.

---

## Tabs

| Order | Route folder | Label key | `NativeTabs` icon (`sf` / `md`) | Content |
| --- | --- | --- | --- | --- |
| 1 | `home` | `tabs.home` | `house` / `house.fill` · `home` / `home_filled` | Dashboard (`specs/08`) |
| 2 | `expenses` | `tabs.expenses` | `arrow.up.right.circle` / `.fill` · `north_east` / `arrow_outward` | Expense list, payables, add expense (`specs/04`, `06`) |
| 3 | `incomes` | `tabs.incomes` | `arrow.down.left.circle` / `.fill` · `south_west` / `south_west` | Income list, jobs, salary hints (`specs/04`, `05`) |
| 4 | `analysis` | `tabs.analysis` | `chart.bar` / `chart.bar.fill` · `bar_chart` / `bar_chart` | Charts (`specs/09`) |
| 5 | `settings` | `tabs.settings` | `gearshape` / `gearshape.fill` · `settings` / `settings` | Settings (`specs/10`) |

- Implemented with `expo-router/native-tabs` `NativeTabs` + `NativeTabs.Trigger`
  with `NativeTabs.Trigger.Icon` `sf` and `md` props (object form for default and
  selected states). No `src` PNG sets.
- Web uses `src/components/app-tabs.web.tsx` with 5 entries matching the same
  routes and labels; layout uses logical spacing for RTL.
- `tabs.explore` key, `explore` route, and `assets/images/tabIcons/*` are
  removed.
- Tab labels translated; icons come from native symbol sets, never remote URLs.

### Where each feature is entered

| Feature | Entry points |
| --- | --- |
| Add expense | Expenses tab add trigger / Home quick-add sheet → Expense |
| Add income | Incomes tab add trigger / Home quick-add sheet → Income |
| Transfer | Home quick-add sheet → Transfer |
| Adjustment | Account detail only (never Quick add, never the form type switch) |
| Budgets | Home budget section → Budgets; Settings → Budgets |
| Recurring rules | Expenses/Incomes due sections → rule list/detail; Home due rows → rule detail / Mark paid |
| Jobs | Incomes tab → Jobs |
| Accounts | Settings → Accounts; Home account row → account detail |
| Categories | Settings → Categories |
| Export | Settings → Export |
| Analysis | Analysis tab |

Quick-add triggers (D45): iOS header `+` on Home, Expenses, Incomes; Android
extended FAB on Home, FAB on Expenses/Incomes. Home opens the three-row Quick
add sheet (Expense default, Income, Transfer); Expenses/Incomes open the amount
form directly with the type locked. Forms from Home show the 3-way type switch.

---

## Screen conventions

- Tab root screens rely on their tab's native stack header: Home uses the
  greeting as a collapsing large title; the other four use static translated
  titles. Screens never hand-roll a header/title bar.
- Shared detail routes show a native header with translated title and back
  button (logical direction via `I18nManager`). Form routes are `formSheet`
  sheets with content-rendered titles on Android.
- Every screen has loading, empty, and error states where data is read; error
  copy goes through `t()`.
- Touch targets ≥ 44 pt (48 dp Android); text scales to 200% without clipping
  (see `12-ACCESSIBILITY-AND-TESTS.md`).
- Direction comes from the locale context; no component sets `direction`
  manually except at the app root.
- Colours, type, spacing, and components follow `docs/DESIGN_SYSTEM.md`; no
  raw hex in screens.

---

## Acceptance criteria

- **AC-1** *(component, manual)* — Root renders onboarding while
  `onboardingComplete` is false / no ledger, and the tab app once complete; the
  auth group is unreachable. Phase 0: with no ledger repository, the shell
  renders directly and the auth gate is absent.
- **AC-2** *(component)* — Bottom tab bar shows exactly 5 tabs in order Home,
  Expenses, Incomes, Analysis, Settings with translated labels; each tab owns a
  native Stack header.
- **AC-3** *(manual)* — Each tab icon renders in light and dark mode from `sf`
  (iOS) / `md` (Android) with distinct default/selected states; `explore` route,
  label key, and tab PNG assets no longer exist.
- **AC-4** *(component)* — Each detail route re-exports the feature screen and
  carries only route param parsing in the route file; shared routes push above
  the tabs on the root Stack.
- **AC-5** *(manual)* — Every route in the map above opens and returns to its
  parent tab; forms present as native form sheets; no dead links; RTL layout
  mirrors correctly with Persian labels.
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
- Onboarding interrupted mid-flow: resumes at the first incomplete screen with
  previously chosen preferences prefilled.
- 320 pt wide screen: 5 tabs still show labels (native tab bar handles safe
  area); long Persian labels must not truncate unreadably.
- 200% font scale on tab labels.
- RTL back button and tab ordering.
- Storage loading state at root: do not flash onboarding before the ledger read
  resolves.
- A shared detail route opened from Home and from Settings returns to whichever
  tab pushed it.

---

## Test mapping

- Root routing test (`_layout` / gate hook): AC-1, incomplete onboarding.
- Tab bar component test (mock platform tabs if needed): AC-2, labels in fa/en.
- Screen-map lint/manual: AC-3, AC-4, AC-5, AC-6.

---

## Tasks

- [ ] Root gate + onboarding route group + shared detail routes (skeleton
      screens re-exporting feature screens as they land).
- [ ] Replace starter `app-tabs.tsx` / `app-tabs.web.tsx` with the 5-tab
      `NativeTabs` shell and per-tab stacks; remove explore route/key and tab
      PNG assets.
- [ ] Dictionary keys for new tab labels and route titles.
- [ ] Tests per mapping.

## References

- [`DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md), [`ARCHITECTURE.md`](../ARCHITECTURE.md),
  [`DECISIONS.md`](../DECISIONS.md) (D08, D39j, D44–D46, D52),
  `specs/01`, `specs/08`, `specs/10`.
