# The Future You — Native Android

Kotlin + Jetpack Compose app using Room (`version = 4`, explicit migrations, no destructive fallback), Hilt, WorkManager, and Keystore-backed token storage.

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

## Offline & Account Safety Rules

- Never add `.fallbackToDestructiveMigration()` to Room.
- Exclude `datastore/future_you_auth.preferences_pb` from backup/transfer rules.
- On sign-in, merge `LOCAL_SCOPE` rows into the Supabase UUID and clear migrated `LOCAL_SCOPE` rows so accounts stay isolated.
- Never trust client-supplied XP as authoritative; scoring sync uses `sessionId` idempotency and quarantines permanent `409` conflicts.

## Verification

```powershell
# From future-you-android/
.\gradlew.bat testDebugUnitTest assembleDebug compileDebugAndroidTestKotlin --console=plain
```

See `../AGENTS.md`, `../docs/architecture/ARCHITECTURE.md`, and `../docs/architecture/SYNC_STRATEGY.md` for cross-platform contracts.
