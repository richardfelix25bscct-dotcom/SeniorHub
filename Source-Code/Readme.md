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

Native credentials, API endpoints, notification credentials, and other secrets
must be supplied through environment-specific configuration and never committed.
