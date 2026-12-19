# 08 — Privacy and Logging

**Rule:** collect what the feature needs, log what you would be comfortable publishing,
and be able to delete it.

This is a finance app. Balances, transaction titles, account numbers, and phone
numbers are personal data, and some of it is financial data.

---

## Data inventory

Before a feature ships, list what it collects:

| Question | Answer in the spec |
| --- | --- |
| What personal data does it read? | name, email, phone, IBAN, amounts… |
| Where is it stored? | memory / SecureStore / AsyncStorage / server |
| How long is it kept? | session / 7 days / until deletion |
| Who receives it? | backend, analytics, crash reporter |
| Is it required or optional? | and what breaks if it is absent |

No inventory entry, no feature.

---

## Logging

Logs end up in device logs, crash reports, and support tickets.

```ts
// ❌
console.log('signIn', { email, password });
console.log('txn', transaction);

// ✅
console.log('[auth] signIn failed', { reason: 'invalid_credentials' });
```

Never log:

- passwords, OTPs, tokens, refresh tokens
- full card numbers, CVV, IBAN
- email, phone, national id
- transaction titles or amounts
- full API responses
- device identifiers

Prefer a request id, an error code, and a coarse category. That is enough to debug.

Production builds strip `console.*` (see
[`06-PLATFORM-HARDENING.md`](./06-PLATFORM-HARDENING.md)) — but code that logs a
secret is still wrong, because it also logs in development and in preview builds.

---

## Crash and error reporting

No crash reporter is installed. When one is added:

- Disable default PII collection (Sentry `sendDefaultPii: false`).
- Scrub request bodies and headers before sending.
- Never attach the navigation breadcrumb trail with route params containing ids.
- Set a retention window and document it.
- Keep crash reporting out of the "consent required" bucket only if it carries no PII;
  otherwise gate it.

A crash report with a token in a header is a credential leak to a third party.

---

## Analytics

- Ask before tracking. A consent screen is required for non-essential analytics in
  most jurisdictions, and the App Store asks about tracking explicitly.
- Send events, not payloads: `transaction_created`, not the amount and title.
- Hash or drop identifiers. A stable device id is personal data.
- Respect "do not track" / opt-out by not initialising the SDK at all.
- Document each event and its fields in the feature spec.

---

## Data retention

| Data | Retention |
| --- | --- |
| Session tokens | until sign-out or expiry |
| Cached feature data | 7 days max, or the offline requirement |
| Analytics buffer | 24 h on device |
| Crash reports | vendor policy, documented |
| Server-side account data | product policy, stated in the privacy page |

Retention is a decision, not an accident. "We never delete it" is a liability.

---

## User rights

Ship these paths, not just the policy text:

- **Export** — the user can get their data in a portable format.
- **Delete account** — removes server data, then wipes the device (see
  [`03-DATA-AT-REST.md`](./03-DATA-AT-REST.md)).
- **Access** — a screen that shows what is stored about them.

App Store review rejects apps without an in-app account deletion path when accounts
can be created in the app.

---

## Screenshots and support

- Bug reports must not require sending real balances. Provide a demo account.
- If the app has a "share screenshot" feature, warn when the screen contains financial
  data, or mask it.
- Do not attach screenshots to crash reports automatically.

---

## Platform disclosures

- **iOS privacy manifest** (`PrivacyInfo.xcprivacy`): required for App Store
  submission. Expo SDK modules ship theirs; third-party SDKs must provide one. Missing
  manifests are a common rejection cause.
- **Android data safety form**: must match the inventory above.
- **Tracking permission** (`NSUserTrackingUsageDescription`): only if tracking is
  actually used, and only after consent.

---

## Verify

```bash
# secrets and PII in logs
git grep -nE "console\.(log|info|debug|warn)\(.*(email|password|token|amount|iban|phone)"
# payload logging
git grep -nE "console\.(log|info|debug)\(.*(res|response|body|json)"
# PII in analytics calls
git grep -nE "(track|logEvent|capture)\(.*(email|phone|amount|iban)"
```

Manual: run the app, watch the console, and confirm no user data appears.

---

## Checklist

- [ ] Data inventory written in the feature README
- [ ] No secrets or PII in logs
- [ ] Crash reporter PII collection disabled and scrubbed
- [ ] Analytics consent gated, events carry no payloads
- [ ] Retention documented per data type
- [ ] Export and account-deletion paths exist
- [ ] Privacy manifest and data-safety form match reality
- [ ] Demo account available for support and screenshots
