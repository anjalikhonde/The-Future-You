# Deployment

Deployment topology for *The Future You*: Vercel serves the website, Supabase provides Postgres/Auth/Storage/Edge Functions, and the Node/Python backend has two distinct roles: a Render background worker that processes queued recordings without public HTTP ingress, and an optional public API web service (API container) for clients. All production changes require explicit owner approval.

## 1. Frontend (Vercel)

`vercel.json` at the repository root configures the deployment:

- Install: `npm --prefix frontend ci --legacy-peer-deps`
- Build: `npm run build`
- Output: `frontend/dist`
- SPA rewrite: all unmatched routes to `/index.html`; `/assets/*` and `/wasm/*` are long-cache immutable; `/sw.js` is no-cache.

Required Vercel environment variables:

| Variable | Value / Notes |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public/publishable Supabase key (never service role) |
| `VITE_SUPABASE_PROJECT_ID` | Supabase project ref |
| `VITE_LOCAL_PROCESSOR_URL` | Public URL of the deployed backend API (no `localhost` in production) |
| `VITE_APP_BASE_URL` | Optional public site base URL for generated links |

Production site: `https://the-future-you.vercel.app`.

## 2. Backend

### Render background worker (`Dockerfile.worker`)

`render.yaml` defines the Docker background worker `the-future-you-processor`:

- Dockerfile: `./Dockerfile.worker`, build context: repository root.
- Image: Node 22 + Python 3 + FFmpeg; installs `backend/local-processor` production deps via `pnpm install --prod --frozen-lockfile`, copies `backend/ai_engine/` to `/ai_engine` and `shared-content/` to `/shared-content`.
- Starts `node server.js` with `ENABLE_QUEUE=true`. Render background workers have no public HTTP ingress, and `render.yaml` defines no Render health check; the image's Docker `HEALTHCHECK` probes `GET /` on `PORT` inside the container only.
- Environment variables set by `render.yaml`: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (secret), `NODE_ENV=production`, `PORT=3001`, `ENABLE_QUEUE=true`, `HUGGING_FACE_API_KEY` (secret; declared in `render.yaml` but not read by current `server.js` or `backend/ai_engine/` code). Additional `server.js` variables such as `GEMINI_API_KEY`, `CORS_ORIGINS`, `AUTH_CACHE_TTL_MS`, `WORKER_ID`, `WORKER_LEASE_MS`, `VIDEO_RETENTION_HOURS`, and `BETA_VIDEO_RETENTION_HOURS` are documented in [backend/local-processor/README.md](../../backend/local-processor/README.md). `APP_BASE_URL` is a Supabase Edge Function secret, not a backend worker variable.
- Jobs are claimed with lease-based compare-and-swap updates; keep one polling worker unless you deliberately scale with distinct `WORKER_ID` values and verify lease recovery.

Local container test (build from repository root):

```bash
docker compose -f backend/docker-compose.yml up --build
```

### API web service container (`backend/Dockerfile`)

Combined Node 22 + Python 3.10 image for hosting the public Express API as a web service, built from the repository root:

```bash
docker build -f backend/Dockerfile -t future-you-api .
docker run --env-file backend/local-processor/.env -e PORT=8080 -p 8080:8080 future-you-api
```

`backend/Dockerfile` sets `ENV PORT=8080`, but `backend/local-processor/.env.example` sets `PORT=3001`; `-e PORT=8080` overrides the env file so the container's listening port matches the published port. The image includes `shared-content/` for canonical scoring data. Deploy this container (or run `node server.js` on a host) as a public HTTPS web service and put its URL in `VITE_LOCAL_PROCESSOR_URL`; keep `ENABLE_QUEUE=false` on multi-instance API services and run queue processing in the separate worker.

### Native host (optional)

The API also runs directly with `node server.js` from `backend/local-processor/` after `pnpm install --prod` (Node.js 22+, matching `engines` and CI; `ENABLE_QUEUE=false` unless it is the sole worker). FFmpeg/Python are only required when the background queue is enabled.

## 3. Supabase

