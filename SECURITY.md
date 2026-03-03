# Security Documentation

## Overview

Security Task Manager is a REST API built as a portfolio project to demonstrate
security-first development practices. Every decision documented here was implemented,
tested, and deliberately chosen.

This is not a production system — known limitations are documented honestly at the end.

---

## Threat Model

Before writing code, I identified the most common threats for an API that handles
user credentials and private data:

| Threat | Control Implemented |
|---|---|
| Brute-force on login | Rate limiting (10 req / 15 min) |
| Weak passwords | Validation regex on register |
| Plain text password storage | bcrypt with 12 salt rounds |
| Stolen JWT token | Short expiry (1h) |
| Accessing other users data | user_id filter on every query (IDOR prevention) |
| Script injection in inputs | HTML sanitization middleware |
| SQL Injection | Prepared statements via better-sqlite3 |
| Sensitive HTTP headers | Helmet.js applied globally |
| Secrets in source code | Environment variables + .gitignore |

---

## Authentication

### Password Storage
Passwords are hashed with **bcrypt at 12 salt rounds** before storage.
Plain text passwords are never saved, logged, or transmitted.

**Why bcrypt and not SHA256?**
bcrypt is intentionally slow and automatically salted. This makes brute-force
and rainbow table attacks computationally expensive even if the database is leaked.

### Password Policy
Enforced at registration:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

Tested with curl — weak passwords are rejected before reaching the database.

### JWT Tokens
- Expire in **1 hour** to limit damage from token theft
- Payload contains only `id` and `username` — no sensitive data
- Secret stored in `.env`, never hardcoded
- Invalid or expired tokens return 401 with distinct error messages

---

## Authorization

### Per-User Data Isolation (IDOR Prevention)
Every query that reads or modifies tasks includes `user_id` as a condition:
```sql
SELECT * FROM tasks WHERE id = ? AND user_id = ?
DELETE FROM tasks WHERE id = ? AND user_id = ?
```

This means a user cannot read, edit, or delete another user's tasks
even if they know the task ID. Tested manually by attempting cross-user access.

---

## Input Validation & Sanitization

### Validation (express-validator)
Applied before every controller via route middleware:
- Username: alphanumeric + underscore, 3–30 characters
- Email: format validation + normalization
- Task title: max 100 characters, required
- Task description: max 500 characters, optional
- Priority: restricted to `low`, `medium`, `high`
- Status: restricted to `pending`, `in_progress`, `done`

### HTML Sanitization (custom middleware)
A custom `sanitizeInputs` middleware strips HTML tags from text fields
before data reaches the controller.

**Discovered limitation during testing:**
The regex `/(<[^>]*>)/g` removes HTML tags but preserves their content.
Input `<script>alert(1)</script>text` becomes `alert(1)text`, not `text`.

This was identified during manual testing and documented here rather than hidden.
A production system would use a dedicated library like DOMPurify.

---

## Rate Limiting

| Endpoint | Limit | Purpose |
|---|---|---|
| POST /api/auth/register | 10 req / 15 min | Prevent account enumeration |
| POST /api/auth/login | 10 req / 15 min | Prevent brute-force |
| All /api/tasks/* | 100 req / 15 min | General abuse prevention |

**Observed during testing:** concurrent requests may trigger the limit
slightly before the configured threshold due to request timing.
This is expected behavior in a single-instance setup without a shared store.

---

## HTTP Security Headers

Helmet.js is applied globally and configures:
- `X-Content-Type-Options: nosniff` — prevents MIME sniffing
- `X-Frame-Options: DENY` — prevents clickjacking
- `Strict-Transport-Security` — enforces HTTPS (relevant in production)
- `Content-Security-Policy` — restricts resource loading

---

## Environment Variables

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Token signing key |
| `JWT_EXPIRES_IN` | Token lifetime |
| `PORT` | Server port |

- `.env` is excluded from version control via `.gitignore`
- `.env.example` documents required variables without real values
- No secrets appear anywhere in the codebase

---

## Known Limitations

These are honest assessments, not oversights:

- **No HTTPS** — requires a reverse proxy (nginx + Let's Encrypt) in production
- **No JWT blacklist** — logged out tokens stay valid until expiry
- **No refresh tokens** — users must re-login after 1 hour
- **Rate limiter uses memory store** — resets on server restart, doesn't work across multiple instances
- **No audit log** — user actions are not recorded

---

## What I Would Add in Production

- HTTPS via nginx + Let's Encrypt
- Redis-backed rate limiting (persists across restarts)
- JWT refresh token rotation
- Account lockout after N failed attempts with email notification
- Audit log table tracking all write operations
- Automated security tests (OWASP ZAP or similar)