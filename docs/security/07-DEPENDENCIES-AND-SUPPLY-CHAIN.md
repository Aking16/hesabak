# 07 — Dependencies and Supply Chain

**Rule:** every dependency is code you ship, signed with your name. Add few, pin them,
and know why each one exists.

A React Native app bundles its dependencies into a binary that runs on a user's phone
with their permissions. A compromised package is a compromised app.

---

## Adding a dependency

1. **Ask if it is needed.** Expo already ships most of what this app needs. A 20-line
   helper is cheaper than a package.
2. **Check it exists and is the right one.** Typosquatting is common
   (`react-native-securestore` vs `expo-secure-store`).
3. **Read its reputation:** weekly downloads, last publish, open issues, maintainer
   count, whether it has native code.
4. **Check the licence** against the product's distribution model.
5. **Install the SDK-compatible version:**

```bash
pnpm expo install <package>
```

Never `pnpm add <package>` for an Expo-managed module — it resolves a version that
may not match SDK 58. Never `@latest`.

6. **One commit:** `📦 NEW: Add <package> for <purpose>`.
7. Run `pnpm exec expo-doctor` afterwards.

---

## Version policy

| Kind | Rule |
| --- | --- |
| Expo SDK modules | `pnpm expo install`, version fixed by the SDK |
| React / React Native | never bumped independently of the SDK |
| Everything else | exact or tight range, lockfile committed |
| Pre-release (`rc`, `beta`, `alpha`) | requires a written reason and a plan to exit |

This repo already carries pre-release and experimental packages:

- `nativewind@5.0.0-rc.2` and `react-native-css@4.0.0-rc.1`
- `@expo/ui@~58.2.0`

They are acceptable because the UI depends on them, but they must be tracked: a
breaking change in an RC is not a "patch" and can break the whole style layer.

`pnpm.overrides` pins `lightningcss` to `1.30.1`. Do not remove an override without
proving the transitive conflict is gone.

### Vetted for v1 (not yet installed)

| Package | Version | Verdict |
| --- | --- | --- |
| `react-native-chart-kit` | `7.0.4` exact | MIT; peers `react >=19.1 <20`, `react-native >=0.81 <1`, `react-native-svg >=15.12.1 <16` all satisfied (19.3.0 / 0.88.2 / 15.16.0); single transitive `paths-js@0.4.11` (pure JS); no native module, no build script, no CDN; Expo Go keeps working. |
| chart-kit agent skill | `chart-kit/react-native-chart-kit` | Markdown-only skill installed project-local and committed; review the diff before committing. |
| `@react-native-async-storage/async-storage` | SDK-bundled `2.2.0` | `pnpm expo install`; plaintext storage accepted per `03-DATA-AT-REST.md`. |
| `expo-sharing`, `expo-file-system` | SDK-bundled `~58.0.24`, `~58.0.18` | `pnpm expo install`; only for user-initiated export to cache + share sheet. |
| `expo-local-authentication` | SDK-managed | `pnpm expo install`; app lock only, no biometric data leaves the OS API. |

Rejected on vetting:

- `react-native-livechart` + Skia — native rebuild required, Expo Go stops
  working, no bar charts, no web; replaced by chart-kit (D28).
- `xlsx@0.18.5` — the only npm build is unpatched for known advisories; SheetJS
  moved distribution off npm and a CDN tarball is forbidden. CSV replaces
  `.xlsx` (D26).
- Third-party Jalali date-picker libraries — one shared component on
  `@expo/ui` plus our calendar module is enough.

---

## Lockfile

- `pnpm-lock.yaml` is committed and is the source of truth.
- `pnpm install --frozen-lockfile` in CI. A lockfile that changes in CI is a bug.
- Resolve lockfile conflicts by regenerating (`pnpm install`), never by hand-editing.
- Review lockfile diffs: a new transitive package is a new attack surface.

---

## Install scripts

`postinstall`/`prepare` scripts run arbitrary code at install time.

- pnpm 10 blocks dependency build scripts by default. Approve only what needs them,
  explicitly, in `pnpm-workspace.yaml` (`onlyBuiltDependencies`).
- Never approve a package you cannot name the reason for.
- A package that suddenly needs a build script after an update is a red flag: read the diff.

---

## Audit

```bash
pnpm audit                 # full tree
pnpm audit --prod          # what ships
pnpm why <package>         # who pulled it in
pnpm outdated              # available updates
pnpm exec expo-doctor      # SDK version mismatches
```

Policy:

- **Critical / high** in a shipped dependency: block the release, patch or remove.
- **Moderate**: fix in the current cycle, or document the acceptance with a reason.
- **Dev-only**: fix when convenient; it does not ship.

An audit that is never run is decoration. Run it in Phase 4.

---

## No remote code

Forbidden patterns:

```ts
eval(code);
new Function(code);
require(userProvidedUrl);
import(remoteUrl);
```

Also forbidden: fetching a JS bundle from anywhere except the Expo update service,
loading a script into a `WebView`, or executing a downloaded string.

Expo OTA updates are signed and verified. Do not disable that verification.

---

## No CDN assets in native code

Native code bundles its assets. There is no `<script src>` and no SRI to fall back on.
Do not add a runtime dependency on a third-party CDN for fonts, icons, or logic.

If a remote asset is unavoidable (an image), allowlist the host and validate the
response (see [`04-NETWORK-AND-API.md`](./04-NETWORK-AND-API.md)).

---

## Removing a dependency

1. `pnpm remove <package>`
2. Delete its config from `app.json`, `babel.config.js`, `metro.config.js`, and any config plugin.
3. Remove the permissions it added.
4. Run `pnpm exec expo-doctor` and rebuild. A stale config plugin fails at build time, not at test time.

Unused dependencies are pure risk. If nothing imports it, delete it.

---

## Verify

```bash
pnpm audit --prod
pnpm exec expo-doctor
git grep -nE "eval\(|new Function"
git grep -n "https://" -- "src/**" | Select-String -Pattern "\.js|\.css"
git ls-files pnpm-lock.yaml
```

---

## Checklist

- [ ] New package justified, vetted, and installed via `pnpm expo install`
- [ ] Version matches SDK 58
- [ ] Lockfile committed and unchanged by CI
- [ ] No unapproved install scripts
- [ ] `pnpm audit --prod` has no unresolved high/critical
- [ ] No `eval`, no remote code, no CDN logic
- [ ] Pre-release packages have a documented exit plan
- [ ] Removed packages left no config or permission behind
