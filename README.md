# The Future You

AI communication-coaching platform across a web app (`frontend/`) and a native Android app (`future-you-android/`). Users record themselves speaking, get evidence-based feedback on delivery and structure, and practice short Learn lessons and Play challenges. Both clients share one Supabase account, one canonical curriculum/scoring source (`shared-content/`), and one per-user progress record.

## Product Surfaces

- **Website (`frontend/`)** — React + Vite + TypeScript SPA with Tailwind + shadcn/ui. Routes include `/record`, `/analysis/:id`, `/gallery`, `/dashboard`, `/companion`, `/learn` and `/learn/:lessonId` (rich 18-lesson course), `/play` (18 levels, 35 badges, 10 ranks), `/profile`, `/settings`, waitlist and admin pages.
- **Native Android (`future-you-android/`)** — Kotlin + Jetpack Compose + Room (`version = 4`, explicit migrations, no destructive fallback) + WorkManager + Hilt. Offline-first Learn/Play, Google Credential Manager sign-in, Keystore-encrypted tokens, recording upload and progress sync.
- **Backend (`backend/`)** — Express API (`backend/local-processor/server.js`) authenticated with Supabase Bearer JWTs, canonical Play validation/scoring (`playValidation.js`, `scoring.js`), and the Python speech/NLP engine (`backend/ai_engine/`). An optional background queue processes uploaded recordings.
- **Shared content (`shared-content/`)** — single canonical source for the 18 Learn lessons, 18 Play levels, 35 badges, 10 ranks, scoring/progression config, JSON Schemas, and 111 golden test vectors. Synced into Android assets with a CI drift check.
- **Supabase (`supabase-organized/`)** — PostgreSQL schema and RLS (23 migrations under `supabase-organized/supabase/migrations/`), Edge Functions, Storage, Auth. `public.submit_play_score` is the only authority for leaderboard and verified XP-ledger writes.

## Repository Layout

```text
frontend/                    React + Vite web app
future-you-android/          Native Android app
backend/local-processor/     Express API + scoring validation + worker queue
backend/ai_engine/           Python speech/NLP analysis
shared-content/              Canonical lessons, levels, scoring, schemas, test vectors
supabase-organized/          Canonical migrations, Edge Functions, DB tests
docs/architecture/           System and contract documentation
docs/development/            Setup and testing guides
docs/team/                   Branch, PR, and migration workflow
docs/deployment/             Deployment guide
DESIGN.md                    Web visual design direction
```

## Quick Start

Prerequisites: Node.js 22 (matches CI), npm, pnpm (backend only), JDK 17 + Android SDK for Android, and optionally the Supabase CLI with Docker for database tests.

```bash
# Frontend
cd frontend
npm ci --legacy-peer-deps
cp .env.example .env        # fill Supabase + local processor values
npm run dev                 # http://localhost:8080

# Backend (use pnpm, not npm - npm creates a competing lockfile)
cd backend/local-processor
pnpm install
cp .env.example .env        # SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY required
node server.js              # http://localhost:3001
```

From the repository root, `npm run dev` starts the frontend and `npm run backend` starts the API. Full instructions, including Supabase and Android setup, are in [docs/development/SETUP.md](docs/development/SETUP.md).

## Verification

```bash
node shared-content/scripts/validate.mjs
node --test shared-content/scripts/validate.test.mjs
node shared-content/scripts/sync-android-assets.mjs --check

cd frontend && npx tsc --noEmit && npm test -- --run && npm run build
cd backend/local-processor && pnpm test
cd future-you-android && ./gradlew testDebugUnitTest assembleDebug compileDebugAndroidTestKotlin
```

CI runs these per affected area and requires the aggregate `CI required gate` check on pull requests into `main`. See [docs/development/TESTING.md](docs/development/TESTING.md).

## Documentation

| Subject | Document |
|---|---|
| Cross-platform architecture | [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) |
| Authentication and security boundaries | [docs/architecture/AUTHENTICATION_CONTRACT.md](docs/architecture/AUTHENTICATION_CONTRACT.md) |
| Learn/Play content schemas and adapters | [docs/architecture/CONTENT_CONTRACTS.md](docs/architecture/CONTENT_CONTRACTS.md) |
| Scoring, XP, ranks, badges, trust model | [docs/architecture/SCORING_AND_PROGRESSION_CONTRACT.md](docs/architecture/SCORING_AND_PROGRESSION_CONTRACT.md) |
| Database schema, RLS, RPC | [docs/architecture/SUPABASE_DATA_CONTRACT.md](docs/architecture/SUPABASE_DATA_CONTRACT.md) |
| Offline-first sync and merges | [docs/architecture/SYNC_STRATEGY.md](docs/architecture/SYNC_STRATEGY.md) |
| Local setup | [docs/development/SETUP.md](docs/development/SETUP.md) |
| Testing and CI | [docs/development/TESTING.md](docs/development/TESTING.md) |
| Branch, PR, and migration workflow | [docs/team/TEAM_WORKFLOW.md](docs/team/TEAM_WORKFLOW.md) |
| Deployment | [docs/deployment/DEPLOYMENT.md](docs/deployment/DEPLOYMENT.md) |
| Web app | [frontend/README.md](frontend/README.md) |
| Android app | [future-you-android/README.md](future-you-android/README.md) |
| Backend API | [backend/local-processor/README.md](backend/local-processor/README.md) |
| Canonical content | [shared-content/README.md](shared-content/README.md) |
| Supabase project | [supabase-organized/README.md](supabase-organized/README.md) |

## Contributing

`main` is the only permanent development branch for web, Android, backend, and shared content. Create a short-lived branch from the latest `main`, make your change, and open a pull request targeting `main`. CI must pass (including the aggregate `CI required gate` check) before merging. Never force-push or commit directly to `main`. See [docs/team/TEAM_WORKFLOW.md](docs/team/TEAM_WORKFLOW.md) for the full PR, shared-content, and migration rules.

## Non-Negotiable Rules

- Edit Learn/Play/scoring definitions only in `shared-content/`, then validate and sync Android assets.
- Never trust client-supplied XP; `public.submit_play_score` (service role only) owns leaderboard and ledger writes.
- Use the single web Supabase client from `@/integrations/supabase/client` (re-exported by `@/lib/api`).
- Never add `.fallbackToDestructiveMigration()` to Room; keep auth DataStore preferences out of backup/transfer.
- Never commit `.env*` files, API keys, service-role keys, or signing credentials. Never run production migrations or deployments without explicit owner approval.
