# Spec 11 — Export and Backup

JSON full backup and CSV transaction export via the system share sheet. Branch:
`feature/settings-export` (part of step 10).

---

## Scope

### In scope

- **JSON full backup:** a single JSON document containing the complete
  `LedgerData` snapshot plus wrapper metadata, preserving everything needed to
  restore by hand or by a future import tool.
- **CSV transactions:** one row per transaction (including both transfer legs,
  adjustments, debt payments) for spreadsheet use; UTF-8 with BOM so Excel
  displays Persian text correctly; ASCII digits.
- **Delivery:** write file to app cache directory, open system share sheet
  (`expo-sharing` `shareAsync`), delete the temp file after sharing (success or
  failure) using `expo-file-system`.
- Entry: Settings → Export backup; user chooses "JSON backup (full)" or
  "CSV (transactions only)". No automatic or background export.
- Canonical values in exports: **Toman** integers and ASCII digits regardless of
  the in-app Rial display setting (display toggle is not applied to exported
  numbers); JSON includes `settings.currencyDisplay` so context is preserved.
- Export snapshot is read-only; never mutates ledger.
- Error handling: sharing unavailable → translated message; write failure →
  translated error; dismissed share sheet is not an error.

### Out of scope

- Import or restore UI (D17/D26).
- `.xlsx`/Excel writer; `xlsx` package is rejected (vulnerable npm version only).
- PDF/print export, chart images, tax reports.
- Cloud upload, email sending, clipboard copy.
- Scheduled/automatic backups.
- Encrypting the export file with a password.
- Selecting a custom field set or column mapping.

---

## User stories

- As a user, I want a complete machine-readable backup of my ledger I can save
  or send to myself before switching phones.
- As a user, I want a CSV I can open in Excel or Google Sheets to see my
  transactions.
- As a Persian user, I want the CSV to open with Persian text intact in Excel.

---

## Formats

### JSON

File name: `hesabak-backup-YYYYMMDD-HHmmss.json` (ASCII digits, local time).

```json
{
  "format": "hesabak-backup",
  "formatVersion": 1,
  "exportedAt": "2026-12-20T09:30:00.000Z",
  "appVersion": "1.0.0",
  "data": { "ledger": {}, "settings": {}, "accounts": [], "categories": [],
            "transactions": [], "recurringRules": [], "jobs": [],
            "hourLogs": [], "budgets": [] }
}
```

- `data` is the exact `LedgerData` shape (`schemaVersion` inside `ledger`).
- No derived values, no passwords/secrets (none exist on device), no device
  identifiers.
- UTF-8, no BOM; pretty-print with 2 spaces (human-readable backup). Persian
  text stored unescaped where JSON allows.

### CSV

File name: `hesabak-transactions-YYYYMMDD-HHmmss.csv` (ASCII digits).

Header (D39d, updated for debt split):

```
date,type,amount_toman,account,category,note,transfer_id,job_id,recurring_id,principal_toman,interest_toman
```

Columns:

| Column | Value |
| --- | --- |
| `date` | `YYYY-MM-DD` actual day (Gregorian ISO, calendar-neutral) |
| `type` | machine token: `expense`, `income`, `transfer_out`, `transfer_in`, `debt_payment`, `adjustment` |
| `amount_toman` | integer Toman: positive magnitude for expense/income/transfer; signed for adjustment; `principal + interest` for debt_payment |
| `account` | account name (literal as stored) |
| `category` | resolved category display name in current UI language (seeded translated; custom literal); empty when none |
| `note` | literal note; CSV-escaped (quotes doubled, fields with comma/quote/newline quoted) |
| `transfer_id` | shared transfer id or empty |
| `job_id` | job id or empty |
| `recurring_id` | recurring rule id or empty |
| `principal_toman` | debt_payment principal; empty otherwise |
| `interest_toman` | debt_payment interest; empty otherwise |

- Rows ordered date desc, then createdAt desc (same as app).
- UTF-8 **with BOM** (`\uFEFF` prefix) for Excel.
- Line ending `\n` or `\r\n` (documented constant; use `\r\n` for Excel
  compatibility).
- CSV injection safety: values beginning with `=`, `+`, `-`, `@` in
  `account`/`category`/`note` are prefixed with a single quote `'` so
  spreadsheets don't execute formulas (numeric columns are exempt).
- Both transfer legs exported; both debt principal/interest columns exported.

---

## Data touched

Pure serializers in `src/lib/finance/export/`:

```ts
buildBackupJson(data, meta: { exportedAt: string; appVersion: string }): string
buildTransactionsCsv(data, locale: Locale): string
```

Repository: none (read snapshot). File/share adapter in
`src/lib/export/share-file.ts` wrapping `expo-file-system` + `expo-sharing`
(platform module; tested with jest mocks + manual device pass).

- Cache directory paths: `FileSystem.cacheDirectory + filename` (SDK 58 API per
  docs; use current `expo-file-system` API at implementation).
- Write → `Sharing.isAvailableAsync()` → `Sharing.shareAsync(uri, { mimeType,
  UTI? })` → `finally` delete file if exists.
- Share sheet dismissed → resolve quietly.
- No external storage permissions.

---

## Screens / UI

