# Supabase Configuration

PostgreSQL schema, Row Level Security, grants, RPCs, Auth, Storage, and Edge Functions for *The Future You*. The SQL contract is defined in [docs/architecture/SUPABASE_DATA_CONTRACT.md](../docs/architecture/SUPABASE_DATA_CONTRACT.md).

## Structure

```text
supabase-organized/
├── supabase/
│   ├── config.toml              # Project config (project_id = lgfrnuzuyammbqxcqgyo)
│   ├── migrations/              # CANONICAL migrations (23 files)
│   └── functions/               # Edge Functions (Deno)
├── tests/
│   ├── stage3_real_postgres.test.mjs   # Local PostgreSQL 17 RLS/RPC/Express E2E
│   └── inspect_stage3_schema.sql
├── make-me-admin.sql            # Manual one-off admin bootstrap helper
├── analytics_queries.sql        # Manual analytics query snippets
└── migrations/                  # LEGACY - do not use
```

### Canonical Migrations

Use only `supabase-organized/supabase/migrations/`. The chain starts at `001_initial_schema.sql`, `002_storage_setup.sql` and ends with the cross-platform set:

- `20261211000001_consolidate_feedback_and_worker_leases.sql`
- `20261211000002_add_unique_feedback_recording_id.sql`
- `20261211000003_add_play_scores_display_name.sql`
- `20261211000004_tighten_transcripts_insert_rls.sql`
- `20261211000005_grant_table_privileges.sql`
- `20261218000001_add_learn_play_progress.sql`
- `20261218000002_harden_play_scores_integrity.sql`
- `20261218000003_atomic_play_score_rpc.sql`
- `20261218000004_tighten_grants_and_cross_level_rpc.sql`

The legacy `supabase-organized/migrations/` folder contains obsolete files referencing removed tables (`videos`, `insights`); never execute them. Migration CI requires `>= 23` non-empty, uniquely prefixed SQL files in the canonical directory.

Key server-owned tables: `learn_progress`, `play_level_progress`, `play_user_state` (owner read/write under RLS) and `play_scores`, `play_score_sessions`, `server_reward_ledger` (owner `SELECT` only; writes only through the `service_role`-only `public.submit_play_score` RPC). See the data contract for full schema, grants, and RPC behavior.

### Edge Functions

| Function | Role |
|---|---|
| `onboard` | Create/update onboarding profile data |
| `generate-prompt`, `prompt-generator` | Companion prompt generation (`prompt-generator` uses `GEMINI_API_KEY`) |
| `record-prepare`, `record-complete` | Prepare upload and mark recording uploaded; optionally trigger `WORKER_URL` with `WORKER_SECRET` |
| `track-event` | Analytics event ingestion |
| `send-email` | Transactional email via Resend (`RESEND_API_KEY`, `FROM_EMAIL`, `FROM_NAME`, `APP_BASE_URL`) |
| `send-notifications` | Scheduled completion notifications (`CRON_SECRET` protected) |
| `waitlist`, `waitlist-confirm`, `waitlist-promote` | Waitlist signup, confirmation, and promotion flow |
| `promote-user`, `list-users` | Admin-only role management and user listing |
| `process-recordings` | Deprecated; returns HTTP 410. Recording processing runs through `record-complete` + `backend/local-processor` |

Deploy functions from `supabase-organized/`:

```bash
# from supabase-organized/
supabase functions deploy record-prepare record-complete track-event send-notifications
supabase functions deploy send-email waitlist waitlist-confirm waitlist-promote promote-user list-users generate-prompt prompt-generator onboard
```

Function secrets (`supabase secrets set KEY=value`): `CRON_SECRET`, `RESEND_API_KEY`, `FROM_EMAIL`, `FROM_NAME`, `APP_BASE_URL`, `WORKER_URL`, `WORKER_SECRET`, `GEMINI_API_KEY`. `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are injected by Supabase at runtime.

## Local Development

Requires the Supabase CLI and Docker.

```bash
cd supabase-organized
supabase start              # PostgreSQL, Auth, Storage, Studio (http://localhost:54323)
supabase db reset           # apply all canonical migrations
supabase stop
```

Run the PostgreSQL/RPC/RLS integration test (same as CI `supabase-postgres`):

```bash
node --test supabase-organized/tests/stage3_real_postgres.test.mjs
```

The test starts its own Supabase stack in CI; locally ensure Docker is running and any stack on the expected port is stopped or configured as the test expects.

## Admin Bootstrap

1. Edit the email placeholder in `supabase-organized/make-me-admin.sql`.
2. Run it in the Supabase SQL editor to set `profiles.role = 'admin'`.
3. After bootstrap, admins manage roles through the admin UI / `promote-user` Edge Function.

## Production Rules

- Never run `supabase db push` or deploy functions against production without explicit owner approval.
- Add new schema changes only as new timestamped migrations in `supabase-organized/supabase/migrations/`; never rewrite applied migrations.
- Apply backward-compatible database changes before deploying backend/frontend releases that depend on them (see [docs/team/TEAM_WORKFLOW.md](../docs/team/TEAM_WORKFLOW.md)).
- Never commit service-role keys, function secrets, or local `.temp` project artifacts.
