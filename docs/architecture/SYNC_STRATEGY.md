# Synchronization Strategy (Stage 5)

> Authoritative offline-first synchronization, merge, conflict-handling, and account-isolation contract for *The Future You* across Website (`frontend/`) and Native Android (`future-you-android/`).
>
> Related docs: [ARCHITECTURE.md](./ARCHITECTURE.md), [SUPABASE_DATA_CONTRACT.md](./SUPABASE_DATA_CONTRACT.md), [SCORING_AND_PROGRESSION_CONTRACT.md](./SCORING_AND_PROGRESSION_CONTRACT.md).

---

## 1. Core Principles (No Generic Last-Write-Wins)

| Domain | Merge Rule | Conflict / Stale-Data Safety |
|---|---|---|
| **Learn Progress (`learn_progress`)** | `done = local.done \|\| remote.done`, `stars = max`, `xp = max`, `current_card_index = max`, `completed_at = earliest` | Web `syncLearnProgressWithSupabase` preserves remote `current_card_index` and earliest `completed_at` (fixed in Stage 5). |
| **Play Level Progress (`play_level_progress`)** | `best_score = max`, `stars = max`, `attempts = max`, `status = completed > available > locked`, `completed_at = earliest` | Older client state cannot lower a best score or un-complete a level. |
| **Play User State (`play_user_state`)** | `badges = union`, `badge_dates = earliest per badge`, `claimed_sessions = union`, `xp_events = union (max per sessionId)`, `xp = max(local, remote, legacyBase + sum(xp_events))`, `longest_streak = max`, `streak = latest last_active_date (max on tie)` | Offline rewards from Web and Android merge without loss or double-counting. |
| **Play Score Leaderboard (`play_scores` / RPC)** | Backend validates canonical score/stars and commits atomically via `submit_play_score` RPC with `(user_id, session_id)` idempotency | Same `(user_id, session_id)` on same level returns `alreadyClaimed = true, rewardXp = 0`; cross-level reuse returns HTTP `409`. |

---

## 2. Android Sync Architecture (`future-you-android/`)

- **Local persistence:** Room `FutureYouDatabase` (`version = 4`), explicit migrations `MIGRATION_1_2`, `MIGRATION_2_3`, `MIGRATION_3_4`, **zero destructive fallback**.
- **Pending Play Score Queue (`pending_play_score_sync`):**
  - `syncState`: `PENDING` | `CONFLICT_FAILED` | `SYNCED`.
  - Transient errors (`408`, `429`, `5xx`, `IOException`): remain `PENDING`, retry with bounded exponential backoff (`30s` base, `MAX_AUTO_RETRY_ATTEMPTS = 5`) via WorkManager (`ProgressSyncWorker`).
  - `401` (`AUTH_EXPIRED`) after forced refresh: row preserved in `PENDING`, worker returns `Result.failure()`, UI surfaces `AUTH_REQUIRED`.
  - Permanent `409` / `4xx`: quarantined to `CONFLICT_FAILED`, original `sessionId` and payload preserved, excluded from automatic retry queries, surfaced in Play (`CONFLICT_FAILED` banner) and Learn (`Sync issue` chip).
- **Account Isolation (`LOCAL_SCOPE`):**
  - Signed-out progress writes under `LOCAL_SCOPE = "local"`.
  - On sign-in, `mergeLocalScopeIntoUser(userId)` merges `LOCAL_SCOPE` into `userId` and **clears migrated `LOCAL_SCOPE` rows** (`deleteLearnProgressForScope`, `deletePlayLevelProgressForScope`, `deletePlayUserStateForScope`) and re-scopes `pending_play_score_sync` rows — preventing a subsequent account signing in on the same device from inheriting the previous user's offline progress. *(Stage 5 fix.)*

---

## 3. Website Sync Architecture (`frontend/`)

- **Single Supabase client:** `frontend/src/lib/api.ts` re-exports `supabase` and `supabaseUrl` from `@/integrations/supabase/client` (eliminates duplicate GoTrue client / session lock races across `api.ts` and `analytics.ts`). *(Stage 5 fix.)*
- **Durable pending queue (`pendingPlayScores.ts`):** Keyed per `userId`, preserves original `sessionId` across retries, surfaces storage persistence failures via `xpBreakdown`.
- **Leaderboard contract (`Play.tsx`):** Consumes actual `api.fetchLeaderboard` shape (`user_id`, `name`, `score`, `stars`, `xp`, `recorded_at`, `demo`), computing `isMe = Boolean(user?.id && entry.user_id === user.id)`. *(Stage 5 fix.)*
- **Learn cloud sync (`cloudProgress.ts`):** Typed directly against `Database['public']['Tables']['learn_progress']`, preserves remote `current_card_index` and earliest `completed_at`. *(Stage 5 fix.)*
- **Learn card/block persistence (`learnProgress.ts` + `LearnLessonPage.tsx` + `LearnCourse.tsx`):** Implemented on the reconciled `/learn/:lessonId` course route.
  - Local storage keys are scoped per Supabase UUID (or `anon` when signed out): `learn:<userId|anon>:<canonicalLessonId>` and `learn:<userId|anon>:last-active`.
  - Every section advance persists `currentCardIndex = max(prev, next)` immediately (offline-safe) and resumes at the clamped index on remount; cloud upsert is debounced (`1.5s`) and flushed on `online`, `visibilitychange`, unmount, completion, and user switch.
  - Completion sets sticky `done = true` once and preserves the earliest valid `completedAt`; records merge monotonically (`max` index/stars/xp, earliest timestamp, `done || done`).
  - Legacy unscoped `learn:<id>` keys, PR #33 long-slug aliases, shared-content legacy aliases, and `learn:last-active` migrate once into the active scope (including first sign-in migration of `anon` progress, with `anon` keys deleted so a second account cannot inherit them).
  - Failed Supabase sync (`syncLearnProgressWithSupabase` returns `null`) keeps the local state and per-user pending queue (`learn-pending-sync:<userId>`) for idempotent retry; successful sync clears the queue and canonicalizes any cloud alias IDs into canonical lesson IDs.

---

## 4. Resolved & Remaining Deferred Items

- **PR #33 Learn reconciliation (resolved in cross-platform integration):** PR #33's structured 18-lesson course is integrated into the canonical route `/learn/:lessonId` using canonical shared-content lesson IDs. Legacy `/learn/<legacy-id>` and `/learn/flash/:id` URLs redirect via canonical/PR #33 alias maps; the prototype `FillerWordsLesson.tsx` / `PaceLesson.tsx` route files remain in the repository but are no longer mounted. PR #25 voice-demo assets remain a separate open PR and were not merged.
- **Room `exportSchema = true`:** Currently `false` in `FutureYouDatabase.kt`; enabling generated JSON schema snapshots (`room.schemaLocation`) is safe to schedule with the next Android schema bump (`v4 -> v5`).
- **Intentional account resets:** Generic monotonic merge never deletes progress; explicit reset flows must use a dedicated authenticated API/RPC action outside background sync.
