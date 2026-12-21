# Git Workflow

Branch model: **`main` is release-only. `dev` is integration. Everything else is a
short-lived branch.**

Commit message format is defined in [`COMMIT_CONVENTION.md`](./COMMIT_CONVENTION.md)
and is not repeated here. Read it before committing.

> **Hard rule for humans and agents:** never commit directly to `dev` or `main`.
> Every change — feature, bug fix, test-only, documentation, chore, or follow-up
> requested after a task is "done" — goes on its own short-lived branch created
> from up-to-date `dev`, and reaches `dev` only through a pull request. Do not
> finish a task by committing on `dev`. If a commit lands on local `dev` before
> it is pushed, move it to a branch and reset local `dev` to `origin/dev`:

```bash
git switch -c feature/<slug>
git switch dev
git reset --hard origin/dev
git switch feature/<slug>
git push -u origin feature/<slug>
```

Never force-push `dev` to rewrite shared history; if a commit was already pushed
to `dev`, coordinate with the maintainer and revert it through a PR.

---

## Branch model

```
main        ●──────────────●────────────●        (release only, protected)
             \            /            /
dev           ●──●──●──●──●──●──●──●──●          (integration, protected)
               \   /      \   /
feature/x       ●─●        ●─●                   (short-lived, one feature)
```

| Branch | Purpose | Who may push | Merge target |
| --- | --- | --- | --- |
| `main` | shippable releases, tagged | nobody directly — merge from `dev` only | — |
| `dev` | integration of finished features | via PR only; no direct commits or pushes | `main` on approval |
| `feature/<slug>` | one feature | author | `dev` |
| `fix/<slug>` | one bug fix | author | `dev` |
| `test/<slug>` | test-only work | author | `dev` |
| `docs/<slug>` | documentation only | author | `dev` |
| `chore/<slug>` | tooling, config, deps | author | `dev` |
| `release/<version>` | release preparation | maintainer | `main` |

Slug rules: lowercase, kebab-case, 2–4 words, describes the outcome not the file.
`feature/wallet-summary`, not `feature/update-files`.

---

## Bootstrap (one time)

`main` currently has **zero commits**. `dev` exists as an unborn branch and no files
are committed yet. Run this once:

```bash
# on main
git add -A
git commit -m "📦 NEW: Initialize Expo app shell"

git switch -c dev
git push -u origin main
git push -u origin dev
```

Then protect both branches on the remote (Settings → Branches):

- `main`: no direct pushes, no force pushes, require PR, require green checks.
- `dev`: no force pushes, require PR.

Until protection exists, the rules are enforced by discipline. Do not rely on that
for long.

---

## Daily loop

```bash
# 1. start from an up-to-date dev
git switch dev
git pull --ff-only
git switch -c feature/<slug>

# 2. commit in small, single-concern units
git add src/features/wallet/types.ts
git commit -m "📦 NEW: Add wallet domain types"

# 3. keep the branch current (rebase, never merge dev into the feature)
git fetch origin
git rebase origin/dev

# 4. push the feature branch
git push -u origin feature/<slug>

# 5. open a PR into dev
```

Rebase daily, or before every push once the branch is older than a day. A feature
branch that lives longer than ~3 days is too big — split it.

---

## Commits

Format, prefixes, and header limits: [`COMMIT_CONVENTION.md`](./COMMIT_CONVENTION.md).

Additional rules enforced by this pipeline:

- **One concern per commit.** Schema, mock, repository, UI, tests — separate commits. This is what makes review and revert possible.
- **Commit compiles.** Every commit on a feature branch should pass `pnpm lint`. Do not leave a branch in a broken state overnight.
- **Imperative, capitalised, no trailing period** after the prefix.
- **Header under 72 characters.**
- **No secrets, ever.** Not in a commit, not in history, not in a stash.
- **No generated or binary noise:** `node_modules/`, `.expo/`, `coverage/`, `test-results/`, `.maestro/screenshots/`, `*.tsbuildinfo`, `.env*`.

