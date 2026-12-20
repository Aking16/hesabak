# Categories Feature

Expense/income category management from
`docs/specs/03-ACCOUNTS-AND-CATEGORIES.md` (branch `feature/finance-core`).

## Scope

### In scope

- **Categories screen (`/categories`):** Expense/Income segmented control; active
  list for the selected kind with icon tile, colour swatch, name, usage count,
  and actions; archived subsection shown separately with an archived badge.
  Empty states per kind and an **Add category** button. No delete action exists
  for any category.
- **Seeded vs custom names:** seeded categories render `nameKey` through the
  i18n dictionary, so they follow live language changes (`Food` ↔ `غذا`). Custom
  categories render their stored literal `name` exactly as entered, even when
  it matches a seeded label.
- **Seeded read-only:** seeded categories have no Edit action. Repository
  updates to seeded categories return `category_seeded_readonly`, and the form
  helper notes they follow the app language.
- **Add/Edit category form:** name field (trimmed, 1–40), icon preset grid (24
  bundled icon keys), and colour preset grid (6 `chart-*` tokens). The kind is
  taken from the current segment on creation and is fixed to the category's kind
  on edit. Inline validation runs after the first submit attempt; pending
  submits are guarded. Editing is offered only for active custom categories.
- **Archive category:** confirmation sheet explains that history, budgets,
  rules, and jobs stay intact with an archived marker while the category leaves
  new pickers, plus existing-budget/rule continuity and usage counts. Confirm
  archives; archived rows move to the archived subsection. Unarchive restores
  the category to pickers and selection lists. No delete for categories.

### Out of scope / deferred

- Picker/budget/rule/job screens that consume category visibility arrive with
  specs 04/07/05; this feature relies on shared selectors
  (`getActiveCategories`/`getArchivedCategories`) and stores only the archive
  flag so those screens can hide archived categories from new pickers while
  keeping them for existing references with the archived marker.
- Category delete, merge, and reorder are not implemented.
- Custom category icons are a bundled symbol map, not image assets or network
  fonts.
- No form routes were added: `docs/specs/00-SCREEN-MAP.md` only registers
  `/categories`, so the add/edit form opens in an in-screen `AppBottomSheet`.

## Architecture

```
src/features/categories/
  components/
    category-meta.ts            icon maps, colour classes, label keys, display helpers
    category-row.tsx            icon tile + swatch, name, usage, archived badge, actions
    category-form.tsx           name field, icon grid, colour grid, validation
    category-archive-sheet.tsx  archive confirmation with usage and history note
  hooks/
    use-categories-overview.ts  active/archived rows for the selected kind with usage
    use-category-form.ts        local form state, validation (1–40, allowlists), submit
    use-category-commands.ts    ledger mutation wrappers
  screens/
    categories-screen.tsx       `/categories`
  README.md

src/app/categories.tsx          thin route re-export
```

Dependency direction: `screens → components → hooks → src/lib/finance` (ledger
context/selectors/repository). Components never fetch data. All strings use
`t(...)` keys from `src/lib/i18n/{en,fa}.ts`; no hex colours or hardcoded copy.

### Mock fields consumed

Category rows: `id`, `kind`, `nameKey`, `name`, `color`, `icon`, `archived`,
`sortOrder`; computed usage counts (`transactionCount`, `activeBudgetCount`,
`activeRuleCount`, `activeJobCount`) from `getCategoryUsage`. Fixtures include
seeded expense/income categories, custom categories (`cat_books`, `cat_side`),
an archived custom category (`cat_old`) with a historical transaction and active
budget, and long Persian custom names in `src/lib/finance/mock/fixtures.ts`.

## Acceptance criteria mapping

| AC | Implementation | Tests |
| --- | --- | --- |
| AC-7 | segment separates kinds, seeded `nameKey` live translation, literal custom names | `categories-screen-test.tsx` (AC-7) |
| AC-8 | custom validation 1–40 + `nameKey: null`; seeded `nameKey`, not editable | validators test (AC-8), repository test (AC-8), `categories-screen-test.tsx` (AC-8) |
| AC-9 | archive hides from active picker selector, keeps historical row with marker, unarchive reverses | repository test (AC-9), selectors test (AC-9), `categories-screen-test.tsx` (AC-9) |
| AC-10 | fa/en copy, RTL/LTR, 200% font scale, 320pt width, ≥44pt targets | `categories-screen-test.tsx` (AC-10) + manual checklist below |

## Manual checks

- Switch language in Settings while on the Categories screen: seeded names and
  helper/action copy update live, custom names stay verbatim, and layout mirrors.
- Set OS/app font scale to 200% and width to 320 pt; verify category rows, icon
  and colour grids, sheets, and buttons wrap without clipping with ≥44 pt touch
  targets.
- Add a custom category named like a seeded one (e.g. `Food`): it keeps its
  literal name and separate id and is editable.
- Attempt to edit a seeded category via the repository: verify
  `category_seeded_readonly` is returned; UI offers no edit action.
- Archive an expense category used by a transaction and budget: confirm usage
  counts and history note appear, it moves to the archived subsection with a
  badge, historical transaction row keeps showing the label + archived marker,
  and unarchive returns it to the active list.
- Force a failed write (`failNextMutation`) and verify the translated error is
  shown and the stored ledger/UI stay unchanged.
