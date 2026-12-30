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
- Expo Notifications
- Expo Location
- React Native Community NetInfo

## Development

```powershell
cd Source-Code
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
schemes and lets users remove them. Saved IDs are stored locally.

Scheme information and Tamil/English content are cached in SQLite. Favourites,
language and text-size preferences, and document checklist progress are stored in the
same local database and remain available after the app restarts. Existing SecureStore
values are migrated to SQLite on the first native launch after this update.

Native credentials, API endpoints, notification credentials, and other secrets
must be supplied through environment-specific configuration and never committed.
When connecting to the SeniorHub API, the mobile bundle may contain only its public
base URL. JWT signing keys, database credentials, and provider credentials remain
server-side; keep user access and refresh tokens in the platform secure credential
store.
