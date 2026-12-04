# 🧪 The Future You — Learn Mode Lessons Prototype (Anjali's 12 Lessons)

> Prototype content from Anjali's communication notes.
> Mapping target: Learn mode lessons ↔ Gamification bot tasks (Play mode).

## 📋 The 12 Lessons (Easy / Medium / Hard)

### Easy
1. **Tongue Twisters (Articulation Warm-up)**
   - Summary: Warm up mouth before speaking (like stretching before a workout). Clear speech needs tongue, lips, jaw. Twisters: "Unique New York", "Red lorry, yellow lorry", "I scream, you scream, we all scream for ice cream". Repeat 5x, slow first, then faster. 1 min before call/presentation/interview. Result: clearer words + confident first sentence.

2. **The 7 Cs of Communication**
   - Summary: Checklist before speaking or writing. Completeness; Conciseness & Clarity; Concreteness & Correctness; Consideration & Courtesy. Self-check: which C did I miss?

### Medium
3. **Starting a Conversation**
   - Summary: Skip boring small talk, get to the point faster. Find a "me-too" for common ground. Give a unique compliment ("your smile reaches your eyes"), not generic. Ask for an opinion about something simple. Be present: eye contact + use their name. Talk about places, animals, things.

4. **Eye Contact and Body Language**
   - Summary: Body language helps understand what people really want to say/know. Hold more eye contact while LISTENING than speaking. While speaking, move eyes across right, left, center so everyone feels included. Power posture: spine straight, hands moving/visible, face relaxed. Stop fidgeting. Practice in mirror/record.

5. **Voice 3P: Pitch, Pace, Pause**
   - Summary: Pitch = high/low you speak; vary it, don't sound flat. Pace = speed; not too fast, not too slow. Pause = short silence before/after key points. Record + playback check. Fix one P at a time.

6. **PREP: Structure Your Answer**
   - Summary: Don't over-explain; long answers lose people. P = Point (main point first). R = Reason (one clear reason). E = Example (real example). Start strong, end strong. Use for interviews, viva, group discussions.

7. **Listen Like a Pro**
   - Summary: Good speakers listen first. Empathy: understand emotions, not just words. Say their name while speaking (sweetest sound to them). Echoing: repeat their last word/phrase, then attach your thought. Level down: see their point from their level. Result: people feel heard and open up.

### Hard
8. **Five Habits to Stop**
   - Summary: Over-explaining; fidgeting; asking permission ("is it okay if I..."); avoiding hard conversations; being inconsistent. Pick one habit to fix this week.

9. **Storytelling with CAR**
   - Summary: Stories stick better than facts. C = Conflict (start with problem/challenge). A = Action (what you did). R = Result (what changed). For "tell me about a time" interview answers. Keep it short: one conflict, one action, one result.

10. **Using Humor**
    - Summary: Humor makes you more likable/memorable. Switch to funny part at the right moment. Keep it light, never make fun of the other person. Read the room first; if serious, hold back. Small + relatable beats big + forced. Practice: add one funny line to a story you already tell.

11. **Staying Calm in Conflict**
    - Summary: Don't react, respond. 4P method: Pause, Process, Plan, Proceed. Broken record technique: calmly repeat the thing you're serious about.

12. **Thinking Fast Under Pressure**
    - Summary: 3-second clarity pause before answering. 3-2-1 rule: 3 steps, 2 types, 1 thing. Speak on random topic for 2 min/day. Use PREP while thinking. Don't panic if you lose your point; pause and restart with one solid point.

---

## 🔗 Lesson ↔ Bot Task Mapping (live 12-level ladder)

| # | Lesson | Stage | ↔ Bot Task | Play Level | Task Type | Status |
|---|---|---|---|---|---|---|
| 1 | Tongue Twisters | Easy | Twist & Speak | L1 | Articulation | Coming soon |
| 2 | The 7 Cs | Easy | Seven-Check | L2 | Clarity | Coming soon |
| 3 | Starting a Conversation | Medium | Open Strong | L3 | Conversation | Coming soon |
| 4 | Eye Contact & Body Language | Medium | Locked In | L4 | Eye Contact | Built |
| 5 | Voice 3P — Pitch, Pace, Pause | Medium | Three-P Tune | L5 | Voice | Built |
| 6 | PREP — Structure Your Answer | Medium | PREP Answer | L6 | Structure | Built |
| 7 | Listen Like a Pro | Medium | Echo & Empathize | L7 | Listening | Coming soon |
| 8 | Five Habits to Stop | Hard | Habit Break | L8 | Habits | Built |
| 9 | Storytelling with CAR | Hard | CAR Story | L9 | Storytelling | Coming soon |
| 10 | Using Humor | Hard | Light Touch | L10 | Humor | Built |
| 11 | Staying Calm in Conflict | Hard | Calm Response | L11 | Composure | Coming soon |
| 12 | Thinking Fast Under Pressure | Hard | Fast & Clear | L12 | Pressure | Coming soon |

---

## 🧪 Prototype Lesson Flow Idea (Duolingo-style steps)

- Each lesson could have steps like the existing FillerWordsLesson prototype:
  - Step 0: concept/summary.
  - Step 1: quick practice (slider / game / demo).
  - Step 2: "Try the bot task in Play mode" → links to `/play`.
- Each lesson completion could award a task badge or XP.

---

## ✅ What We Did Before (context for this prototype)

- Built **Gamification bot tasks**: 12 levels in Anjali's order, each with `PlayTask { type, durationSec, title, instruction }` (articulation, clarity, conversation, eye_contact, voice, structure, listening, habits, storytelling, humor, composure, pressure).
- Added **task badges** for all 12 task types + `TASK_BADGE_IDS`.
- Built **leaderboard** + score save (`play_scores` migration, `POST /api/play/score`, `GET /api/leaderboard/:levelId`).
- Built **AnimatedBotCharacter** (blinks, talks, task glow) wired into CompanionChat.
- Added **`playLevelId`** mapping on learn lessons → bot tasks.
- Created **master content list** (`docs/CONTENT_MASTER_LIST.md`).
- Merged latest `origin/main` into `play-mode` (merge commit `293abef`).

---

## 🎯 Next Step

Show this prototype to the user → decide which of the 12 lessons to build first / adapt → then add the planned content.
