---
title: "Reauthentication API"
description: "Dedicated high-security identity confirmation API (/api/reauth/* and /reauth) with configurable ttl, password/passkey/TOTP/email verification, and Ed25519 reauth+jwt proofs."
---

The **Reauthentication API** lets any JoeAuth-connected app require fresh proof of identity before sensitive actions—such as generating or rotating credentials, changing security settings, or approving high-risk operations—without building custom password prompts or reusing normal login redirects.

Instead of asking users for their JoeAuth password inside your app, you redirect them to JoeAuth's dedicated **`/reauth`** confirmation page.

---

## Key Features

- **Dedicated UI (`/reauth`):** Styled alongside JoeAuth's 2FA screen, showing your app name/logo, optional `purpose` banner, and the locked user identity.
- **Multiple verification methods:**
  - **Password** (always available — verified directly by JoeAuth)
  - **Passkey (WebAuthn)** (when registered on the account)
  - **Authenticator app (TOTP)** (when enabled)
  - **Email 6-digit code** (when email 2FA is enabled)
- **Configurable `ttl`:** Accept a recent authentication or force fresh verification:
  - `0` *(default)* — **Always reauthenticate** (never skips `/reauth`).
  - `1` to `604800` — Accept the user's existing session if `now - session.auth_time <= ttl` (fast-path redirect with `satisfied_by_ttl: true`).
  - **Hard cap:** `604800` seconds (7 days). Any negative, non-integer, or larger value returns `400 INVALID_TTL`.
- **Fresh `auth_time` tracking:** Every successful interactive verification updates `sessions.auth_time`, so subsequent calls with `ttl > 0` recognize the confirmation.
- **Token-confusion protection:** Returns a short-lived Ed25519 JWT with header `typ: "reauth+jwt"` and claim `token_type: "reauth"`. Standard OAuth endpoints (`/api/oauth/userinfo`) explicitly reject `reauth+jwt`.

---

## Caller Authentication Modes

| Caller Type | Authentication on `/api/reauth/request` & `/api/reauth/verify-code` | `redirect_uri` Policy |
| :--- | :--- | :--- |
| **Confidential OAuth App** | `Authorization: Basic base64(client_id:client_secret)` or `X-Client-Id` / `X-Client-Secret` | Must match an entry in the app's registered `redirect_uris` |
| **Public OAuth App (SPA / Mobile / CLI)** | `client_id` + PKCE `code_challenge` (`S256`) on request, `code_verifier` on verify | Must match an entry in the app's registered `redirect_uris` |
| **First-Party Internal Bridge** | `X-Joe-Bridge-Secret` matching `INTERNAL_BRIDGE_SECRET` | Must match `TRUSTED_RETURN_ORIGINS` |

---

## Flow Overview

1. Your backend calls **`POST /api/reauth/request`** with `redirect_uri`, optional `ttl`, `state`, `purpose`, and `user_id`.
2. Redirect the user's browser to the returned **`reauth_url`** (`https://auth.joe-univer.se/reauth?request_id=...`).
3. If `ttl > 0` and the user's session is fresh, JoeAuth immediately redirects back with `?reauth_code=...&state=...`. Otherwise, JoeAuth renders `/reauth` until the user verifies (or clicks Cancel, returning `?error=access_denied&state=...`).
4. Your backend exchanges the single-use `reauth_code` via **`POST /api/reauth/verify-code`** to receive verified user claims and a signed `reauth+jwt` proof.

---

## Discovery Metadata

`GET /.well-known/openid-configuration` advertises:

```json
{
  "reauth_request_endpoint": "https://auth.joe-univer.se/api/reauth/request",
  "reauth_endpoint": "https://auth.joe-univer.se/reauth",
  "reauth_verify_endpoint": "https://auth.joe-univer.se/api/reauth/verify-code"
}
```

---

## Endpoints

### `POST /api/reauth/request`

Creates a short-lived reauthentication request (valid for **5 minutes**).

**Request JSON:**

```json
{
  "redirect_uri": "https://app.example.com/settings/security",
  "state": "opaque-csrf-token",
  "ttl": 900,
  "purpose": "Rotate API credentials",
  "user_id": "usr_123",
  "app_name": "Example App",
  "code_challenge": "...",
  "code_challenge_method": "S256"
}
```

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `redirect_uri` | `string` | Yes | Exact callback URL (must be registered or in `TRUSTED_RETURN_ORIGINS`). |
| `ttl` | `integer` | No | Max accepted seconds since last auth (`0` = always reauth, max `604800` / 7 days). Default: `0`. |
| `state` | `string` | No | Opaque CSRF value echoed back on redirect (max 512 chars). |
| `purpose` | `string` | No | Short explanation displayed on `/reauth` (max 160 chars). |
| `user_id` | `string` | No | Lock verification to a specific JoeAuth user ID. |
| `app_name` | `string` | No | Display name override (first-party internal bridge only, max 80 chars). |
| `code_challenge` | `string` | Public apps | PKCE `S256` challenge (required for public OAuth apps). |
| `code_challenge_method` | `string` | Public apps | Must be `"S256"`. |

**Response (`201 Created`):**

