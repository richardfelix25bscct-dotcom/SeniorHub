# SeniorHub API

Modular FastAPI authentication and account API. PostgreSQL is the required database.
The Expo app is a public client: signing keys and database credentials belong only in
the backend environment.

## Local setup

Prerequisites: Python 3.12+ and PostgreSQL.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
Copy-Item .env.example .env
```

Edit `.env` with a local PostgreSQL connection and a newly generated signing key:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Put that output in `JWT_SECRET_KEY`. Never commit `.env` or paste that key into mobile
configuration. Create the `seniorhub` PostgreSQL database, then run:

```powershell
alembic upgrade head
uvicorn app.main:app --reload
```

Development API docs are available at `http://localhost:8000/docs`. They are disabled
when `ENVIRONMENT=production`.

## Modules and data model

- `app/api/routes/` - auth, profile, and caregiver-link endpoints
- `app/core/` - settings, password hashing, and JWT validation
- `app/db/` - async SQLAlchemy engine and session dependency
- `app/models/` - SQLAlchemy tables and relationships
- `app/schemas/` - validated request and response contracts
- `migrations/` - Alembic schema history

Tables:

- `users`: normalized unique email, Argon2id password hash, active state, timestamps
- `roles` and `user_roles`: many-to-many role assignment
- `auth_sessions`: refresh-token hash, expiry and revocation state, owned by a user
- `caregiver_relationships`: senior/caregiver foreign keys, pending/approved/revoked
  status, pair uniqueness, and self-link prevention
- `login_rate_limits`: HMAC-fingerprinted login identifiers and database-backed limits

Public registration accepts only `senior` or `caregiver`. Admins are not self-assignable;
provision them on the server with:

```powershell
python -m app.cli create-admin --email admin@example.org --full-name "SeniorHub Admin"
```

The command prompts for the password without echoing it and refuses to change the role
of an existing account.

## API

All endpoints are under `/api/v1`:

- `POST /auth/register` - create a senior or caregiver account
- `POST /auth/login` - authenticate; errors do not distinguish unknown email from bad password
- `POST /auth/refresh` - rotate a refresh token; replay of an old signed token revokes its session
- `POST /auth/logout` - revoke the refresh session
- `GET /users/me` - return the authenticated caller's profile
- `GET /caregiver-links` - list relationships involving the authenticated caller only
- `POST /caregiver-links` - caregiver requests a link to a senior account
- `PATCH /caregiver-links/{id}/approve` - only the linked senior can approve
- `PATCH /caregiver-links/{id}/revoke` - either participant can revoke

Protected endpoints require an `Authorization: Bearer <access-token>` header. Role
checks read current database assignments, not client-supplied role claims. Resource
queries check ownership before returning or changing caregiver relationships.

## Mobile secret boundary

The mobile app may contain only the public API base URL (for example
`EXPO_PUBLIC_API_BASE_URL`). `JWT_SECRET_KEY`, `DATABASE_URL`, signing credentials,
email/SMS provider keys, and privileged admin credentials must stay in the backend's
environment or managed secret store. Never use an `EXPO_PUBLIC_` variable for a secret.
Store returned access/refresh tokens in the platform secure credential store, not in
source code or a public app bundle.

## Deployment requirements

- Use HTTPS and a managed secret store; rotate `JWT_SECRET_KEY` only with a planned
  session invalidation.
- Set exact `TRUSTED_HOSTS` and browser `CORS_ORIGINS`; do not use wildcard origins.
- Put an IP-based request limit at the trusted API gateway as well as the per-email
  database login limit (10 requests per 15-minute window). Do not trust arbitrary
  `X-Forwarded-For` headers.
- Do not log request or response bodies for authentication endpoints; they contain
  passwords or bearer tokens.
- Run Alembic migrations as a deployment step; the API does not create schema on boot.
- Configure backups, alerting, and production DB TLS. Email verification and password
  recovery delivery are intentionally not enabled until an email provider and flows are
  configured.

Run focused tests with `pytest`.
