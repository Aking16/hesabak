# 04 — Network and API

**Rule:** TLS only, authenticated every request, validated on the way in, and no
transport details leaking into the UI.

---

## Transport

- HTTPS everywhere, including staging. No cleartext exception in production.
- Android 9+ blocks cleartext by default; do not add `usesCleartextTraffic` to
  `app.json` for convenience.
- iOS App Transport Security is on by default; do not add arbitrary-loads exceptions
  to `infoPlist`.
- Certificate pinning is **not** configured. Adding it (`react-native-ssl-pinning` or
  a native config plugin) means you own the rotation process: a pin with no rotation
  plan bricks the app for every user. Do not add pinning without an ops owner.
- No `http://localhost` fallbacks that can ship. Gate them behind `__DEV__`.

```ts
// ✅ dev-only override
const BASE_URL = __DEV__
  ? (process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000')
  : 'https://api.hesabak.app';
```

---

## One client, one place

All requests go through a single module, e.g. `src/lib/api/client.ts`:

```ts
export async function request<T>(
  path: string,
  init: RequestInit & { schema: Schema<T> }
): Promise<Result<T>> {
  const token = await getAccessToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}`, ...init.headers },
  });
  if (res.status === 401) return { ok: false, error: 'unauthenticated' };
  if (!res.ok) return { ok: false, error: `http_${res.status}` };
  return parse(res, init.schema);   // validate before returning
}
```

Rules:

- Features never call `fetch` directly. They call their repository.
- Timeouts are explicit (`AbortSignal.timeout(10_000)`), not infinite.
- Retry only idempotent requests, with exponential backoff, capped at 2 retries.
- No retry on 4xx.
- Never retry a POST that may have side effects without an idempotency key.

---

## Request hygiene

| Don't | Do |
| --- | --- |
| `GET /users?email=a@b.c&token=…` | token in the `Authorization` header |
| PII in query strings (logged by proxies) | POST body |
| `console.log(body)` on failure | log status and a request id only |
| Sending the whole user object | send the fields the endpoint needs |
| Trusting `res.json()` shape | validate with a schema |
| Caching responses without `Cache-Control` awareness | honour headers or cache deliberately |

---

## Response validation

Every response is untrusted input. Parse, don't cast.

```ts
// ❌
const data = (await res.json()) as WalletSummary;

// ✅
const parsed = walletSummarySchema.safeParse(await res.json());
if (!parsed.success) return { ok: false, error: 'invalid_payload' };
return { ok: true, data: parsed.data };
```

A backend field changing type (`"12"` → `12`) must fail at the boundary, not inside
`Intl.NumberFormat` on the home screen.

---

## Errors the user sees

Map transport failures to user language, and keep the technical detail out:

| Condition | UI |
| --- | --- |
| offline | "No connection. Check your network." |
| timeout | "The server took too long. Try again." |
| 401 | sign out, route to login |
| 403 | "You don't have access to this." |
| 404 | "Not found." |
| 5xx | "Something went wrong on our side." |

Never render `res.status`, stack traces, endpoint paths, or raw error objects.

---

## Uploads and downloads

- Upload with `FormData` through the same client; validate size and MIME before upload.
- Never accept a server-provided URL and `fetch` it blindly — allowlist the host.
- Downloads go to the app cache directory and are deleted after use.
- Images: use `expo-image` with a size-limited variant, not the full-resolution original.

---

## Third-party services

- Keys are proxied by the backend (see [`01-SECRETS-AND-CONFIG.md`](./01-SECRETS-AND-CONFIG.md)).
- Analytics and crash SDKs receive no PII (see [`08-PRIVACY-AND-LOGGING.md`](./08-PRIVACY-AND-LOGGING.md)).
- Every SDK added increases the attack surface and the privacy disclosure list. Justify each one.

---

## Verify

```bash
# direct fetch outside the client
git grep -n "fetch(" -- "src/features/**" "src/app/**"
# cleartext URLs
git grep -nE "http://" -- "src/**" "app.json"
# unchecked casts of responses
git grep -nE "as (any|[A-Z][A-Za-z]+) *;?$" -- "src/lib/api/**"
# secrets in URLs
git grep -nE "\?(api_?key|token|secret)="
```

---

## Checklist

- [ ] HTTPS only in production, no cleartext exceptions
- [ ] All requests through one client with a timeout
- [ ] Auth header on every authenticated call
- [ ] Responses validated with a schema
- [ ] Bounded retries, idempotent only
- [ ] No PII in URLs or logs
- [ ] User-facing errors contain no transport detail
- [ ] Third-party keys proxied by the backend
- [ ] Pinning decision documented (currently: not enabled)
