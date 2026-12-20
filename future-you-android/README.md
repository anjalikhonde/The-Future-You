# The Future You — Native Android

Kotlin + Jetpack Compose app using Room (`version = 4`, explicit migrations, no destructive fallback), Hilt, WorkManager, and Keystore-backed token storage. It shares Supabase identity, progress tables, and canonical content with the web app.

## Stack and Structure

- `presentation/` — Compose screens and ViewModels for home, recording, analysis, companion, Learn, Play, progress, profile, onboarding, auth, and the design system/theme.
- `domain/` — models, repository interfaces, use cases, and utilities (e.g. scoring/streak calculations).
- `data/` — Room database/entities/DAOs, remote Supabase/Retrofit APIs (`SupabaseProgressApi`, `AuthSessionManager`), repositories (`ProgressSyncRepository`, `ProgressMerger`), DataStore preferences, and `sharedcontent/SharedContentAdapter`.
- `di/` — Hilt modules.
- Supported capabilities: Google Credential Manager sign-in with nonce verification, encrypted session storage, offline-first Learn/Play, recording upload and progress sync via WorkManager. The rich web course (`course-blocks.json`) is web-only; Android uses the canonical 7-card `lessons.json` contract.

## Build

Requirements: JDK 17 and an Android SDK. Do not commit `local.properties` or signing credentials.

```bash
cd future-you-android
./gradlew assembleDebug                      # Windows: .\gradlew.bat assembleDebug
./gradlew testDebugUnitTest assembleDebug compileDebugAndroidTestKotlin --console=plain
```

Release signing and Google OAuth client IDs are external configuration; the OAuth SHA-1 allowlist for the release signing key is configured in Google Cloud Console by the operator.

## Shared Content

Offline catalogs are packaged from the repository root canonical source into `app/src/main/assets/shared-content/`:

- `version.json`
- `learn/lessons.json` (18 lessons, preserved 7-card contract)
- `play/levels.json` (18 levels, 35 badges)
- `scoring/play-scoring.json`
- `scoring/progression.json`

Edit these only under root `shared-content/` and sync them with:

```bash
node shared-content/scripts/validate.mjs
node shared-content/scripts/sync-android-assets.mjs
node shared-content/scripts/sync-android-assets.mjs --check
```

The rich Web course `shared-content/learn/course-blocks.json` is additive and not packaged for Android.

## Offline and Account Safety Rules

- Never add `.fallbackToDestructiveMigration()` to Room.
- Exclude `datastore/future_you_auth.preferences_pb` from backup/transfer rules.
- On sign-in, merge `LOCAL_SCOPE` rows into the Supabase UUID and clear migrated `LOCAL_SCOPE` rows so accounts stay isolated.
- Never trust client-supplied XP as authoritative; scoring sync uses `sessionId` idempotency and quarantines permanent `409` conflicts.
- Release network config disallows cleartext HTTP; debug cleartext config stays under `app/src/debug/`.

## Tests

- Unit tests (`app/src/test`) cover shared-content loading, Room migrations, progress merging/sync/timestamps, auth nonce/session, and Play scoring. 12 test classes are configured to run on the JVM.
- Instrumentation tests (`app/src/androidTest`) cover Keystore migration, WorkManager scheduling, and recording ownership; CI compiles them with `compileDebugAndroidTestKotlin` but does not run them on a device.

## Related Docs

- [Root README](../README.md)
- [Architecture](../docs/architecture/ARCHITECTURE.md) · [Authentication contract](../docs/architecture/AUTHENTICATION_CONTRACT.md) · [Sync strategy](../docs/architecture/SYNC_STRATEGY.md) · [Scoring contract](../docs/architecture/SCORING_AND_PROGRESSION_CONTRACT.md)
- [Setup](../docs/development/SETUP.md) · [Testing](../docs/development/TESTING.md)
