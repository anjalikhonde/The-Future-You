# The Future You

AI communication-coaching web app. Frontend: React + Vite + TypeScript (in `frontend/`), Tailwind + shadcn/ui. Dev server runs at localhost:8081.

## Folder layout
- `frontend/src/pages` has one file per page (Learn.tsx, Home.tsx, ...).
- `frontend/src/components` has shared UI (home, play, companion, ui).
- `backend/` is NOT part of my task.

## Learn mode rules (my task, branch: learn-mode)
- Work only on Learn mode. Do NOT touch `src/components/play`, `backend/`, or any Play mode files (a teammate owns them).
- Put new Learn mode UI in `src/components/learn` and lesson content in `src/data/lessons.ts`.
- Use TypeScript types `Lesson` and `Card`. Card kinds: hook, concept, flip, saythis, quiz, tryit, recap.
- Every lesson has exactly 7 cards, in that order.
- Never invent lesson text. Use only what is in `lessons.ts`.
- One small task per request. Don't install new libraries without asking me first.
- Never read or print `.env` files or secret keys.
- Keep replies short, with no emojis. Just list the files you changed.

- `src/components/learn/LessonPlayer.tsx` is finished. Do NOT change its design or animations.
- framer-motion is already installed. Do not install anything else.
- Lesson text is in `Docs/learn-content.md` (inside the frontend folder). Copy it exactly and never reword it.
- Put the new flashcard content in `src/data/flashLessons.ts`, not `lessons.ts`.
- Comment every line of code in plain English.