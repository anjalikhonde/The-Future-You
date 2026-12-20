# Team Workflow

Collaboration and branch governance for *The Future You* across Website (`frontend/`), Native Android (`future-you-android/`), Shared Content (`shared-content/`), Backend (`backend/`), and Supabase (`supabase-organized/`).

## 1. Branches, PRs, and Protected Checks

- **`main` is the only permanent development and deployment branch.** Create short-lived branches from `main` and land changes through a pull request into `main`.
- Never force-push, rewrite history, delete `main`, or merge the legacy `android` branch. The `android` branch contains superseded history; all of its code is already present in newer form on `main`. New work must target `main`.
- Required status check: the aggregate **`CI required gate`** (evaluates `changes`, `root`, `shared-content`, `frontend`, `backend`, Android platform `android` job, `supabase-migrations`, and `supabase-postgres`). Repository rulesets on `main` block deletion/non-fast-forward and require this check. Do not rename or remove the gate. The `android` CI job name refers to the Android platform build, not a branch.
- Open pull requests against `main` only. Keep PRs scoped; do not mix unrelated dependency upgrades into feature/docs PRs.
- Do not merge or close PRs you do not own without explicit owner approval.

## 2. Canonical Editing Rules

1. **Shared curriculum/scoring changes:** Edit only under `shared-content/`, bump `shared-content/version.json` (and document `contentVersion` where applicable), run `node shared-content/scripts/validate.mjs`, `node --test shared-content/scripts/validate.test.mjs`, and `node shared-content/scripts/sync-android-assets.mjs`, then commit `shared-content/` together with `future-you-android/app/src/main/assets/shared-content/`.
2. **Database changes:** Add timestamped migrations only under `supabase-organized/supabase/migrations/`. Never use legacy `supabase-organized/migrations/`. Verify locally where Docker is available (`node --test supabase-organized/tests/stage3_real_postgres.test.mjs`) and never run production migrations without explicit approval.
3. **Backend/contract changes:** Keep server-side scoring aligned with `shared-content/scoring/` and the contracts in `docs/architecture/`. Never trust client-supplied XP.
4. **Secrets:** Never commit `.env*`, service-role keys, signing keystores, or OAuth secrets. Report secret presence/absence only.
5. **Documentation:** One authoritative document per subject. Update the existing owner doc; never add historical phase/audit reports to the active tree. Delete retired docs instead of archiving them. Keep architecture contracts and component READMEs accurate to the implementation.

## 3. Production Cutover Order

1. Apply backward-compatible database migrations first (with owner approval).
2. Deploy `backend/local-processor` (or the worker image) that validates `sessionId` and writes through `public.submit_play_score`.
3. Promote the matching `frontend/` build alongside the backend release; legacy clients that omit `sessionId` receive HTTP `400` from `/api/play/score`.

No production migration, deployment, DNS, OAuth, or store configuration is performed as part of routine PRs.

## 4. Deployment Artifacts

Supported container definitions (build context = repository root):

- `Dockerfile.worker` — Render background worker (`render.yaml`, `backend/docker-compose.yml`); Node 22 + Python 3 + FFmpeg; runs `node server.js` with `ENABLE_QUEUE=true`; copies `backend/ai_engine/` to `/ai_engine` and `shared-content/` to `/shared-content`.
- `backend/Dockerfile` — combined Node 22 + Python container API image.

Retired (deliberately fail fast, `FROM scratch`): `backend/Dockerfile.hf` and `backend/local-processor/Dockerfile`. Do not use them. See [docs/deployment/DEPLOYMENT.md](../deployment/DEPLOYMENT.md).

## 5. Ownership

- CODEOWNERS assigns `/docs/architecture/` to `@yashmagar01`; shared-content changes require cross-platform review.
- Contributors from Git history: `@yashmagar01`, `@renukaSandbhor01`, `@anjalikhonde`, `@shamdadge2`.
