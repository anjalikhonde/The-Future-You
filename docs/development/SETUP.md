# Local Setup

This guide covers a local development environment for all parts of *The Future You*. Run commands from the repository root unless a directory is shown.

## Prerequisites

| Tool | Version / Notes |
|---|---|
| Node.js | 22.x (matches CI) |
| npm | Used for `frontend/` and root lockfile |
| pnpm | v10, used only for `backend/local-processor/` |
| Python | 3.10+ only if running `backend/ai_engine/` or the background queue |
| FFmpeg | Only for recording processing / AI queue |
| JDK + Android SDK | JDK 17 for `future-you-android/` |
| Supabase CLI + Docker | Optional, for local PostgreSQL/RLS tests |

## 1. Frontend

```bash
cd frontend
npm ci --legacy-peer-deps
cp .env.example .env
```

Required `.env` values (see `frontend/.env.example`):

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_SUPABASE_PROJECT_ID=your-project-ref
VITE_LOCAL_PROCESSOR_URL=http://localhost:3001
```

Start the dev server with `npm run dev` from `frontend/` (or from the repository root). Vite serves on `http://localhost:8080`.

Never place `SUPABASE_SERVICE_ROLE_KEY` in frontend env files; only the public/publishable key belongs in the client bundle.

## 2. Backend API

Use pnpm (an npm install creates a competing lockfile).

```bash
cd backend/local-processor
pnpm install
cp .env.example .env
node server.js
```

Required values: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.

Common optional values:

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3001` | HTTP port |
| `HOST` | `0.0.0.0` | Bind address; use `127.0.0.1` to restrict to localhost |
| `CORS_ORIGINS` | empty (allow all) | Comma-separated allowed origins |
| `GEMINI_API_KEY` | empty | Enables Gemini for `/api/chat`; local fallback without it (`VITE_GEMINI_API_KEY` is accepted as a fallback) |
| `ENABLE_QUEUE` | `false` | Leave `false` for local API use; run queue processing in at most one dedicated worker |
| `TMP_DIR`, `UPLOADS_DIR`, `DATA_DIR` | `tmp`, `uploads`, `data` | Runtime directories relative to `backend/local-processor/` |
| `AUTH_CACHE_TTL_MS` | `15000` | Auth cache TTL in milliseconds, clamped to `0..60000` |

`.env.example` also contains `HUGGING_FACE_API_KEY`, `HUGGINGFACE_TOKEN`, `SUPABASE_PROJECT_ID`, and `APP_BASE_URL`; current `server.js` does not read those keys (`APP_BASE_URL` is used by Supabase Edge Functions). See [backend/local-processor/README.md](../../backend/local-processor/README.md) for worker lease/retention variables.

Health check: `GET http://localhost:3001/` returns `200` with `Local Processor is running!`.

FFmpeg and Python are only needed when `ENABLE_QUEUE=true`. See [backend/local-processor/README.md](../../backend/local-processor/README.md) for API routes and the queue architecture.

## 3. Android

Prerequisites: JDK 17 and an Android SDK with platform/build tools installed. Set `ANDROID_HOME` or create `future-you-android/local.properties` (not committed).

Build-time configuration is resolved in this order: Gradle project property (`-P...`), `future-you-android/local.properties`, environment variable, then default (`future-you-android/app/build.gradle.kts`). Put local values in `local.properties` or pass environment variables/Gradle properties; never commit real keys or signing credentials.

| Property | Environment variable | Default | Purpose |
|---|---|---|---|
| `supabase.url` | `SUPABASE_URL` | empty | Supabase project URL; required for auth and progress sync |
| `supabase.anon.key` | `SUPABASE_ANON_KEY` | empty | Supabase public/anon key; never use the service-role key |
| `google.web.client.id` | `GOOGLE_WEB_CLIENT_ID` | empty | Google OAuth web client ID for Credential Manager sign-in |
| `api.base.url` | `API_BASE_URL` | emulator URL | Debug build default API base URL |
| `emulator.api.base.url` | `EMULATOR_API_BASE_URL` | `http://10.0.2.2:3001/` | Debug "Emulator" endpoint-mode URL |
| `device.api.base.url` | `DEVICE_API_BASE_URL` | `http://127.0.0.1:3001/` | Debug "Device" endpoint-mode URL |
| `release.api.base.url` | `RELEASE_API_BASE_URL` | `https://api.thefutureyou.app/` | Release build API base URL |

```bash
cd future-you-android
./gradlew assembleDebug            # Windows: .\gradlew.bat assembleDebug
```

Open the `future-you-android/` project in Android Studio for a device/emulator run. The Android emulator reaches the host machine's `localhost:3001` backend at `http://10.0.2.2:3001/` (the default `emulator.api.base.url` and debug default). For a physical device over USB, run `adb reverse tcp:3001 tcp:3001` and use the default `device.api.base.url` (`http://127.0.0.1:3001/`), or configure an HTTPS URL for a host on the LAN (debug cleartext HTTP is only allowed for `10.0.2.2`, `127.0.0.1`, and `localhost`). If the device targets a LAN address, ensure the backend binds `HOST=0.0.0.0` and the host firewall allows the port. Debug builds expose endpoint-mode switching in Profile (`Default`/`Emulator`/`Device`); release builds always use `API_BASE_URL` from `release.api.base.url`.

Release signing reads `KEYSTORE_PATH`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD` from the environment; Google OAuth SHA-1 allowlisting is configured in Google Cloud Console. See [future-you-android/README.md](../../future-you-android/README.md).

## 4. Shared Content

No install step. Validate and sync Android assets after any change under `shared-content/`:

```bash
node shared-content/scripts/validate.mjs
node shared-content/scripts/sync-android-assets.mjs
node shared-content/scripts/sync-android-assets.mjs --check
node --test shared-content/scripts/validate.test.mjs
```

## 5. Supabase (Local, Optional)

The Supabase project config lives in `supabase-organized/supabase/config.toml`; canonical migrations live in `supabase-organized/supabase/migrations/`.

```bash
cd supabase-organized
supabase start
supabase db reset        # applies all canonical migrations locally
```

Studio is available at `http://localhost:54323` after `supabase start`. Use the CLI to deploy functions or push migrations only with explicit approval; never run production migrations as part of local setup.

See [supabase-organized/README.md](../../supabase-organized/README.md) for project structure, Edge Functions, and secrets.

## Troubleshooting

- **Port 3001 already in use:** change `PORT` in `backend/local-processor/.env` or stop the other process.
- **Frontend cannot reach backend:** confirm `VITE_LOCAL_PROCESSOR_URL` matches the API host/port and restart Vite after editing `.env`.
- **Backend auth fails:** verify `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `backend/local-processor/.env`; the API reads `.env` from its own directory regardless of launch directory.
- **Android shared-content test fails:** run `node shared-content/scripts/sync-android-assets.mjs` and commit the synced assets.
