# SeniorHub Android Release Readiness

## Status

**EAS profiles and release instructions are configured. No installable APK or AAB
was produced in this environment.** “ARR” was interpreted as Android App Bundle
(AAB).

## Release configuration

- `Source-Code/eas.json` defines an internal `preview` APK and a `production` AAB.
- Production Android `versionCode` is managed remotely and auto-incremented; the
  initial app configuration sets it to `1`.
- `Source-Code/.env.example` documents the public client variables used by the app.
- The mobile README, root README, APK guide, and backend deployment guide now
  describe build, install, environment, signing, migration, and health-check steps.
- No production environment values, database credentials, signing keys, or Expo
  project ID are present in the repository.

## Successfully tested and built

| Check | Result |
| --- | --- |
| TypeScript (`npm run typecheck`) | Passed |
| Expo configuration resolution | Passed; Android package and initial version code resolve |
| Expo dependency compatibility (`expo install --check`) | Passed; dependencies are up to date |
| Web export (`expo export --platform web`) | Passed; web bundles exported to ignored `Source-Code/dist/` |
| Android export (`expo export --platform android`) | Passed; Android JavaScript bundle exported to ignored `Source-Code/dist/` |
| FastAPI tests (`python -m pytest`) | 16 passed; one non-blocking Starlette/httpx deprecation warning |
| EAS profile JSON assertions | Passed for preview APK, production AAB, and remote auto-increment |
| Git whitespace check (`git diff --check`) | Passed |

The Expo Android export is a JavaScript bundle, **not** a signed native APK or AAB.

## Blockers to an actual EAS build

- EAS CLI 28.5.0 was available through a transient `npx` invocation, but EAS
  configuration resolution stopped because an Expo account is required. The
  project has not been linked with `eas init` and has no EAS project ID.
- Neither `Source-Code/.env` nor `backend/.env` exists. The checked-in mobile
  `.env.example` contains placeholders, and its API base URL is blank.
- Production EAS environments still need `EXPO_PUBLIC_SUPABASE_URL`,
  `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `EXPO_PUBLIC_API_BASE_URL`. These are
  embedded public client values; never put database credentials or Supabase
  secret/service-role keys in them.
- A production FastAPI/Supabase deployment has not been configured or health-checked.
  Supply private backend `DATABASE_URL`, production `SUPABASE_URL`, exact
  `TRUSTED_HOSTS`, and any required exact browser `CORS_ORIGINS`; run migrations and
  verify `/healthz` over HTTPS before release.
- Android signing credentials must be created or selected in EAS and preserved for
  future app updates. Publishing the AAB also requires a Google Play Developer
  account.
- This workstation has no local Android SDK or Java SDK. EAS cloud builds do not
  require those local tools, but a local Gradle build was not available.

## Build commands

After linking the app, configuring the EAS environments, and deploying the backend,
run from `Source-Code/`:

```powershell
eas build --platform android --profile preview
eas build --platform android --profile production
```

The first command creates an installable internal-test APK. The second creates an
AAB for Google Play; an AAB is not directly installable with `adb`.