```json
{
  "ok": true,
  "data": {
    "request_id": "rauth_...",
    "reauth_url": "https://auth.joe-univer.se/reauth?request_id=rauth_...",
    "ttl": 900,
    "expires_in": 300
  }
}
```

---

### `GET /reauth?request_id=<id>`

Browser endpoint rendered by JoeAuth.

- **Not signed in (or wrong account):** Redirects to `/login?mode=add&return_to=/reauth?request_id=...`.
- **Fresh session (`ttl > 0 && now - auth_time <= ttl`):** Consumes the request and redirects to `redirect_uri?reauth_code=rac_...&state=...`.
- **Otherwise:** Renders the dedicated confirmation UI with Password, plus Passkey / TOTP / Email Code tabs if configured.
- **Cancel:** Redirects to `redirect_uri?error=access_denied&state=...`.
- **Brute-force protection:** Locks and invalidates the request after **5 failed attempts** (`429 REAUTH_LOCKED`).

---

### `POST /api/reauth/verify-code`

Atomically consumes a single-use `reauth_code` (valid for **2 minutes**) and returns the verified result plus a signed `reauth+jwt` (valid for **5 minutes**).

**Request JSON:**

```json
{
  "code": "rac_...",
  "redirect_uri": "https://app.example.com/settings/security",
  "code_verifier": "..."
}
```

**Response (`200 OK`):**

```json
{
  "ok": true,
  "data": {
    "verified": true,
    "user_id": "usr_123",
    "joe_email": "alice@joe-univer.se",
    "email": "alice@joe-univer.se",
    "auth_time": 1798260000,
    "reauth_time": 1798260000,
    "method": "password",
    "satisfied_by_ttl": false,
    "ttl": 0,
    "purpose": "Rotate API credentials",
    "reauth_token": "eyJhbGciOiJFZERTQSIsInR5cCI6InJlYXV0aCtqd3Qi..."
  }
}
```

Possible `method` values: `"password"`, `"passkey"`, `"totp"`, `"email"`, `"session_ttl"`.

---

## `reauth+jwt` Claims

Signed with JoeAuth's primary Ed25519 key (`/.well-known/jwks.json`):

```json
{
  "iss": "https://auth.joe-univer.se",
  "sub": "usr_123",
  "aud": "ja_your_client_id",
  "joe_email": "alice@joe-univer.se",
  "email": "alice@joe-univer.se",
  "auth_time": 1798260000,
  "reauth_time": 1798260000,
  "amr": ["password"],
  "satisfied_by_ttl": false,
  "ttl": 0,
  "purpose": "Rotate API credentials",
  "token_type": "reauth",
  "iat": 1798260000,
  "exp": 1798260300,
  "jti": "reauth_..."
}
```

Always verify `header.typ === "reauth+jwt"` and `payload.token_type === "reauth"` when validating the JWT independently.

---

## Error Codes

| HTTP | Code | Meaning |
| :--- | :--- | :--- |
| `400` | `INVALID_TTL` | `ttl` is not an integer between `0` and `604800`. |
| `400` | `INVALID_REDIRECT_URI` | `redirect_uri` is missing or not allowed for this caller. |
| `400` | `PKCE_REQUIRED` | Public client omitted `code_challenge` (`S256`) or `code_verifier`. |
| `400` | `INVALID_CODE` | `reauth_code` is invalid, expired, or already consumed. |
| `400` | `INVALID_VERIFIER` | PKCE `code_verifier` did not match `code_challenge`. |
| `401` | `INVALID_CLIENT` | Missing or invalid client credentials / bridge secret. |
| `401` | `INVALID_REAUTH` | Wrong password, TOTP code, email code, or passkey assertion. |
| `403` | `INVALID_GRANT` | `reauth_code` belongs to a different caller or `redirect_uri`. |
| `429` | `REAUTH_LOCKED` | Too many failed attempts on `/reauth`; start a new request. |

---

## TypeScript Example (Confidential App / Cloudflare Worker)

```ts
// 1. Start reauthentication (force fresh password/2FA check with ttl: 0)
const startRes = await fetch('https://auth.joe-univer.se/api/reauth/request', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Basic ${btoa(`${CLIENT_ID}:${CLIENT_SECRET}`)}`,
  },
  body: JSON.stringify({
    redirect_uri: 'https://app.example.com/settings/security',
    state: crypto.randomUUID(),
    ttl: 0, // or 900 for 15 minutes (max 604800 = 7 days)
    purpose: 'Rotate API key',
    user_id: currentUserId,
  }),
});
const { data } = await startRes.json();
// Redirect browser to data.reauth_url

// 2. On callback (?reauth_code=...&state=...), verify state then exchange the code
const verifyRes = await fetch('https://auth.joe-univer.se/api/reauth/verify-code', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Basic ${btoa(`${CLIENT_ID}:${CLIENT_SECRET}`)}`,
  },
  body: JSON.stringify({
    code: reauthCode,
    redirect_uri: 'https://app.example.com/settings/security',
  }),
});
const result = await verifyRes.json();
if (!result.ok || !result.data.verified) {
  return new Response('Reauthentication failed', { status: 401 });
}
// Proceed with the sensitive action for result.data.user_id
```
