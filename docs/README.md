# Hesabak Documentation

Index of every document in this folder. Start with the overview, then read the
spec that matches the feature you are building.

---

## Product and design

| Doc | Read it when |
| --- | --- |
| [`PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md) | you need the product goals, scope, and principles |
| [`GLOSSARY.md`](./GLOSSARY.md) | a domain term or its Persian equivalent is unclear |
| [`DECISIONS.md`](./DECISIONS.md) | you need to know *why* something is the way it is |
| [`DATA_MODEL.md`](./DATA_MODEL.md) | defining types, repositories, aggregates, or storage |
| [`LOCALIZATION.md`](./LOCALIZATION.md) | touching language, calendar, currency, digits, or RTL |
| [`RTL.md`](./RTL.md) | building or reviewing any UI feature — live direction, text, icons, native controls, tests, and manual checklist |
| [`UI_UX_PLAN.md`](./UI_UX_PLAN.md) | visual direction, tokens, components, screen UX blueprints, design rollout |
| [`ROADMAP.md`](./ROADMAP.md) | starting a step, checking prerequisites, or planning order |

## Feature specs

One file per feature. Each spec carries scope, user stories, data, rules, edge
cases, numbered acceptance criteria, and test mapping.

| Doc | Feature |
| --- | --- |
| [`specs/00-SCREEN-MAP.md`](./specs/00-SCREEN-MAP.md) | routes, 5 tabs, icons, navigation map |
| [`specs/01-ONBOARDING.md`](./specs/01-ONBOARDING.md) | first-run flow and seed data |
| [`specs/02-APPEARANCE.md`](./specs/02-APPEARANCE.md) | theme, font, language, Rial toggle, live direction |
| [`specs/03-ACCOUNTS-AND-CATEGORIES.md`](./specs/03-ACCOUNTS-AND-CATEGORIES.md) | accounts, opening balances, seeded and custom categories |
| [`specs/04-TRANSACTIONS.md`](./specs/04-TRANSACTIONS.md) | expense, income, transfer, adjustment, edit/delete, date picker |
| [`specs/05-JOBS-AND-INCOME.md`](./specs/05-JOBS-AND-INCOME.md) | jobs, auto salary, hour logging, project payments |
| [`specs/06-RECURRING-AND-DEBTS.md`](./specs/06-RECURRING-AND-DEBTS.md) | bills, subscriptions, debts, mark paid, overdue |
| [`specs/07-BUDGETS.md`](./specs/07-BUDGETS.md) | overall and per-category budgets, periods, progress |
| [`specs/08-DASHBOARD.md`](./specs/08-DASHBOARD.md) | home screen content and quick actions |
| [`specs/09-ANALYSIS.md`](./specs/09-ANALYSIS.md) | charts via `react-native-chart-kit` |
| [`specs/10-SETTINGS.md`](./specs/10-SETTINGS.md) | profile, appearance, accounts, categories, app lock |
| [`specs/11-EXPORT.md`](./specs/11-EXPORT.md) | JSON backup and CSV export via share sheet |
| [`specs/12-ACCESSIBILITY-AND-TESTS.md`](./specs/12-ACCESSIBILITY-AND-TESTS.md) | cross-cutting a11y bar and testing policy |

## Process

| Doc | Read it when |
| --- | --- |
| [`DEVELOPMENT_PIPELINE.md`](./DEVELOPMENT_PIPELINE.md) | moving through Planning → Coding → Testing → Validation |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | deciding where code lives |
| [`MOCK_DATA.md`](./MOCK_DATA.md) | writing fixtures or swapping a repository |
| [`TESTING.md`](./TESTING.md) | writing Jest or Maestro tests |
| [`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md) | branching, PR-only commits to `dev`, merging |
| [`COMMIT_CONVENTION.md`](./COMMIT_CONVENTION.md) | writing a commit message |
| [`security/`](./security/) | any auth, storage, input, network, dependency, or privacy work |
| [`clean-code/`](./clean-code/) | writing or reviewing code |
