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
| `GEMINI_API_KEY` | empty | Enables Gemini for `/api/chat`; local fallback without it |
| `HUGGING_FACE_API_KEY` / `HUGGINGFACE_TOKEN` | empty | Optional AI provider keys |
| `ENABLE_QUEUE` | `false` | Leave `false` for local API use; only one worker should poll the queue |
| `TMP_DIR`, `UPLOADS_DIR`, `DATA_DIR` | `tmp`, `uploads`, `data` | Runtime directories relative to `backend/local-processor/` |

Health check: `GET http://localhost:3001/` returns `200` with `Local Processor is running!`.

FFmpeg and Python are only needed when `ENABLE_QUEUE=true`. See [backend/local-processor/README.md](../../backend/local-processor/README.md) for API routes and the queue architecture.

## 3. Android

Prerequisites: JDK 17 and an Android SDK with platform/build tools installed. Set `ANDROID_HOME` or create `future-you-android/local.properties` (not committed).

```bash
cd future-you-android
./gradlew assembleDebug            # Windows: .\gradlew.bat assembleDebug
```

Open the `future-you-android/` project in Android Studio for a device/emulator run. Release signing credentials and Google OAuth client IDs are external configuration and must never be committed. See [future-you-android/README.md](../../future-you-android/README.md).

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