Amending your own unpushed commit is fine:

```bash
git commit --amend --no-edit
git push --force-with-lease    # only on your own feature branch
```

`--force-with-lease`, never bare `--force`. Never on `dev` or `main`.

---

## Merging into `dev`

All merges into `dev` happen through a **GitHub pull request** from a
short-lived branch. `dev` receives changes only through PR merges; never merge
locally and push directly to `dev`.

1. Push the short-lived branch and open a PR targeting `dev` (never `main`).
2. Wait for review and required checks.
3. Merge using **Create a merge commit** — not squash, not rebase:

```bash
gh pr merge <number> --merge --delete-branch
```

Why not squash: the convention requires granular commits (`📦 NEW:` types, then
`📦 NEW:` mock, then `🤖 TEST:` tests). Squashing destroys that history and makes
`git revert` and `git bisect` useless.

Delete the branch after merge (GitHub can do this automatically on merge):

```bash
git fetch --prune
git branch -d feature/<slug>
git push origin --delete feature/<slug>
```

---

## Merging `dev` into `main`

Only with **explicit programmer approval**. Never on your own initiative.

```bash
git switch main
git pull --ff-only
git merge --no-ff dev
git tag -a v1.1.0 -m "Release 1.1.0"
git push origin main --follow-tags
```

Then bump `version` in `package.json` and `app.json` in a `🚀 RELEASE:` commit.

Hotfix path: branch `fix/<slug>` from `main`, merge into `main`, tag, then merge
`main` back into `dev` so the fix is not lost.

---

## Pull requests

A PR is ready to open only after the Phase 4 gate passes
(see [`DEVELOPMENT_PIPELINE.md`](./DEVELOPMENT_PIPELINE.md)).

PR description template:

```markdown
## What
One sentence.

## Acceptance criteria
- [ ] AC-1 … (test name or manual step)
- [ ] AC-2 …

## Verification
- [ ] pnpm typecheck
- [ ] pnpm lint
- [ ] pnpm test
- [ ] Maestro critical flow
- [ ] Device pass: iOS / Android / web
- [ ] Security checklist
- [ ] Clean-code checklist

## Risk
Migrations, breaking changes, or "none".
```

Reviewer rules:

- Author does not self-approve.
- Reviewer checks the diff against the spec, not against personal taste.
- Review comments are actionable: location, problem, fix.
- A PR over ~400 changed lines is split, not reviewed.

---

## Conflicts

```bash
git fetch origin
git rebase origin/dev
# resolve, then
git add <file>
git rebase --continue
```

- Resolve by understanding both sides. Never "accept theirs" wholesale.
- `pnpm.lock` conflicts: regenerate with `pnpm install` and commit the result.
- After resolving, re-run `pnpm typecheck` and `pnpm test` before pushing.

---

## Hygiene

```bash
git status                 # before every commit
git diff --staged          # read what you are about to commit
git log --oneline -10      # confirm the history reads well
```

Forbidden in a commit:

| Path | Reason |
| --- | --- |
| `.env`, `.env*.local` | secrets |
| `*.db`, `*.sqlite*` | local data |
| `coverage/`, `test-results/`, `.maestro/screenshots/` | generated |
| `dist/`, `web-build/`, `.expo/` | build output |
| `/ios`, `/android` | Continuous Native Generation — configure via `app.json` |
| `*.jks`, `*.p8`, `*.p12`, `*.mobileprovision`, `*.key` | signing material |

If a secret is committed: rotate it immediately. Removing it from the working tree
does not remove it from history, and history is public the moment it is pushed.

---

## Checklist

- [ ] Branch created from up-to-date `dev`, named `feature|fix|test|docs|chore/<slug>`
- [ ] Commits are single-concern and follow the convention
- [ ] Branch rebased on `dev` and pushed to the remote
- [ ] No commits made directly on `dev` or `main`
- [ ] PR targets `dev`, never `main`
- [ ] `main` untouched without approval
- [ ] No secrets, no generated files, no native folders
- [ ] Branch deleted after merge
