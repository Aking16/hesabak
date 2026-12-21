# Roadmap

Order of work, branch names, prerequisites, and known risks. Specs live in
[`specs/`](./specs/); rules of the pipeline in
[`DEVELOPMENT_PIPELINE.md`](./DEVELOPMENT_PIPELINE.md).

---

## Done

| Step | Deliverable | State |
| --- | --- | --- |
| 0 | Tooling: Jest 30, `jest-expo` 58, RNTL 14, `expo-doctor`, scripts, `.gitignore`, `allowBuilds` | done |
| 1 | i18n foundation: `src/lib/i18n/*` (fa/en, provider, formatters), wired into routes/auth; 26 tests green | done |
| 2 | Appearance + Settings appearance section: theme override, font size, language switch + live locale-driven direction/native preference, Rial display, AsyncStorage settings slice; 29 suites / 217 tests green | done |
| 3 | Finance core + Accounts/Categories: calendar + periods, validators, selectors, ledger repository/mutations, explicit-calendar formatters, accounts/categories screens & routes; 38 suites / 354 tests green | done |
| 4 | Onboarding: 2-screen first-run flow (Preferences, First account), draft persistence/resume, `completeOnboarding` with seeded categories, root ledger gate + protected deep links; 45 suites / 458 tests green | done |
| — | Architecture, mock data, testing, git, security, clean-code docs | done |
| — | Product docs: overview, glossary, decisions, data model, localization, specs | done (this set) |

---

## Build order

Each row is one branch cut from `dev`, merged back into `dev` with `--no-ff`
after the gate passes. No row starts before the previous one is merged.

| # | Branch | Spec(s) | Scope | Gate |
| --- | --- | --- | --- | --- |
| 0 | `chore/bootstrap` (on `main`? no — see note) | — | Initial commit of the existing tree, then `dev` bootstrapped | `pnpm typecheck`, `pnpm lint`, `pnpm test`, `expo-doctor` |
| 1 | `feature/appearance` | `02-APPEARANCE`, `10-SETTINGS` (appearance section) | settings persistence, theme override, font asset + size, language switch + live direction boundary, Rial display toggle | unit + component tests, 200% font check |
| 2 | `feature/finance-core` | `03-ACCOUNTS-AND-CATEGORIES`, `DATA_MODEL`, `LOCALIZATION` | `src/lib/finance/*`: types, calendar (Jalali + Gregorian + periods), validators, selectors, AsyncStorage repository, migrations, fixtures; accounts + categories screens & routes; fix `formatDate` calendar bug | unit tests for every aggregate, calendar, validator, repository contract |
| 3 | `feature/onboarding` | `01-ONBOARDING` | 2-screen flow (Preferences, First account), root gating (`onboardingComplete`), seed categories, first account | component tests; route gating |
| 4 | `feature/transactions` | `04-TRANSACTIONS` | expense / income / transfer / adjustment CRUD, lists, shared date picker, edit/delete | unit + component; then author Maestro flows |
| 5 | `feature/jobs` | `05-JOBS-AND-INCOME` | jobs CRUD, payday auto-post + idempotency, hour logs, project postings, upcoming hint | unit tests for materialization & deletion memory |
| 6 | `feature/recurring` | `06-RECURRING-AND-DEBTS` | bills/subscriptions/debts, due list, mark-paid, pause, archive-account pause warning | unit + component |
| 7 | `feature/budgets` | `07-BUDGETS` | budgets CRUD, progress selectors UI, archived-category handling | unit + component |
| 8 | `feature/dashboard` | `08-DASHBOARD`, `00-SCREEN-MAP` | 5 tabs with new icons, home screen list, quick add, due mark-paid | component; remove `explore` |
| 9 | `feature/analysis` | `09-ANALYSIS` | install chart-kit + skill, 6-period trend, category breakdown, empty state | chart data-model tests; manual device chart pass |
| 10 | `feature/settings-export` | `10-SETTINGS`, `11-EXPORT` | profile, accounts screen, categories screen, app lock, JSON + CSV export/share | unit tests for serializer; manual share-sheet pass |
| 11 | `feature/e2e` | `12-ACCESSIBILITY-AND-TESTS` | three Maestro flows on a development build, accessibility pass, polish | Maestro green on dev build |

Notes:

