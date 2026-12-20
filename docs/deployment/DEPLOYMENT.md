# Deployment

Deployment topology for *The Future You*: Vercel serves the website, Render (or another container host) runs the Node/Python backend worker, and Supabase provides Postgres/Auth/Storage/Edge Functions. All production changes require explicit owner approval.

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

### Render worker (`Dockerfile.worker`)

`render.yaml` defines the Docker worker `the-future-you-processor`:

- Dockerfile: `./Dockerfile.worker`, build context: repository root.
- Image: Node 22 + Python 3 + FFmpeg; installs `backend/local-processor` production deps via `pnpm install --prod --frozen-lockfile`, copies `backend/ai_engine/` to `/ai_engine` and `shared-content/` to `/shared-content`.
- Starts `node server.js`; health check hits `GET /` on `PORT`.
- Env vars: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (secret), `NODE_ENV=production`, `PORT=3001`, `ENABLE_QUEUE=true`, `HUGGING_FACE_API_KEY` (secret). Optional: `GEMINI_API_KEY`, `CORS_ORIGINS`, `APP_BASE_URL`.
- `ENABLE_QUEUE=true` is only safe with a single polling worker; multiple pollers can process the same job twice until multi-worker claiming coordination is added.

Local container test (build from repository root):

```bash
docker compose -f backend/docker-compose.yml up --build
```

### API container (`backend/Dockerfile`)

Combined Node 22 + Python 3.10 image for hosting the Express API, built from the repository root:

```bash
docker build -f backend/Dockerfile -t future-you-api .
docker run --env-file backend/local-processor/.env -p 8080:8080 future-you-api
```

The image listens on `PORT=8080` and includes `shared-content/` for canonical scoring data. Serve it over HTTPS and put the public URL in `VITE_LOCAL_PROCESSOR_URL`.

### Native host (optional)

The API also runs directly with `node server.js` from `backend/local-processor/` after `pnpm install --prod` (Node.js 22+, matching `engines` and CI; `ENABLE_QUEUE=false` unless it is the sole worker). FFmpeg/Python are only required when the background queue is enabled.

## 3. Supabase

Linked project ref: `lgfrnuzuyammbqxcqgyo` (`ap-south-1`).

- **Migrations:** canonical set lives in `supabase-organized/supabase/migrations/` (23 migrations). Apply via the Supabase CLI with owner approval:
  ```bash
  cd supabase-organized
  supabase link --project-ref lgfrnuzuyammbqxcqgyo
  supabase db push
  ```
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

1. Deploy Supabase migrations (backward-compatible, with approval).
2. Deploy the backend with `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set.
3. Set Vercel `VITE_LOCAL_PROCESSOR_URL` to the backend public URL and redeploy the frontend.
4. Update Supabase function secrets (`APP_BASE_URL`, `WORKER_URL`) and redeploy affected functions.

## 5. Safety Rules

- Never deploy production, run production migrations, change DNS/OAuth/Play Store/Vercel production settings, or rotate production secrets without explicit owner approval.
- Never put `SUPABASE_SERVICE_ROLE_KEY` in any client (Vercel/frontend or Android) configuration.
- For the full test matrix before any release, see [docs/development/TESTING.md](../development/TESTING.md).