- Settings → **Export backup** opens a small sheet/screen:
  - "JSON backup — complete ledger, restorable in the future"
  - "CSV transactions — opens in Excel/Sheets"
  - helper note: "Amounts are in Toman."
  - While generating/sharing: pending state disables actions.
  - Success/dismiss returns to settings; failure shows translated inline error.
- No import button.

---

## Rules and edge cases

- Empty ledger (onboarded, no transactions): JSON still valid with empty arrays;
  CSV still has header row only.
- Very large ledger: serializers synchronous string builders; acceptable for
  local scale; test with a few thousand transactions; share file maybe a few MB.
- File cleanup always runs in `finally`; if deletion fails, log-free ignore
  (cache cleared by OS).
- Repeated export taps prevented while pending.
- Locale switch: CSV category names resolved in current language (seeded
  categories translated) — documented; JSON keeps `nameKey`/`name` raw.
- Rial display toggle does not affect exports.
- CSV fields containing commas, quotes, newlines, Persian digits, ZWNJ,
  leading `=+-@` handled by escaper/formula guard.
- File names never contain user text (no path traversal); fixed ASCII pattern.

---

## Acceptance criteria

- **AC-1** *(unit)* — `buildBackupJson` output parses to the wrapper shape
  (`format`, `formatVersion: 1`, `exportedAt`, `appVersion`, `data`) and `data`
  deep-equals the input `LedgerData`; contains no derived fields or secrets.
- **AC-2** *(unit)* — `buildTransactionsCsv` emits header + one row per
  transaction ordered date desc/createdAt desc with the documented columns,
  types, and amounts (debt payment amounts = principal + interest with both
  split columns filled; adjustment signed; transfer legs both present).
- **AC-3** *(unit)* — CSV quoting, BOM, `\r\n`, and formula-injection prefixing
  are correct for notes/names containing `, " \n = + - @` and Persian/ZWNJ text.
- **AC-4** *(unit)* — Exports always use canonical Toman and ASCII digits
  regardless of `currencyDisplay: rial` or locale; JSON preserves raw
  `nameKey`/`name`; CSV resolves category display names in the passed locale.
- **AC-5** *(unit)* — Empty ledger produces valid JSON with empty arrays and a
  header-only CSV.
- **AC-6** *(unit, mocked platform modules)* — Export writes to cache, opens
  share sheet with correct MIME types (`application/json`, `text/csv`), deletes
  the temp file on success, cancellation, and write/share failure; share
  unavailable surfaces a translated error; pending state prevents duplicate
  runs.
- **AC-7** *(component)* — Settings export entry presents both options and
  helper note (Toman), translated and accessible in both languages and themes.
- **AC-8** *(manual)* — Share sheet opens on iOS and Android dev build with a
  JSON and a CSV; CSV opens in Excel/Sheets with Persian text intact; temp files
  are gone from cache afterwards.

---

## Mock fields consumed

Serializers take the real `LedgerData`; fixtures: rich mixed ledger (all
transaction types, both transfer legs, debt payments with principal/interest,
adjustments, long Persian notes, formula-leading note `=SUM(A1)`), empty ledger,
large ledger fixture (~1,000 transactions for sanity). No new mocked backend
fields.

---

## Edge cases

- Note containing only quotes/newlines; note with leading `-` (e.g. `-test`).
- Zero transactions.
- Transaction with null category, archived category (resolved name still
  present), archived account name still literal.
- Currency display Rial enabled during export (must remain Toman).
- Time of export crossing midnight/month boundary (uses snapshot at call).
- Share sheet unavailable (simulator/emulator) → error message.
- File write failure (disk full) → error message, no share call.
- Concurrent double-tap.
- App version undefined → fallback `'1.0.0'`.

---

## Security notes

- `03-DATA-AT-REST.md` — exports are **deliberately user-initiated unencrypted
  files** containing all financial data: write only to app cache, share only
  through the OS share sheet chosen by the user, delete immediately after; never
  write to external storage, never log content; document residual risk that a
  shared file leaves the app's control.
- `08-PRIVACY-AND-LOGGING.md` — never log CSV/JSON content or file paths with
  personal data.
- `07-DEPENDENCIES-AND-SUPPLY-CHAIN.md` — only `expo-sharing` and
  `expo-file-system` added (no xlsx, no CDN).

## Test mapping

- serializer unit tests standalone: AC-1..AC-5.
- share adapter tests with mocked `expo-sharing`/`expo-file-system`: AC-6.
- export UI component: AC-7.
- manual device: AC-8.

---

## Tasks

- [ ] Pure `buildBackupJson` + `buildTransactionsCsv` with tests (AC-1..5).
- [ ] Install `expo-sharing`, `expo-file-system` (`pnpm expo install`).
- [ ] Share adapter: write cache, share, cleanup, error mapping; tests (AC-6).
- [ ] Settings export sheet/actions + pending/error states (AC-7).
- [ ] Translation keys; manual device pass (AC-8).
- [ ] Update `security/03-DATA-AT-REST.md` if implementation reveals new file
      paths/flows.

## References

- [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
  (D05, D17, D23, D26, D39d), [`security/03-DATA-AT-REST.md`](../security/03-DATA-AT-REST.md),
  `specs/10-SETTINGS.md`.