- **Git bootstrap (pending approval).** `main` has zero commits and `dev` is
  unborn. The one-time sequence in
  [`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md) puts the first commit on `main` and
  creates `dev` from it. Confirm before running; nothing is committed yet.
- The 3 Maestro flows are authored right after step 4 (transactions) lands,
  because each needs expense entry:
  1. add an expense and see totals update on the dashboard;
  2. switch language and verify digits/labels + live direction flip;
  3. post a salary and see it in income totals.
  Running them needs a development build (not Expo Go) with Maestro installed.
- Step 1 comes before step 2 because theme/font/settings persistence is needed
  by every later screen. It may start only after git bootstrap.

---

## Prerequisites and missing assets

### Packages

| Need | Where used | Action | Notes |
| --- | --- | --- | --- |
| `@react-native-async-storage/async-storage` | all persistence | installed (`2.2.0`, SDK 58-compatible) | First persistence dependency, added in `feature/appearance` for the pre-ledger settings key. |
| `react-native-chart-kit` | analysis | `pnpm add react-native-chart-kit@7` (exact) and add to Jest `transformIgnorePatterns` | `7.0.4` MIT; peers `react ≥19.1`, `react-native ≥0.81`, `react-native-svg 15.12–16` all satisfied by 19.3.0 / 0.88.2 / 15.16.0. Transitive `paths-js@0.4.11` (pure JS). No native module → Expo Go still runs. |
| chart-kit skill | agent guidance | `npx skills add chart-kit/react-native-chart-kit` (project-local, committed) | Repo contains `skills/react-native-chart-kit/SKILL.md`; approved to commit. |
| `expo-sharing` | export share sheet | `pnpm expo install expo-sharing` | Bundled `~58.0.24`. |
| `expo-file-system` | export temp file | `pnpm expo install expo-file-system` | Bundled `~58.0.18`. Write to cache, delete after share. |
| `expo-local-authentication` | app lock | `pnpm expo install expo-local-authentication` | Verify in bundled list at install time; adds Face ID permission text to `app.json`. |
| Vazirmatn font | appearance | bundled `assets/fonts/` (4 UI weights + `OFL.txt`), loaded via `expo-font` | Done in `feature/appearance`; keep the license file with the fonts. |
| ~~`expo-updates`~~ | RTL restart action | not needed | Direction mirrors live from the locale via `DirectionRoot` (D53); no restart prompt/reload and no `expo-updates` dependency. |

Install rules: Expo SDK modules via `pnpm expo install`; each dependency in its
own `📦 NEW:` commit; run `pnpm exec expo-doctor` and `pnpm audit --prod`
afterwards (see [`security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md`](./security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md)).

### Assets

| Asset | State | Needed |
| --- | --- | --- |
| Tab icons | none after Phase 0 | Native `sf` + `md` symbol pairs via `NativeTabs.Trigger.Icon` (D46); no PNG sets |
| Persian font | none in `assets/` | Bundle Vazirmatn UI 4 weights (tag `v33.003`) + `OFL.txt` under `assets/fonts/` (D49) |
| App icon / splash | Hesabak brand | Phase 0: 1024 icon, adaptive fg/bg/mono, splash mark, favicon (D41); concepts approved by user first |

### Existing gaps to fix in early steps

- `src/lib/i18n/formatters.ts` picks the calendar from locale → must take an
  explicit `calendar` parameter (D10, `LOCALIZATION.md`). Fix in
  `feature/finance-core`.
- `src/components/app-tabs.tsx` and `app-tabs.web.tsx` have 2 tabs
  (`index`, `explore`) → 5 tabs in step 8.
- `src/app/_layout.tsx` gates on auth session → now gates on
  `onboardingComplete` / ledger load (step 3); auth routes stay unmounted
  (files remain for backend phase).
- Auth mock stores plaintext passwords in memory — dev stub only; never persist.
- `src/app/(tabs)/explore.tsx` and related demo components removed in step 8.

---

## Risks and watch items

| Risk | Mitigation |
| --- | --- |
| Wrong calendar leaks through Intl defaults | All period math takes `calendar` explicitly; unit tests cover both calendars incl. Jalali leap years and month-end clamping. |
| Charts overflow at 200% font scale / Persian digits | Compact axis formatter using locale digits; hide y labels if needed; manual device pass at 200%. |
| Chart-kit Jest transform issues | Add package to `transformIgnorePatterns`; test the data we pass to charts, mock the chart components only if SVG rendering fails in Jest. |
| Salary double-post or re-post after delete | Unique `(jobId, periodKey)` + `job.postedPeriodKeys` memory; unit tests cover repeated loads, clock advance, deletion, and app restart. |
| Recurring backlog/overflow | Single `currentDueDate` pointer; mark-paid advances one occurrence; overdue is one item per rule. |
| Plaintext AsyncStorage | Accepted residual risk documented in `03-DATA-AT-REST.md`; app lock + `android.allowBackup: false`; no passwords/tokens stored on device. |
| RTL in Expo Go Android | Host manifest lacks `android:supportsRtl`; `I18nManager.isRTL` never flips. App layout direction is driven live from locale via `DirectionRoot` (`LocaleProvider` + root View `direction`) and `AppText` direction/alignment (D53); tests assert live RTL/LTR switching without reload. |
| Transfer legs corrupting totals | Single selector module excluding transfer/adjustment/principal; fixture tests include transfer + adjustment + debt interleaving and assert totals. |
| Scope creep | Specs are closed; new ideas go to a decision entry + new spec, not into an in-flight branch. |

---

## Definition of done per branch

- Spec section and every AC in it satisfied with the verification method named.
- `pnpm typecheck`, `pnpm lint`, `pnpm test` clean; `pnpm exec expo-doctor` clean
  for dependency/config changes; `pnpm audit --prod` clean.
- Security docs applicable to the change ticked; clean-code checklist ticked.
- Fixtures cover populated, empty, long-text, RTL, negative/large where relevant.
- Commits single-concern, conventional prefix, under 72-char header.
- Feature `README.md` updated with final mock field list (per pipeline).
