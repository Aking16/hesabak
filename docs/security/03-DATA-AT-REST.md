# 03 — Data at Rest

**Rule:** store the minimum, encrypt what matters, and delete it when it is no longer
needed.

A phone gets lost, borrowed, backed up, and imaged. Anything cached on disk is
readable by anyone with the device or a backup.

---

## Pick the right store

| Store | Encrypted | Use for |
| --- | --- | --- |
| Memory (`useState`, context) | — | session token, transient UI state |
| `expo-secure-store` | ✅ Keychain / Keystore | refresh token, PIN, sensitive flags |
| `AsyncStorage` | ❌ plain text | preferences, theme, non-sensitive cache |
| `expo-file-system` | ❌ plain text | downloaded assets, logs, exports |
| SQLite | ❌ unless encrypted | queryable local data — avoid for PII |

Neither `expo-secure-store` nor `expo-sqlite` is installed yet. When adding one, use
`pnpm expo install`, not `pnpm add`.

SecureStore limits values to roughly 2 KB per item on Android. Store tokens and small
flags there — not JSON blobs.

---

## What may be cached

| Data | Cache? | Where | TTL |
| --- | --- | --- | --- |
| Refresh token | ✅ | SecureStore | until sign-out |
| Access token | ❌ | memory | session |
| User profile | ✅ minimal | SecureStore | until sign-out |
| Transaction history | ⚠ only if offline support is a requirement | SQLite/AsyncStorage | 7 days |
| Password, OTP, CVV, full card PAN | ❌ never | — | — |
| Full account numbers | ❌ never | — | — |
| Analytics events | ✅ anonymised | AsyncStorage buffer | 24 h |

If a feature does not need to work offline, do not cache its data. Cache is a
liability with a maintenance cost.

---

## Delete on sign-out

Sign-out must leave no user data behind:

```ts
async function signOut() {
  await SecureStore.deleteItemAsync('refreshToken');
  await AsyncStorage.multiRemove(['profile', 'preferences:lastAccount']);
  queryClient.clear();               // if a query cache exists
  setSession(null);                  // in-memory
}
```

Checklist for the wipe:

- [ ] SecureStore keys
- [ ] AsyncStorage keys
- [ ] SQLite rows
- [ ] downloaded files and image cache
- [ ] in-memory context and module-level stores (the auth mock's `users` map included)
- [ ] pending background tasks / notifications scheduled for the user

A "delete account" flow deletes on the server first, then wipes locally, then routes
to sign-in. Store policy requires the in-app path to exist.

---

## Backups and screenshots

- iOS backs up the app container. Secrets in SecureStore are included in encrypted
  backups; AsyncStorage is included in plain backups. Another reason not to put PII
  in AsyncStorage.
- Android auto-backup is on unless disabled. For a finance app, set
  `android.allowBackup: false` in `app.json` (or scope the backup rules) so cached
  data does not travel to a new device.
- The app switcher snapshot can expose balances. Use `expo-screen-capture` to block
  screenshots on sensitive screens and blank the app-switcher preview.

---

## Files and exports

If a feature exports a CSV/PDF:

- write to the app's cache directory, never to a world-readable location
- delete the file after sharing (`Sharing.shareAsync` then `deleteAsync`)
- never include more fields than the user asked for
- never write to external storage without an explicit user action

---

## Verify

```bash
# unencrypted storage of sensitive keys
git grep -nE "AsyncStorage.*(token|password|otp|iban|card)"
# files written outside the sandbox
git grep -nE "FileSystem\.(writeAsStringAsync|create)"
# missing cleanup on sign-out
git grep -n "deleteItemAsync"
```

Manual check: sign in, use the app, sign out, then inspect the app container. No
user data should remain.

---

## Checklist

- [ ] Secrets in SecureStore, preferences in AsyncStorage, nothing sensitive on disk
- [ ] Sign-out wipes every store, cache, and scheduled task
- [ ] Account deletion path exists and wipes locally
- [ ] No passwords, OTPs, CVV, or full card numbers stored
- [ ] Android backup rules reviewed
- [ ] Sensitive screens block screenshots and app-switcher previews
- [ ] Export files are transient and deleted after sharing
