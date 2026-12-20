# Backend — Local Processor and AI Engine

`backend/local-processor/` is the Express API that authenticates Supabase users, serves Play scoring/leaderboard/reward endpoints, exposes recording, habit, companion, and memory APIs, and can run a background queue that delegates analysis to the Python engine in `backend/ai_engine/`.

## Setup and Run

Use pnpm (not npm; npm creates a competing lockfile).

```bash
cd backend/local-processor
pnpm install
cp .env.example .env     # set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
node server.js           # http://localhost:3001
```

`GET /` returns `Local Processor is running!`. `.env` is read from this directory regardless of the launch directory; process environment variables take precedence over `.env`.

## Environment

| Variable | Required | Default | Notes |
|---|---|---|---|
| `SUPABASE_URL` | yes | — | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | — | Server-only key; never exposed to clients |
| `GEMINI_API_KEY` | no | empty | Enables Gemini in `/api/chat`; falls back locally without it |
| `HUGGING_FACE_API_KEY` / `HUGGINGFACE_TOKEN` | no | empty | Optional AI provider keys |
| `NODE_ENV` | no | `development` | Production fails closed if the ledger RPC is unavailable |
| `HOST` / `PORT` | no | `0.0.0.0` / `3001` | HTTP bind settings |
| `CORS_ORIGINS` | no | empty | Comma-separated allowlist; empty allows all |
| `TMP_DIR`, `UPLOADS_DIR`, `DATA_DIR` | no | `tmp`, `uploads`, `data` | Resolved relative to `backend/local-processor/` |
| `ENABLE_QUEUE` | no | `false` | Starts the background worker only when `true` |
| `PYTHON_BIN`, `PYTHON_TIMEOUT_MS` | no | platform default, `900000` | Used only by the queue |

FFmpeg and Python are only required for the background queue/AI engine, not for the Express API itself.

## API

All `/api/*` routes require `Authorization: Bearer <supabase-jwt>` and verify the token via `supabase.auth.getUser`. Any supplied `userId` must match the verified user or the request is rejected with `403`.

| Route | Purpose |
|---|---|
| `GET /` | Health check |
| `POST /api/chat` | Companion chat (Gemini or local fallback) |
| `POST /api/play/score` | Validate a Play attempt, recompute stars/reward XP, submit atomically through `public.submit_play_score` |
| `GET /api/play/rewards/summary` | Server-derived reward summary for the authenticated user |
| `GET /api/leaderboard/:levelId` | Public leaderboard for a level |
| `GET /api/recordings`, `GET /api/recordings/:id` | Recording and analysis data |
| `GET/POST /api/habits`, `PUT /api/habits/:id`, `POST /api/habits/log` | Habit tracking |
| `GET /api/insights` | Progress insights |
| `GET/POST /api/profile/context` | Companion profile context |
| `GET/POST /api/memories`, `DELETE /api/memories/:id` | Companion memories |

Scoring and validation live in `scoring.js` and `playValidation.js`, which read canonical configuration from `../shared-content/` (resolved as `../../shared-content/` in containers). Client-supplied XP is never authoritative.

## Background Queue and AI Engine

When `ENABLE_QUEUE=true`, `server.js` polls Supabase for uploaded recordings, claims worker leases, and spawns the Python pipeline in `backend/ai_engine/` (`main.py`, `audio_analysis.py`, `video_analysis.py`, `text_analysis.py`, `fusion.py`, `companion.py`). Run at most one polling worker: multiple pollers can process the same job twice because job claiming is not coordinated across processes. Keep `ENABLE_QUEUE=false` for local API work and multi-instance deployments.

## Tests

```bash
cd backend/local-processor
pnpm test
```

Vitest covers `server.test.js`, `auth.test.js`, `scoring.test.js`, and `playValidation.test.js` (including canonical test-vector parity). `worker_test.py` exists for the Python worker side.

## Deployment

- `Dockerfile.worker` (repo root) builds the Render worker image (`render.yaml`), including `/ai_engine` and `/shared-content`.
- `backend/Dockerfile` builds the combined API container from the repository root.
- Retired definitions (`backend/Dockerfile.hf`, `backend/local-processor/Dockerfile`) intentionally fail fast; do not use them.

See [docs/deployment/DEPLOYMENT.md](../../docs/deployment/DEPLOYMENT.md) for environment and rollout steps.

## Related Docs

- [Root README](../../README.md)
- [Authentication contract](../../docs/architecture/AUTHENTICATION_CONTRACT.md) · [Scoring contract](../../docs/architecture/SCORING_AND_PROGRESSION_CONTRACT.md) · [Supabase data contract](../../docs/architecture/SUPABASE_DATA_CONTRACT.md)
