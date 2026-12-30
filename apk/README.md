# Android release builds

The Expo app is built with EAS from `Source-Code/`; do not use the legacy Flutter
instructions or commit generated binaries to this directory.

## Prerequisites

1. Follow the [mobile setup guide](../Source-Code/Readme.md#android-release-builds-with-eas).
2. Link the app to an Expo account with `eas init`.
3. Configure `EXPO_PUBLIC_SUPABASE_URL`,
   `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `EXPO_PUBLIC_API_BASE_URL` in the
   EAS `preview` and `production` environments.
4. Deploy the FastAPI backend and Supabase project first. See
   [backend deployment requirements](../backend/README.md#deployment).

## Build

Run these commands from `Source-Code/`:

```powershell
eas build --platform android --profile preview
eas build --platform android --profile production
```

The `preview` profile produces an internally distributed APK. Download it from
the EAS build page and install it on a connected device with:

```powershell
adb install -r .\seniorhub-preview.apk
```

The `production` profile produces an Android App Bundle (`.aab`) for Google Play
Console. An AAB is not directly installable with `adb`; use Play Console internal
testing or `bundletool` to test it. EAS manages signing credentials remotely;
preserve the same Android signing key for future updates.

The repository does not contain production API/Supabase credentials or an Expo
project ID. Complete those account-specific setup steps before starting a release
build. Do not copy `.env` files, signing keys, or generated APK/AAB files into Git.
