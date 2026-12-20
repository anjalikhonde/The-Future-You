# Shared Content (Canonical Cross-Platform Source)

Single source of truth for *The Future You* curriculum, play levels, scoring configuration, progression, JSON Schemas, and golden test vectors. Consumed by the Website (`frontend/`), Native Android (`future-you-android/`), and Backend (`backend/local-processor/`).

## Layout

| Path | Purpose | Platforms |
|---|---|---|
| `version.json` | Schema/content version manifest and integrity counts | Web, Android |
| `learn/lessons.json` | 18 canonical Learn lessons with the preserved 7-card contract (`hook` … `recap`), legacy aliases, and standalone legacy routes | Web, Android |
| `learn/course-blocks.json` | Additive rich Learn course blocks for the canonical 18 lesson IDs (Web `LearnCourse`); optional for Android | Web only |
| `play/levels.json` | 18 Play levels, 35 badges, quick quizzes, task badge mapping | Web, Android |
| `scoring/play-scoring.json` | Voice/filler/star/breakdown/quiz/XP scoring config | Web, Android, Backend |
| `scoring/progression.json` | 10 player ranks, streak multipliers, milestone badges | Web, Android, Backend |
| `scoring/test-vectors.json` | 111 golden vectors across 14 calculation domains | Web Vitest, Android JUnit, Backend tests (stars/validation) |
| `schemas/` | Draft 2020-12 JSON Schemas | Validation |
| `scripts/validate.mjs` | Schema + cross-catalog + course-block referential checks | CI, local |
| `scripts/validate.test.mjs` | Positive/negative validator and Android asset parity tests | CI, local |
| `scripts/sync-android-assets.mjs` | Deterministic sync and `--check` drift detection for the 5 Android assets | CI, local |

## Canonical Lesson IDs & Aliases

The canonical IDs `seven-cs`, `eye-contact-body-language`, `prep-structure`, and `storytelling-car` are never renamed. Legacy URLs and storage keys resolve through aliases:

- `posture-and-body-language` → `eye-contact-body-language`
- `voice-energy-and-volume` → `voice-3p`
- `structuring-your-thoughts` → `prep-structure`
- `habits-to-stop` → `five-habits-to-stop`
- `storytelling-with-car` → `storytelling-car`
- `tone-and-expression` → `using-humor`
- `cutting-filler-words` → `clean-speech` (standalone legacy route)
- `finding-your-pace` → `steady-pace` (standalone legacy route)
- PR #33 rich-course long slugs (`seven-cs-of-communication`, `eye-contact-and-body-language`, `prep-structure-your-answer`, `storytelling-with-car`) → canonical IDs

## Editing Workflow

1. Edit only files under `shared-content/` (and bump `version.json` / document `contentVersion` when content changes).
2. Validate and sync Android assets:
   ```bash
   node shared-content/scripts/validate.mjs
   node shared-content/scripts/sync-android-assets.mjs
   node shared-content/scripts/sync-android-assets.mjs --check
   node --test shared-content/scripts/validate.test.mjs
   ```
3. Commit `shared-content/` together with `future-you-android/app/src/main/assets/shared-content/` (the 5 synced files: `version.json`, `learn/lessons.json`, `play/levels.json`, `scoring/play-scoring.json`, `scoring/progression.json`).

`learn/course-blocks.json` is Web-only and additive; it is intentionally not packaged into Android assets, and Android continues to consume the 7-card `learn/lessons.json` contract.