Linked project ref: `lgfrnuzuyammbqxcqgyo` (`ap-south-1`). The canonical migration set lives in `supabase-organized/supabase/migrations/` (23 migrations).

### Production migration checklist (mandatory)

Never run `supabase db reset` against production or a linked remote project. Only an operator with **explicit owner approval** may apply production migrations, and only after completing every step below:

1. **Verified backup or PITR:** Confirm a recent verified Supabase backup or point-in-time recovery (PITR) checkpoint exists and that the restore procedure is available. If PITR is not enabled, take a verified database backup before proceeding.
2. **Read-only preflight:** From `supabase-organized/`, run:
   ```bash
   supabase link --project-ref lgfrnuzuyammbqxcqgyo
   supabase migration list
   supabase db push --dry-run
   ```
   Confirm only the intended new forward migrations are pending, review them for backward compatibility, and do not expose PII or secrets in logs.
3. **Explicit production approval:** Record explicit owner approval (PR/issue/change record) before running any write command. Local setup and routine PRs never deploy production.
4. **Apply migrations:** Only after steps 1–3, apply the reviewed forward migrations from `supabase-organized/`:
   ```bash
   supabase db push
   ```
   Never edit already-applied migrations or use legacy `supabase-organized/migrations/`.
5. **Post-deployment smoke checks:** Run `supabase migration list` and confirm all expected migrations are applied. Run the read-only inspection queries in `supabase-organized/tests/inspect_stage3_schema.sql` for RPC/RLS/grant verification, then smoke-test authenticated API/RPC paths with a test user and clean up test rows.
6. **Rollback/recovery:** Do not blindly drop tables after user traffic has written data. Prefer a forward corrective migration after approval, use controlled RPC/grant mitigation if needed, and restore from the pre-deployment backup/PITR checkpoint if data corruption occurred. Record any recovery action.

### Edge Functions and admin

- **Edge Functions:** deploy from `supabase-organized/`:
  ```bash
  supabase functions deploy send-email send-notifications waitlist waitlist-confirm waitlist-promote promote-user list-users onboard record-prepare record-complete generate-prompt prompt-generator track-event
  ```
  `process-recordings` is deprecated and returns HTTP 410; recording processing is queued through `record-complete` (`status='uploaded'`) and handled by `backend/local-processor`.
- **Function secrets:** set with `supabase secrets set KEY=value`:
  - `CRON_SECRET` — protects scheduled notification/waitlist endpoints.
  - `RESEND_API_KEY`, `FROM_EMAIL`, `FROM_NAME`, `APP_BASE_URL` — email delivery and links.
  - `WORKER_URL`, `WORKER_SECRET` — optional worker trigger from `record-complete`.
  - `GEMINI_API_KEY` — prompt generation in `prompt-generator`.
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` are provided by the Supabase runtime; do not hardcode them in source.
- **Admin bootstrap:** run `supabase-organized/make-me-admin.sql` manually in the SQL editor after replacing the email placeholder. `promote-user` Edge Function handles admin-driven role promotion.

## 4. Production Wiring

1. Apply Supabase migrations through the production migration checklist above.
2. Deploy the public API web service (`backend/Dockerfile` or native `server.js`) with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NODE_ENV=production`, and the required API variables from `backend/local-processor/README.md`.
3. If recording queue processing is needed, deploy the Render background worker (`Dockerfile.worker`) with `ENABLE_QUEUE=true`. Do not point clients at the worker; it has no public HTTP ingress.
4. Set Vercel `VITE_LOCAL_PROCESSOR_URL` to the API web service's public HTTPS URL and redeploy the frontend.
5. Update Supabase function secrets (`APP_BASE_URL`, `WORKER_URL`) and redeploy affected functions.

## 5. Safety Rules

- Never deploy production, run production migrations, change DNS/OAuth/Play Store/Vercel production settings, or rotate production secrets without explicit owner approval.
- Never put `SUPABASE_SERVICE_ROLE_KEY` in any client (Vercel/frontend or Android) configuration.
- For the full test matrix before any release, see [docs/development/TESTING.md](../development/TESTING.md).
