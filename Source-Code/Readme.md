# SeniorHub

SeniorHub is an Expo/React Native application for coordinating care, appointments,
services, community support, and family/caregiver access.

## Stack

- Expo SDK 58
- React Native 0.88
- React 19
- TypeScript
- Expo Router
- Expo SQLite
- Expo Secure Store
- Supabase Auth client
- Expo Notifications
- Expo Location
- React Native Community NetInfo

## Development

```powershell
cd Source-Code
Copy-Item .env.example .env
# Set the public Supabase values and FastAPI base URL in .env.
npm install
npm run start
npm run android
npm run typecheck
```

## Structure

- `app/` - Expo Router screens and navigation layouts
- `app/(tabs)/` - Home, Schemes, Eligibility, Documents, Favourites, and Settings tabs
- `src/domain/` - Domain models and business rules
- `src/data/` - API clients, repositories, storage, and seed data
- `src/ui/` - Shared components and screen-supporting UI
- `src/navigation/` - Navigation helpers and route metadata

## Accessibility

The app supports Tamil and English and provides Standard, Large, and Extra large text
options in Settings. Text preferences are stored locally. Screens use high-contrast
colors, descriptive control labels, and enlarged touch targets; device-level font
scaling remains enabled.

The Eligibility tab provides an initial scheme-matching guide using the user's age and
answers about household income criteria, PM-JAY listing, and areas of interest. Results
are indicative only and direct users to verify scheme rules with the responsible agency.
The Documents tab provides per-scheme required-document checklists and locally saved
completion progress.
Schemes can be saved from list cards or scheme details; the Favourites tab lists saved
schemes and lets users remove them. Favourites and document checklist progress are
stored in SQLite under the signed-in Supabase user ID, so another account on the same
device does not see those records.

Scheme information and Tamil/English content are cached in SQLite. Favourites,
language and text-size preferences, and document checklist progress are stored in the
same local database and remain available after the app restarts. Language, text size,
and scheme cache are device-wide. Existing anonymous favourites/checklist rows are not
assigned to the first signed-in account; they remain inaccessible rather than risking
exposure to a different account.

The app uses Supabase Auth for email/password signup, sign-in, session persistence,
token refresh, and sign-out. Supabase URL and publishable key are public client
configuration; never put a Supabase secret/service-role key, database credentials, or
signing secrets in Expo variables or the mobile bundle. Native sessions are stored in
Expo Secure Store; web sessions use browser local storage. Configure the matching
Supabase project and FastAPI backend using
the instructions in `../backend/README.md`.

Set `EXPO_PUBLIC_API_BASE_URL` to the FastAPI origin without `/api/v1` (for example,
`http://10.0.2.2:8000` for an Android emulator or `http://localhost:8000` for a web
browser/iOS simulator). A physical device needs the computer's reachable LAN address.
Add the API host used by the app to the backend's `TRUSTED_HOSTS` setting.
The app refreshes the scheme catalog and scheme details from FastAPI, caches the latest
catalog in SQLite, and falls back to cached/bundled information if the API is
unavailable. Eligibility is checked by the authenticated API; if it is unreachable,
the app calculates potential matches locally and labels them as offline results.
