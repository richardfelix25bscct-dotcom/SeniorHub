# SeniorHub API

FastAPI provides authenticated profile and caregiver-link endpoints. Supabase Auth
owns registration, password verification, email confirmation, and session refresh;
the API validates Supabase access tokens and does not issue or store passwords.

## Configuration and local setup

Use a Supabase project (or the Supabase local development stack). The migration
requires Supabase's `auth` schema and the `authenticated` database role; a standalone
PostgreSQL database is not sufficient.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
Copy-Item .env.example .env
```

Set `SUPABASE_URL` to the project URL. Set `DATABASE_URL` to a private PostgreSQL
connection for that same project. The database identity must be able to assume the
`authenticated` role for request transactions. Keep `.env`, the database password,
and any privileged database credentials out of source control and the mobile app.

Apply the schema and run the API:

```powershell
alembic upgrade head
uvicorn app.main:app --reload
```

The Supabase project must use an asymmetric JWT signing key supported by the API
(ES256 or RS256). The backend fetches and caches public keys from the project's JWKS
endpoint and validates signature, issuer, audience, expiry, user subject, and role.
It rejects anonymous and service-role tokens on user endpoints.

## Data model and access control

- `user_profiles.id` references `auth.users.id`; a database trigger creates and
  maintains the app profile when Supabase Auth creates or updates an email user.
- `roles` and `user_roles` hold app roles (`senior`, `caregiver`, `admin`). Signup
  metadata is limited to senior/caregiver; the trigger ignores attempts to request
  admin.
- `caregiver_relationships` references both profiles, prevents self-links and
  duplicate pairs, and tracks pending/approved/revoked status.
- Row-level security is enabled and forced for app tables. Profiles and role
  assignments are visible only to their owner. Caregiver links are visible only to
  their participants; a caregiver can request a link and only its senior can approve.
  Either participant can revoke.
- FastAPI sets verified JWT claims and `SET LOCAL ROLE authenticated` inside each
  request transaction, so the database RLS policies are enforced by the API as well
  as by direct Supabase clients.

Admin roles are never self-assignable. First create and confirm the user's account
through Supabase Auth, then run this operator-only command using privileged backend
database credentials:

```powershell
python -m app.cli grant-admin --email admin@example.org
```

This command only grants the role to an existing Supabase profile; it does not create
an Auth user or handle a password.

## API

All endpoints are under `/api/v1`. The scheme catalog is public; protected endpoints
require `Authorization: Bearer <Supabase access token>`:

- `GET /schemes` - list the bundled government scheme catalog (public, read-only).
- `GET /schemes/{scheme_id}` - retrieve one scheme's details (public, read-only).
- `POST /eligibility/check` - validate answers and return potentially suitable scheme IDs.
- `GET /users/me` - return the authenticated caller's profile and database-assigned roles.
- `GET /caregiver-links` - list relationships involving the authenticated caller.
- `POST /caregiver-links` - caregiver requests a link using a senior's user ID.
- `PATCH /caregiver-links/{id}/approve` - only the linked senior can approve.
- `PATCH /caregiver-links/{id}/revoke` - either participant can revoke.

Signup, login, logout, and refresh are handled directly by Supabase Auth from the
mobile app; the old FastAPI `/auth/*` endpoints are intentionally removed.
The eligibility endpoint requires a valid user token and does not persist the answers.
Its results are an initial guide, not an official eligibility decision. The mobile app
stores the latest catalog in SQLite and calculates a local fallback if the API cannot
be reached.

## Mobile configuration and secret boundary

Copy `Source-Code/.env.example` to `Source-Code/.env` and set
`EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. A Supabase
publishable key is intended for public clients and is not an authorization boundary;
RLS and validated user tokens enforce access.

Never put a Supabase secret/service-role key, PostgreSQL connection string, database
password, or signing secret in an `EXPO_PUBLIC_` variable or mobile bundle. The
backend currently needs only the public project URL plus its private PostgreSQL
connection string; it does not need a service-role key.

## Deployment

- Use HTTPS and a managed secret store for the database connection.
- Set `ENVIRONMENT=production`, the production Supabase URL, and the private
  production `DATABASE_URL`. Set exact `TRUSTED_HOSTS` values (hostnames only) and,
  when serving browser clients, exact HTTPS `CORS_ORIGINS`; wildcards are rejected
  in production.
- Keep IP-based API rate limits at the trusted gateway. Supabase Auth owns password
  and signup rate limits.
- Do not log request or response bodies; they contain profile data or bearer tokens.
- Run Alembic migrations as a deployment step; the API does not create schema on boot.
- Verify the deployed service responds with `{"status":"ok"}` at `/healthz` over
  HTTPS before configuring `EXPO_PUBLIC_API_BASE_URL` in the EAS environments.
- Configure email confirmation, redirect URLs, password policy, backups, alerting, and
  production database TLS in the Supabase project.

Run focused checks with `pytest` and `ruff check app tests migrations`.
