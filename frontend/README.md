# Frontend — The Future You Web App

React + Vite + TypeScript single-page app with Tailwind CSS, shadcn/ui (Radix) components, React Router, TanStack Query, and Supabase Auth/data. Served by Vercel (see [vercel.json](../vercel.json) and [docs/deployment/DEPLOYMENT.md](../docs/deployment/DEPLOYMENT.md)).

## Routes

| Path | Page |
|---|---|
| `/` | Marketing home, `/about`, `/contact`, `/privacy-policy`, `/terms` |
| `/login`, `/signup`, `/register`, `/onboarding` | Auth and onboarding |
| `/record`, `/analysis/:id`, `/gallery` | Recording, analysis report, session gallery |
| `/dashboard`, `/companion` | Growth dashboard and AI companion |
| `/learn`, `/learn/:lessonId`, `/learn/flash/:lessonId` | Learn course welcome, rich 18-lesson course (redirects legacy/alias slugs), flashcard viewer |
| `/play` | Play challenges (18 levels, mini-games, XP, ranks, badges) |
| `/profile`, `/settings` | Profile and settings |
| `/waitlist`, `/waitlist/confirm`, `/admin/waitlist`, `/admin/users` | Waitlist and admin tools |

## Setup

```bash
cd frontend
npm ci --legacy-peer-deps
cp .env.example .env
npm run dev        # http://localhost:8080
```

Environment variables:

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_SUPABASE_PROJECT_ID=your-project-ref
VITE_LOCAL_PROCESSOR_URL=http://localhost:3001
```

Only the public/publishable Supabase key may be present in the client. Never add `SUPABASE_SERVICE_ROLE_KEY`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Vite dev server (`:8080`) |
| `npm run build` | Production build to `dist/` |
| `npm run build:dev` | Development-mode build |
| `npm run lint` | ESLint |
| `npm run preview` | Preview built bundle |
| `npm test -- --run` | Vitest single run |
| `npm run test:coverage` | Vitest with coverage |

## Architecture Notes

- **Single Supabase client:** import `supabase` from `@/integrations/supabase/client`; `src/lib/api.ts` re-exports it and adds the authenticated backend API calls. Do not instantiate a second GoTrue client.
- **Canonical content:** Vite aliases `@shared-content/*` to root `shared-content/`. Adapters under `src/lib/shared-content/` load and version-validate lessons/levels/scoring; `src/data/flashLessons.ts`, `learnLessons.ts`, `learnTypes.ts`, and `playLevels.ts` expose the canonical data. Never duplicate catalogs here.
- **Learn progress:** `src/data/learnProgress.ts` scopes local storage per Supabase user (`anon` when signed out), merges monotonically, queues failed cloud syncs, and migrates legacy/alias keys. `src/lib/cloudProgress.ts` performs typed `learn_progress` sync. `src/data/learnCourse.ts` loads the web-only `course-blocks.json`.
- **Play progress and XP:** `src/lib/playScoring.ts` implements the shared scoring/testing rules; `src/data/pendingPlayScores.ts` persists retries per user; authoritative submissions go through the backend `/api/play/score` and the `submit_play_score` RPC.
- **Pose guidance:** `src/hooks/usePoseDetection.ts` runs MediaPipe Tasks Vision in the browser for framing cues; WASM files are copied by Vite and served from `/wasm/*`.
- **Design system:** tokens and component rules live in `src/index.css` and are described in [DESIGN.md](../DESIGN.md).

## Tests

Vitest tests live beside source under `src/**` (`*.test.ts`, `*.test.tsx`), covering Learn, Play/scoring sync, XP accounting, workspace, and catalog behavior. Run `npx tsc --noEmit`, `npm test -- --run`, and `npm run build` before opening a PR.

## Related Docs

- [Root README](../README.md)
- [Setup](../docs/development/SETUP.md) · [Testing](../docs/development/TESTING.md) · [Deployment](../docs/deployment/DEPLOYMENT.md)
- [Content contracts](../docs/architecture/CONTENT_CONTRACTS.md) · [Authentication contract](../docs/architecture/AUTHENTICATION_CONTRACT.md)
