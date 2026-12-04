# 🎯 The Future You — Master Content List (Learn + Gamification)

> **One list. Two modes. Same content.**
> - **Learn mode** = content/theory (Anjali's side).
> - **Gamification mode** = bot tasks + game layer (your side).
> - The rule: **12 gamification bot tasks ↔ 12 Learn lessons**, one per task, in Anjali's **Easy → Medium → Hard** order.
> - **L1 is Tongue Twisters**, exactly as Anjali's sequence starts.

---

## 🤖 GAMIFICATION MODE — THE 12 BOT TASKS (your side)

Every Play level is a Duolingo-style **bot task** the AI companion delivers through video.

| # | Play Level | Bot Task | Task Type | Duration | What the User Does |
|---|---|---|---|---|---|
| 1 | L1 · Easy | Tongue Twisters — “Twist & Speak” | Articulation | ~20s | Say “Unique New York”, “Red lorry, yellow lorry”, “I scream…” slow, then faster |
| 2 | L2 · Easy | The 7 Cs — “Seven-Check” | Clarity | ~30s | Make one complete, concise, courteous point with a concrete detail |
| 3 | L3 · Medium | Starting a Conversation — “Open Strong” | Conversation | ~45s | Open with a “me-too” moment, unique compliment, or opinion question |
| 4 | L4 · Medium | Eye Contact & Body Language — “Locked In” | Eye Contact | ~45s | Hold camera gaze, sit tall, hands visible, stop fidgeting |
| 5 | L5 · Medium | Voice 3P — “Three-P Tune” | Voice | ~60s | Vary pitch, keep a steady pace, pause before key points |
| 6 | L6 · Medium | PREP — “PREP Answer” | Structure | ~60s | Point → Reason → Example → Point, no over-explaining |
| 7 | L7 · Medium | Listen Like a Pro — “Echo & Empathize” | Listening | ~60s | Echo their key phrase, show empathy, keep your point short |
| 8 | L8 · Hard | Five Habits to Stop — “Habit Break” | Habits | ~60s | Name one habit to drop and the replacement behaviour |
| 9 | L9 · Hard | Storytelling with CAR — “CAR Story” | Storytelling | ~90s | One Conflict, one Action, one Result |
| 10 | L10 · Hard | Using Humor — “Light Touch” | Humor | ~60s | Land one light, relatable funny line; never punch down |
| 11 | L11 · Hard | Staying Calm in Conflict — “Calm Response” | Composure | ~90s | 4P (Pause, Process, Plan, Proceed) + broken record |
| 12 | L12 · Hard | Thinking Fast Under Pressure — “Fast & Clear” | Pressure | ~90s | 3-second pause, then 3-2-1 rule; keep one solid point |

**Task badges earned per task type:** Articulation → 👅 Crisp Speaker · Clarity → ✅ Clear & Concise · Conversation → 💬 Ice Breaker · Eye Contact → 👀 Lock In · Voice → 🎵 Voice Player · Structure → 🧱 Structured Mind · Listening → 👂 Deep Listener · Habits → 🚫 Habit Breaker · Storytelling → 📖 Storyteller · Humor → 😄 Warm Wit · Composure → 😌 Composure Elite · Pressure → ⚡ Pressure Player.

**Game layer already built:** XP + streak multipliers · task badges · community leaderboard (`play_scores` → `POST /api/play/score` → `GET /api/leaderboard/:levelId`) · animated bot character (blinking / talking / task glow) · certificate + score comparison on level clear.

---

## 📖 LEARN MODE — THE 12 LESSONS (Anjali's side)

Same 12 topics, same order, one lesson per bot task.

| # | Stage | Learn Lesson | ↔ Bot Task | Play Level | Task Type | Status |
|---|---|---|---|---|---|---|
| 1 | Easy | Tongue Twisters (articulation warm-up) | Tongue Twisters | L1 | Articulation | Coming soon |
| 2 | Easy | The 7 Cs of Communication | The 7 Cs | L2 | Clarity | Coming soon |
| 3 | Medium | Starting a Conversation | Starting a Conversation | L3 | Conversation | Coming soon |
| 4 | Medium | Eye Contact & Body Language | Eye Contact & Body Language | L4 | Eye Contact | Built |
| 5 | Medium | Voice 3P — Pitch, Pace, Pause | Voice 3P | L5 | Voice | Built |
| 6 | Medium | PREP — Structure Your Answer | PREP | L6 | Structure | Built |
| 7 | Medium | Listen Like a Pro | Listen Like a Pro | L7 | Listening | Coming soon |
| 8 | Hard | Five Habits to Stop | Five Habits to Stop | L8 | Habits | Built |
| 9 | Hard | Storytelling with CAR | Storytelling with CAR | L9 | Storytelling | Coming soon |
| 10 | Hard | Using Humor | Using Humor | L10 | Humor | Built |
| 11 | Hard | Staying Calm in Conflict | Staying Calm in Conflict | L11 | Composure | Coming soon |
| 12 | Hard | Thinking Fast Under Pressure | Thinking Fast Under Pressure | L12 | Pressure | Coming soon |

**Built learn-pages that slot into this list:** Eye Contact & Body Language (L4) · Voice 3P / Voice Energy & Volume (L5) · PREP / Structuring Your Thoughts (L6) · Five Habits to Stop / Cutting Filler Words (L8) · Using Humor / Tone & Expression (L10).

---

## 🔁 THE UNIFIED CONTENT FLOW

```
Learn Lesson (theory) → Bot Task (gameplay) → Video Task (camera/upload) → Fast baseline score → XP / Stars / Task Badges / Certificate / Community Leaderboard
```

---

## ✅ Status

- **Gamification mode (bot tasks):** ✅ done — 12 tasks in Anjali’s order, animated bot, badges, leaderboard, score save, certificate.
- **Learn mode:** 12 lesson slots in Anjali’s order; 5 real pages built, 7 marked “Coming soon”.
- **Sequence:** Easy (L1–L2) → Medium (L3–L7) → Hard (L8–L12). L1 = Tongue Twisters.

---

Send this list to Anjali → she fills the 7 pending Learn lessons → both modes keep feeding the same single content pipeline. 🚀
