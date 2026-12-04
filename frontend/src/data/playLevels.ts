// Play Mode — Level System Data
// The 12-level game ladder for the Play Mode, following Anjali's Easy → Medium → Hard order.

export type PlayTaskType =
  | 'articulation'
  | 'clarity'
  | 'conversation'
  | 'eye_contact'
  | 'voice'
  | 'structure'
  | 'listening'
  | 'habits'
  | 'storytelling'
  | 'humor'
  | 'composure'
  | 'pressure';

export interface PlayTask {
  type: PlayTaskType;
  /** Task duration in seconds the user must complete (e.g. eye contact, stability hold). */
  durationSec: number;
  title: string;
  /** The spoken task instruction the bot gives the user. */
  instruction: string;
}

/** The kind of mini-game the player actually plays on a level. */
export type GameKind =
  | 'karaoke'
  | 'swipe_quiz'
  | 'pitch_builder'
  | 'posture_hold'
  | 'say_three_ways'
  | 'drag_order'
  | 'listening_quiz'
  | 'filler_hunt'
  | 'breathing'
  | 'curveball';

/** How much camera a level needs, if any. */
export type CameraMode = 'none' | 'live' | 'record';

export interface QuizItem {
  text: string;
  /** true = this statement is a good example, false = it is a bad one. */
  answer: boolean;
  explain: string;
}

export interface OrderItem {
  id: string;
  label: string;
  hint: string;
}

export interface ChoiceItem {
  text: string;
  correct?: boolean;
}

/**
 * Gameplay metadata for a level. Every level is a different toy — quiz,
 * karaoke, breathing, posture hold — so the ladder never feels like
 * "record another video" twelve times in a row.
 */
export interface PlayGame {
  kind: GameKind;
  /** Short name of the mini-game, e.g. "Twist & Speak". */
  label: string;
  /** One-line explanation shown on the level card. */
  summary: string;
  camera: CameraMode;
  needsMic: boolean;
  /** Target length of the spoken round (seconds). 0 = no speaking round. */
  speakSeconds: number;
  phrases?: string[];
  quiz?: QuizItem[];
  order?: OrderItem[];
  choices?: ChoiceItem[];
  prompt?: string;
  /** Sentence used by the Filler Hunt mini-game. */
  fillers?: string;
  emotions?: string[];
  topics?: string[];
  /** 4–5 short, specific challenges the speaker must cover in the round. */
  challenges?: string[];
}

/** Step-by-step coaching shown to the player before and during a level. */
export interface PlayGuide {
  /** The confidence outcome this level trains — not an English lesson. */
  confidence: string;
  /** Ordered "what you'll do" steps, specific enough that nobody has to guess. */
  steps: string[];
  /** A model answer so the player hears what a good response sounds like. */
  example: string;
}

/** One line in the transparent score breakdown. */
export interface ScorePart {
  label: string;
  points: number;
  max: number;
  detail: string;
}

/** Full explanation of how a score was earned. */
export interface ScoreBreakdown {
  total: number;
  parts: ScorePart[];
}

export interface PlayLevel {
  id: string;
  level: number;
  title: string;
  tagline: string;
  category: string;
  emoji: string;
  difficulty: number; // 1 - 10
  prompt: string;
  task: PlayTask;
  /** The interactive mini-game for this level. */
  game: PlayGame;
  /** Step-by-step plan Mochi walks the player through. */
  guide?: PlayGuide;
  durationTargetSec: number;
  focusMetrics: string[];
  unlockAfterScore: number; // minimum overall score required to clear & unlock next
  xpReward: number; // XP awarded on clear
  badge: string; // badge earned on clear
}

export const PLAY_LEVELS: PlayLevel[] = [
  // ───────────────────────────── EASY ─────────────────────────────
  {
    id: 'level-1',
    level: 1,
    title: 'Tongue Twisters',
    tagline: 'Warm up your mouth',
    category: 'Easy · Articulation',
    emoji: '👅',
    difficulty: 1,
    prompt: 'Warm up your articulators before you speak. Read at least five of these seven tongue twisters slowly and clearly, then pick up the pace. Every line stays on screen while you record.',
    task: {
      type: 'articulation',
      durationSec: 45,
      title: 'Twist & Speak',
      instruction: 'Say at least five of the seven tongue twisters out loud — slow first, then faster. You have a full 45 seconds; read them from the list on screen while you record.',
    },
    game: {
      kind: 'karaoke',
      label: 'Tongue Twister Karaoke',
      summary: 'Read each twister as it lights up, then record your best take.',
      camera: 'none',
      needsMic: true,
      speakSeconds: 45,
      phrases: [
        'Unique New York',
        'Red lorry, yellow lorry',
        'I scream, you scream, we all scream for ice cream',
        'She sells seashells by the seashore',
        'Peter Piper picked a peck of pickled peppers',
        'How much wood would a woodchuck chuck',
        'Six sleek swans swam swiftly south',
      ],
      prompt: 'Say at least five of the seven tongue twisters. The full list stays below — read it while you record. You have 45 seconds, so slow first, then faster.',
    },
    durationTargetSec: 45,
    focusMetrics: ['clarity', 'articulation'],
    unlockAfterScore: 50,
    xpReward: 50,
    badge: 'Twister Tongue',
  },
  {
    id: 'level-2',
    level: 2,
    title: 'The 7 Cs of Communication',
    tagline: 'Make every word count',
    category: 'Easy · Clarity',
    emoji: '✅',
    difficulty: 2,
    prompt: 'Explain your favourite hobby or your job so it hits the 7 Cs: complete, concise, clear, concrete, correct, considerate and courteous. Around 30 seconds.',
    task: {
      type: 'clarity',
      durationSec: 30,
      title: 'Seven-Check',
      instruction: 'Make one clear point, support it with a concrete detail, and keep it complete, concise and courteous for about 30 seconds.',
    },
    game: {
      kind: 'swipe_quiz',
      label: '7 Cs Swipe Quiz',
      summary: 'Decide if each line follows the 7 Cs. No camera, no pressure.',
      camera: 'none',
      needsMic: false,
      speakSeconds: 0,
      quiz: [
        { text: '"The meeting is at 3 PM in Room 2."', answer: true, explain: 'Clear, concrete and correct.' },
        { text: '"We should maybe do something soon-ish, if that works?"', answer: false, explain: 'Vague and unsure — fails clarity and concision.' },
        { text: '"Your report was late again because you never plan."', answer: false, explain: 'Blames the person — not courteous or considerate.' },
        { text: '"I will send the draft by Friday and flag the two open questions."', answer: true, explain: 'Complete, concrete and courteous.' },
        { text: '"Our app is better than theirs, obviously."', answer: false, explain: 'No evidence — not concrete or correct.' },
        { text: '"Quick recap: one goal, two owners, three deadlines."', answer: true, explain: 'Concise, clear and complete.' },
        { text: '"Can you repeat that? I zoned out."', answer: false, explain: 'Honest, but not considerate.' },
      ],
    },
    durationTargetSec: 30,
    focusMetrics: ['clarity', 'structure'],
    unlockAfterScore: 52,
    xpReward: 55,
    badge: 'Seven-C Master',
  },

  // ──────────────────────────── MEDIUM ────────────────────────────
  {
    id: 'level-3',
    level: 3,
    title: 'Starting a Conversation',
    tagline: 'Skip the boring small talk',
    category: 'Medium · Connection',
    emoji: '💬',
    difficulty: 3,
    prompt: 'Practice a real opener: a "me-too" moment, a unique compliment, or a simple opinion question. Be present, use their name, and get to the point faster. Around 45 seconds.',
    task: {
      type: 'conversation',
      durationSec: 60,
      title: 'Open Strong',
      instruction: 'Start a conversation with a real opener — common ground, a unique compliment, or an opinion question — and stay warm for a full 60 seconds.',
    },
    game: {
      kind: 'pitch_builder',
      label: 'Pick the Opener',
      summary: 'Choose the warmest opener, then cover all five challenges out loud.',
      camera: 'none',
      needsMic: true,
      speakSeconds: 60,
      choices: [
        { text: '"I loved your talk on habits — what made you start?"', correct: true },
        { text: '"So... what do you do?"' },
        { text: '"You look tired. Long week?"' },
      ],
      prompt: 'Deliver the opener out loud, then cover all five conversation challenges. Warm, curious, and specific.',
      challenges: [
        'Open with a question nobody can answer in one word.',
        'Use their name once, naturally.',
        'Share a “me too” moment in a single sentence.',
        'Compliment something they chose or did — not their looks.',
        'Close by asking for a story, not a yes/no answer.',
      ],
    },
    durationTargetSec: 60,
    focusMetrics: ['confidence', 'connection'],
    unlockAfterScore: 55,
    xpReward: 60,
    badge: 'Conversation Opener',
  },
  {
    id: 'level-4',
    level: 4,
    title: 'Eye Contact & Body Language',
    tagline: 'Presence speaks first',
    category: 'Medium · Presence',
    emoji: '👀',
    difficulty: 4,
    prompt: 'Hold four posture checkpoints on camera — tall spine, relaxed shoulders, level chin, planted feet. This is the calm presence people see before you even speak.',
    task: {
      type: 'eye_contact',
      durationSec: 32,
      title: 'Locked In',
      instruction: 'Hold each posture cue for 8 seconds — tall spine, shoulders down, chin level, feet planted — and keep breathing.',
    },
    game: {
      kind: 'posture_hold',
      label: 'Tall & Clear',
      summary: 'Four live posture checkpoints, 8 seconds each. No recording saved.',
      camera: 'live',
      needsMic: false,
      speakSeconds: 0,
      prompt: 'Do four checkpoints — one cue at a time. The tall-meter fills while you hold.',
      challenges: [
        'Sit tall — imagine a string lifting the crown of your head.',
        'Let your shoulders drop away from your ears.',
        'Keep your chin level and your face soft.',
        'Plant both feet and keep your hands visible.',
      ],
    },
    durationTargetSec: 45,
    focusMetrics: ['eye contact', 'posture', 'confidence'],
    unlockAfterScore: 58,
    xpReward: 65,
    badge: 'Presence Pro',
  },
  {
    id: 'level-5',
    level: 5,
    title: 'Voice 3P — Pitch, Pace, Pause',
    tagline: 'Make your voice land',
    category: 'Medium · Voice',
    emoji: '🎵',
    difficulty: 5,
    prompt: 'Tell a short story while playing with the 3 Ps: vary your pitch, keep a steady pace, and pause before key points. Around 60 seconds.',
    task: {
      type: 'voice',
      durationSec: 60,
      title: 'Three-P Tune',
      instruction: 'Use the 3 Ps — vary your pitch, keep a comfortable pace, and pause before important words — for about 60 seconds.',
    },
    game: {
      kind: 'say_three_ways',
      label: 'Say It 3 Ways',
      summary: 'Say one line happy, then calm, then confident — and hear the difference.',
      camera: 'none',
      needsMic: true,
      speakSeconds: 60,
      emotions: ['Happy 😄', 'Calm 😌', 'Confident 😎'],
      prompt: 'Say the line three ways, then run the full voice workout below — you have 60 seconds.',
      challenges: [
        'Say the same sentence with three different emotions.',
        'Pause for a full second before your key word.',
        'Speed up for excitement, then slow right down.',
        'Drop your pitch on the final word of each idea.',
        'Repeat your best line once — louder and more confident.',
      ],
    },
    durationTargetSec: 60,
    focusMetrics: ['pitch', 'pacing', 'pauses'],
    unlockAfterScore: 61,
    xpReward: 70,
    badge: 'Voice Artist',
  },
  {
    id: 'level-6',
    level: 6,
    title: 'PREP — Structure Your Answer',
    tagline: 'Point, Reason, Example, Point',
    category: 'Medium · Structure',
    emoji: '🧱',
    difficulty: 6,
    prompt: 'Answer an interview-style question using PREP: Point, Reason, Example, Point. Do not over-explain — start strong and end strong. Around 60 seconds.',
    task: {
      type: 'structure',
      durationSec: 60,
      title: 'PREP Answer',
      instruction: 'Answer with PREP: state your Point, give one Reason, add one Example, then restate the Point. About 60 seconds.',
    },
    game: {
      kind: 'drag_order',
      label: 'Build the Answer',
      summary: 'Tap the PREP cards into the right order, then say your answer.',
      camera: 'none',
      needsMic: true,
      speakSeconds: 60,
      order: [
        { id: 'point', label: 'Point', hint: 'State your answer in one line.' },
        { id: 'reason', label: 'Reason', hint: 'Explain why you think it.' },
        { id: 'example', label: 'Example', hint: 'Give one concrete proof.' },
        { id: 'point2', label: 'Point again', hint: 'Restate the answer, stronger.' },
      ],
      prompt: 'Answer out loud: "Should remote work be the default?" Use PREP and cover all five challenges.',
      challenges: [
        'Give your Point in one sentence — no warm-up.',
        'Back it with one Reason, not three.',
        'Add one concrete Example with a number or a name.',
        'Restate the Point in different words.',
        'Now do it again in 20 seconds — tighter.',
      ],
    },
    durationTargetSec: 60,
    focusMetrics: ['structure', 'clarity'],
    unlockAfterScore: 64,
    xpReward: 75,
    badge: 'PREP Master',
  },
  {
    id: 'level-7',
    level: 7,
    title: 'Listen Like a Pro',
    tagline: 'Hear people, not just words',
    category: 'Medium · Listening',
    emoji: '👂',
    difficulty: 7,
    prompt: 'Practice active listening out loud. Summarize a recent conversation, echo the other person\'s last phrase, and show empathy while keeping your own point short. Around 60 seconds.',
    task: {
      type: 'listening',
      durationSec: 60,
      title: 'Echo & Empathize',
      instruction: 'Retell a recent conversation, echo a key phrase from the other person, and show you understood their feeling. About 60 seconds.',
    },
    game: {
      kind: 'listening_quiz',
      label: 'Listen Like a Pro',
      summary: 'Spot the response that actually listens, then try an echo out loud.',
      camera: 'none',
      needsMic: true,
      speakSeconds: 60,
      quiz: [
        { text: '"So what I hear is: you felt rushed when the deadline moved."', answer: true, explain: 'Reflects the feeling and the fact.' },
        { text: '"Anyway, back to my point..."', answer: false, explain: 'Steamrolls the other person.' },
        { text: '"That happened to me too — one time I..."', answer: false, explain: 'Turns the focus back to you.' },
        { text: '"You said the client kept changing scope. That sounds exhausting."', answer: true, explain: 'Echoes their words and names the feeling.' },
        { text: '"You are overreacting."', answer: false, explain: 'Dismisses the feeling.' },
      ],
      prompt: 'Echo a real recent conversation, then cover all five listening challenges — 60 seconds.',
      challenges: [
        'Summarise what the other person said in one line.',
        'Echo one exact phrase they used.',
        'Name their feeling out loud.',
        'Ask one follow-up that goes deeper.',
        'Keep your own opinion out until the very end.',
      ],
    },
    durationTargetSec: 60,
    focusMetrics: ['listening', 'empathy'],
    unlockAfterScore: 67,
    xpReward: 80,
    badge: 'Active Listener',
  },

  // ───────────────────────────── HARD ─────────────────────────────
  {
    id: 'level-8',
    level: 8,
    title: 'Five Habits to Stop',
    tagline: 'Drop what holds you back',
    category: 'Hard · Habits',
    emoji: '🚫',
    difficulty: 8,
    prompt: 'Name one habit you want to stop — over-explaining, fidgeting, asking permission, avoiding hard talks or being inconsistent. Say why it hurts you and what you will do instead. Around 60 seconds.',
    task: {
      type: 'habits',
      durationSec: 60,
      title: 'Habit Break',
      instruction: 'Talk about one habit you are dropping and the replacement behaviour you will use instead. Stay honest and direct for about 60 seconds.',
    },
    game: {
      kind: 'filler_hunt',
      label: 'Filler Hunt',
      summary: 'Tap every "um", "uh" and "like" before the timer runs out.',
      camera: 'none',
      needsMic: true,
      speakSeconds: 60,
      fillers: 'So, um, I basically think, like, we should, uh, start the project, you know, maybe next week.',
      prompt: 'Say the sentence again clean, then work through all five habit challenges — 60 seconds.',
      challenges: [
        'Name the habit you are dropping in five words or fewer.',
        'Say the exact moment it usually shows up.',
        'Describe the cost — who it hurts and how.',
        'State the replacement behaviour as a clear action.',
        'Say your clean version once with zero fillers.',
      ],
    },
    durationTargetSec: 60,
    focusMetrics: ['self-awareness', 'confidence'],
    unlockAfterScore: 70,
    xpReward: 90,
    badge: 'Habit Breaker',
  },
  {
    id: 'level-9',
    level: 9,
    title: 'Storytelling with CAR',
    tagline: 'Conflict, Action, Result',
    category: 'Hard · Storytelling',
    emoji: '📖',
    difficulty: 9,
    prompt: 'Tell a short personal story using CAR: Conflict, Action, Result. One conflict, one action, one result — around 90 seconds.',
    task: {
      type: 'storytelling',
      durationSec: 90,
      title: 'CAR Story',
      instruction: 'Tell a personal story with a clear Conflict, the Action you took, and the Result. Keep it to one arc for about 90 seconds.',
    },
    game: {
      kind: 'drag_order',
      label: 'Story Puzzle',
      summary: 'Order the CAR cards, then tell your 90-second story on camera.',
      camera: 'record',
      needsMic: true,
      speakSeconds: 90,
      order: [
        { id: 'conflict', label: 'Conflict', hint: 'What went wrong or what was at stake?' },
        { id: 'action', label: 'Action', hint: 'What did you actually do?' },
        { id: 'result', label: 'Result', hint: 'How did it end, and what changed?' },
      ],
      prompt: 'Tell one personal story — Conflict → Action → Result — covering all five challenges in 90 seconds.',
      challenges: [
        'Open with the conflict in one sentence.',
        'Raise the stakes — say what you stood to lose.',
        'Describe the one action you took.',
        'Give the result with a concrete detail.',
        'End on what changed in you.',
      ],
    },
    durationTargetSec: 90,
    focusMetrics: ['storytelling', 'structure', 'pacing'],
    unlockAfterScore: 73,
    xpReward: 100,
    badge: 'CAR Storyteller',
  },
  {
    id: 'level-10',
    level: 10,
    title: 'Using Humor',
    tagline: 'Be memorable, not forced',
    category: 'Hard · Humor',
    emoji: '😄',
    difficulty: 10,
    prompt: 'Add one light, relatable funny line to a story you already tell. Read the room, never make fun of the other person, and keep it short. Around 60 seconds.',
    task: {
      type: 'humor',
      durationSec: 60,
      title: 'Light Touch',
      instruction: 'Tell a short story and land one light, relatable funny line. Keep it warm and never make fun of the other person. About 60 seconds.',
    },
    game: {
      kind: 'pitch_builder',
      label: 'Pick the Punchline',
      summary: 'Choose the line that lands warm, then deliver it in your own voice.',
      camera: 'none',
      needsMic: true,
      speakSeconds: 60,
      choices: [
        { text: '"I have the confidence of a browser with 47 tabs open."', correct: true },
        { text: '"You would know — you are basically the expert at failing."' },
        { text: '"Laugh. That was a joke."' },
      ],
      prompt: 'Deliver the funny line, then one short story around it — cover all five challenges in 60 seconds.',
      challenges: [
        'Set up the story in two sentences.',
        'Land one self-deprecating line — never target someone else.',
        'Pause after the punchline and let it breathe.',
        'Keep a straight face for one beat.',
        'Bring it back to a warm, human point.',
      ],
    },
    durationTargetSec: 60,
    focusMetrics: ['tone', 'timing', 'likability'],
    unlockAfterScore: 76,
    xpReward: 110,
    badge: 'Warm Wit',
  },
  {
    id: 'level-11',
    level: 11,
    title: 'Staying Calm in Conflict',
    tagline: 'Respond, don\'t react',
    category: 'Hard · Composure',
    emoji: '🧘',
    difficulty: 11,
    prompt: 'Role-play a tense conversation. Use the 4P method — Pause, Process, Plan, Proceed — and the broken-record technique to stay calm and repeat your boundary. Around 90 seconds.',
    task: {
      type: 'composure',
      durationSec: 90,
      title: 'Calm Response',
      instruction: 'Stay calm during a tense conversation. Pause, process, plan, then proceed with one clear boundary. About 90 seconds.',
    },
    game: {
      kind: 'breathing',
      label: 'Calm & Grounded',
      summary: 'Breathe in for 4, out for 6. Tap the beat, then hold your boundary.',
      camera: 'none',
      needsMic: true,
      speakSeconds: 90,
      prompt: 'Say the calm line, then run the full conflict workout below — you have 90 seconds.',
      challenges: [
        'Pause for three full seconds before you answer.',
        'Repeat their concern back in your own words.',
        'State your boundary once — no justifying.',
        'Use the broken record: say it again, calmer.',
        'Offer one next step that keeps the peace.',
      ],
    },
    durationTargetSec: 90,
    focusMetrics: ['composure', 'calm', 'boundaries'],
    unlockAfterScore: 80,
    xpReward: 120,
    badge: 'Conflict Cool',
  },
  {
    id: 'level-12',
    level: 12,
    title: 'Thinking Fast Under Pressure',
    tagline: 'The final boss',
    category: 'Hard · Pressure',
    emoji: '⚡',
    difficulty: 12,
    prompt: 'Speak on a random topic for about 90 seconds. Take a 3-second pause, then use the 3-2-1 rule: 3 steps, 2 types, 1 thing. If you lose your point, pause and restart with one solid idea.',
    task: {
      type: 'pressure',
      durationSec: 90,
      title: 'Fast & Clear',
      instruction: 'Take a 3-second pause, then speak on the spot using the 3-2-1 rule. Stay calm and keep one solid point for about 90 seconds.',
    },
    game: {
      kind: 'curveball',
      label: 'Curveball Roulette',
      summary: 'Spin for a surprise topic, get 5 seconds, then answer on camera.',
      camera: 'record',
      needsMic: true,
      speakSeconds: 90,
      topics: [
        'A skill you learned the hard way',
        'The best advice you ignored',
        'A tiny habit that changed your day',
        'Something you changed your mind about',
        'A moment you had to think fast',
        'The most useful thing in your bag',
      ],
      prompt: 'Answer the curveball on the spot, then run all five pressure challenges — you have 90 seconds.',
      challenges: [
        'Pause three seconds — do not fill the silence.',
        'Give three quick steps on the topic.',
        'Name two types or examples.',
        'Close with one solid takeaway.',
        'If you stumble, restart with one clean sentence.',
      ],
    },
    durationTargetSec: 90,
    focusMetrics: ['spontaneity', 'composure', 'clarity'],
    unlockAfterScore: 84,
    xpReward: 150,
    badge: 'Pressure Thinker',
  },
];

/**
 * Step-by-step coaching, written for confidence — not grammar. Each level tells
 * the player exactly what to do, gives a model answer, and names the real-life
 * confidence outcome. Kept separate from the level ladder so it is easy to edit.
 */
const LEVEL_GUIDES: Record<number, PlayGuide> = {
  1: {
    confidence: 'Warm up your voice so nerves do not turn into mumbling or rushing.',
    steps: [
      'Pass the warm-up: read each twister out loud, one at a time.',
      'Tap Next after each line — the list stays on screen, so nothing to memorise.',
      'Then record one take and read the seven lines from the list.',
      'Slow and clear beats fast and messy. You can redo it.',
    ],
    example: 'Slow: "Unique New York." Then faster: "Unique New York, Unique New York." Keep every word separate.',
  },
  2: {
    confidence: 'Say what you mean in one clean shot, so you stop second-guessing yourself.',
    steps: [
      'Read the sentence on the card.',
      'Tap "Fits" if it follows the 7 Cs, or "Not quite" if it breaks them.',
      'Read the one-line reason, then move to the next card.',
      'Finish all seven cards to get your score.',
    ],
    example: '"I will send the draft by Friday and flag two open questions." — clear, concrete, courteous.',
  },
  3: {
    confidence: 'Start a conversation without waiting until you feel ready.',
    steps: [
      'Pick the warmest opener from the three choices.',
      'Say it out loud in your own voice — it does not have to be perfect.',
      'Keep talking and cover the five challenges; tap each one as you do it.',
      'Do not stop early — use the full 60 seconds. Pauses are allowed.',
    ],
    example: '"Hey, I loved your talk on habits — what made you start? I tried building one too, and mine died by Thursday."',
  },
  4: {
    confidence: 'Look steady and calm while you speak, even when you feel watched.',
    steps: [
      'Check the camera preview, or use the tall-meter if there is no camera.',
      'Do four checkpoints — one posture cue at a time, 8 seconds each.',
      'Keep breathing; do not freeze or lock your jaw.',
      'Finish all four checkpoints to lock in the full hold.',
    ],
    example: 'In your head, repeat: "Tall spine, shoulders down, chin level, feet planted." One cue at a time.',
  },
  5: {
    confidence: 'Sound like you believe yourself — pitch, pace and pause working for you.',
    steps: [
      'Read the line and pick the emotion it asks for.',
      'Say the same line happy, then calm, then confident.',
      'Then speak for 60 seconds and tap each voice challenge as you use it.',
      'End by repeating your strongest line — slower and lower.',
    ],
    example: '"I am fine, thanks for asking." Happy: lift the pitch. Calm: slow down. Confident: drop your pitch on "fine" and pause after it.',
  },
  6: {
    confidence: 'Answer on the spot without rambling or over-explaining.',
    steps: [
      'Tap the PREP cards into the right order.',
      'Read the question on screen.',
      'Answer out loud: Point, Reason, Example, then Point again.',
      'Use all five challenges within the 60 seconds.',
    ],
    example: '"Yes, remote work should be the default. It saves two hours of commuting and our team shipped faster last quarter. So yes — make it the default, with one team day a week."',
  },
  7: {
    confidence: 'Make people feel heard, so you stop worrying about what to say next.',
    steps: [
      'Read each response card.',
      'Tap "Listens" or "Does not listen".',
      'Read the reason, then move on.',
      'After the quiz, say your own echo out loud for 60 seconds.',
    ],
    example: '"So what I hear is: the deadline moved and you felt rushed. That sounds exhausting. What would help most right now?"',
  },
  8: {
    confidence: 'Drop the habits that make you sound unsure of yourself.',
    steps: [
      'Tap every filler word in the sentence before the timer ends.',
      'Then name one habit you want to stop.',
      'Say when it shows up and what it costs you.',
      'Say the replacement behaviour out loud — one clear action.',
    ],
    example: '"I over-explain when I am nervous. From now on I answer in two sentences, then stop and let them ask."',
  },
  9: {
    confidence: 'Hold attention with one clear story instead of rambling in circles.',
    steps: [
      'Tap the CAR cards into order: Conflict, Action, Result.',
      'Tell one real story on camera — not a made-up one.',
      'Use the five challenges to keep it tight.',
      'Aim for the full 90 seconds with one arc and no side stories.',
    ],
    example: '"I froze during my first presentation. So I rehearsed one slide at a time for a week. By Friday I presented without notes and got the project."',
  },
  10: {
    confidence: 'Be warm and memorable without forcing a joke or putting anyone down.',
    steps: [
      'Pick the punchline that lands warm, not mean.',
      'Deliver it in your own voice.',
      'Then tell a short story that sets it up.',
      'Pause after the punchline and keep a straight face for one beat.',
    ],
    example: '"I have the confidence of a browser with 47 tabs open — half of them are just searching how to be confident."',
  },
  11: {
    confidence: 'Stay calm and hold your boundary when someone pushes you.',
    steps: [
      'Follow the breathing circle: in for 4, out for 6.',
      'Tap the beat each time the breath changes.',
      'Then say the tense line out loud, calmly.',
      'Use all five calm steps within the 90 seconds.',
    ],
    example: '"I hear you. I still need us to keep this respectful. Let us take five minutes, then finish the handover."',
  },
  12: {
    confidence: 'Think on your feet without panicking or freezing.',
    steps: [
      'Spin for a surprise topic.',
      'Take a full three-second pause before you speak.',
      'Use 3-2-1: three steps, two examples, one takeaway.',
      'If you stumble, pause and restart with one clean sentence.',
    ],
    example: '"Three things I would do: write it down, cut it in half, say it out loud. Two examples: a pitch and a toast. One takeaway: simple beats clever."',
  },
};

for (const level of PLAY_LEVELS) {
  level.guide = LEVEL_GUIDES[level.level];
}

/** Always return a usable guide, even if a future level forgets to define one. */
export const getLevelGuide = (level: PlayLevel): PlayGuide =>
  level.guide ?? {
    confidence: level.tagline,
    steps: [level.task.instruction],
    example: level.prompt,
  };

export const getLevelById = (id: string): PlayLevel | undefined =>
  PLAY_LEVELS.find((l) => l.id === id);

export const getLevelByNumber = (number: number): PlayLevel | undefined =>
  PLAY_LEVELS.find((l) => l.level === number);

/**
 * Stars earned for a score: 0 = not cleared.
 * 1 star = passed the benchmark, 2 stars = +8 above it, 3 stars = +15 above it.
 */
export const computeStars = (score: number, level: PlayLevel): number => {
  if (score < level.unlockAfterScore) return 0;
  if (score >= level.unlockAfterScore + 15) return 3;
  if (score >= level.unlockAfterScore + 8) return 2;
  return 1;
};

const clampScore = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

/**
 * Transparent scoring. A mic level is worth 100 points:
 *   Warm-up game ........ up to 50  (how many warm-up answers were right)
 *   Speaking time ....... up to 30  (how much of the target time you actually spoke)
 *   Challenges covered .. up to 20  (how many checklist items you ticked)
 * A quiz / posture level has no speaking round, so its warm-up accuracy is the whole 100.
 */
export const buildScoreBreakdown = (opts: {
  level: PlayLevel;
  warmup: number;
  seconds: number;
  covered: number;
}): ScoreBreakdown => {
  const warm = clampScore(opts.warmup);
  const hasSpeak = !!opts.level.game.needsMic && opts.level.game.speakSeconds > 0;

  if (!hasSpeak) {
    const total = warm;
    if (opts.level.game.kind === 'posture_hold') {
      const totalCues = opts.level.game.challenges?.length ?? 4;
      const held = Math.round((total / 100) * totalCues);
      return {
        total,
        parts: [
          { label: 'Posture checkpoints', points: total, max: 100, detail: `${held}/${totalCues} checkpoints held` },
        ],
      };
    }
    return {
      total,
      parts: [{ label: 'Accuracy', points: total, max: 100, detail: `${total}% correct` }],
    };
  }

  const target = Math.min(120, Math.max(8, opts.level.game.speakSeconds));
  const duration = Math.min(target, Math.max(0, opts.seconds));
  const durationFactor = target > 0 ? duration / target : 0;
  const totalChallenges = opts.level.game.challenges?.length ?? 0;

  const warmPts = Math.round((warm / 100) * 50);
  const speakPts = Math.round(durationFactor * 30);
  const coverPts = totalChallenges > 0 ? Math.round((Math.min(totalChallenges, opts.covered) / totalChallenges) * 20) : 0;
  const total = Math.min(100, warmPts + speakPts + coverPts);

  return {
    total,
    parts: [
      { label: 'Warm-up game', points: warmPts, max: 50, detail: `${warm}% correct` },
      {
        label: 'Speaking time',
        points: speakPts,
        max: 30,
        detail: `${Math.round(duration)}s of ${target}s${duration < target * 0.6 ? ' — speak longer' : ''}`,
      },
      {
        label: 'Challenges covered',
        points: coverPts,
        max: 20,
        detail: totalChallenges > 0 ? `${Math.min(totalChallenges, opts.covered)}/${totalChallenges} ticked` : 'No checklist',
      },
    ],
  };
};

/** Split a score into points for a quick "how it adds up" display. */
export const summarizeBreakdown = (b: ScoreBreakdown): string =>
  b.parts.map((p) => `${p.label} ${p.points}/${p.max}`).join(' · ');

/** Duration the bot task asks the user to complete (falls back to the level target). */
export const getTaskDurationSec = (level: PlayLevel): number => level.task?.durationSec ?? level.durationTargetSec;

/** Human-friendly guidance the bot gives the user while performing the task. */
export const getTaskGuidance = (task: PlayTask): string => {
  switch (task.type) {
    case 'articulation':
      return 'Say every word crisply — slow first, then build speed without slurring.';
    case 'clarity':
      return 'Make one clear point and support it with one concrete detail.';
    case 'conversation':
      return 'Open with a real hook — common ground, a specific compliment, or an opinion question.';
    case 'eye_contact':
      return 'Look directly into the camera and hold steady eye contact for the whole task.';
    case 'voice':
      return 'Vary your pitch, keep a steady pace, and pause before the important words.';
    case 'structure':
      return 'Use PREP: Point, Reason, Example, Point. Keep it tight.';
    case 'listening':
      return 'Echo their key phrase and show you understood how they felt.';
    case 'habits':
      return 'Name the habit you are dropping and the replacement you will use instead.';
    case 'storytelling':
      return 'Tell one arc: Conflict, Action, Result. No extra side stories.';
    case 'humor':
      return 'Land one light, relatable line — never punch down, and read the room.';
    case 'composure':
      return 'Stay calm, grounded and relaxed for the whole task.';
    case 'pressure':
      return 'Pause for 3 seconds, then make one solid point and build from it.';
    default:
      return task.instruction;
  }
};

/** Short human label for a task type (e.g. "eye_contact" -> "Eye Contact"). */
export const getTaskTypeLabel = (taskType: PlayTaskType): string =>
  taskType
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

/** How much camera a mini-game needs, written for humans. */
export const getGameCameraLabel = (game: PlayGame): string => {
  switch (game.camera) {
    case 'live':
      return 'Live camera · not recorded';
    case 'record':
      return 'Camera recording';
    default:
      return game.needsMic ? 'Mic only · no camera' : 'No camera needed';
  }
};

/** Friendly type label for a mini-game, e.g. "karaoke" -> "Karaoke". */
export const getGameKindLabel = (kind: GameKind): string => {
  switch (kind) {
    case 'swipe_quiz':
      return 'Swipe quiz';
    case 'listening_quiz':
      return 'Listening quiz';
    case 'pitch_builder':
      return 'Pick & say';
    case 'posture_hold':
      return 'Live posture hold';
    case 'say_three_ways':
      return 'Voice play';
    case 'drag_order':
      return 'Tap-to-order puzzle';
    case 'filler_hunt':
      return 'Filler hunt';
    case 'breathing':
      return 'Breathing game';
    case 'curveball':
      return 'Curveball challenge';
    case 'karaoke':
    default:
      return 'Karaoke reading';
  }
};

/** Task duration formatted for display, e.g. 90 -> "1 min 30 sec". */
export const formatTaskDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins <= 0) return `${secs} sec`;
  if (secs === 0) return `${mins} min`;
  return `${mins} min ${secs} sec`;
};

/** First level that is not completed yet, or the final level once everything is cleared. */
export const getNextPlayableLevel = (
  progress: Record<string, LevelProgress>
): PlayLevel => {
  const available = PLAY_LEVELS.find((l) => getLevelStatus(l, progress).status === 'available');
  return available ?? PLAY_LEVELS[PLAY_LEVELS.length - 1];
};

/** Streak XP multiplier: +10% at 3 days, +20% at 7 days. */
export const getStreakMultiplier = (streakDays: number): number => {
  if (streakDays >= 7) return 1.2;
  if (streakDays >= 3) return 1.1;
  return 1;
};

export const getStreakMultiplierLabel = (streakDays: number): string => {
  if (streakDays >= 7) return '+20% XP bonus';
  if (streakDays >= 3) return '+10% XP bonus';
  return 'No streak bonus yet';
};

/** Find a badge by its id or legacy title (progress used to store titles). */
export const findBadge = (idOrTitle: string): GamificationBadge | undefined =>
  ALL_BADGES.find((b) => b.id === idOrTitle || b.title === idOrTitle);

/** True when the badge list contains the badge (supports legacy title storage). */
export const hasBadge = (badges: string[], badge: GamificationBadge | string): boolean => {
  const key = typeof badge === 'string' ? badge : badge.id;
  const title = typeof badge === 'string' ? findBadge(badge)?.title : badge.title;
  return badges.includes(key) || (!!title && badges.includes(title));
};

export interface LevelProgress {
  bestScore: number;
  stars: number;
  attempts: number;
  status: 'locked' | 'available' | 'completed';
  completedAt: string | null;
}

export const getInitialLevelProgress = (): LevelProgress => ({
  bestScore: 0,
  stars: 0,
  attempts: 0,
  status: 'available',
  completedAt: null,
});

/** Resolve the display status of a level based on the unlock chain. */
export const getLevelStatus = (
  level: PlayLevel,
  progress: Record<string, LevelProgress>
): LevelProgress => {
  if (level.level > 1) {
    const prev = progress[`level-${level.level - 1}`];
    if (!prev || prev.status !== 'completed') {
      return { bestScore: 0, stars: 0, attempts: 0, status: 'locked', completedAt: null };
    }
  }

  const stored = progress[level.id];
  if (stored) return stored;

  // Level 1 is always available; deeper levels only when the previous one is cleared.
  return level.level === 1
    ? getInitialLevelProgress()
    : { ...getInitialLevelProgress(), status: 'available' };
};

/** Level N is unlocked when level N-1 has been completed. Level 1 is always unlocked. */
export const isLevelUnlocked = (
  levelNumber: number,
  progress: Record<string, LevelProgress>
): boolean => {
  if (levelNumber <= 1) return true;
  const prev = progress[`level-${levelNumber - 1}`];
  return !!prev && prev.status === 'completed';
};

// ==========================================
// 10 Player Mastery Levels (Global XP Ranks)
// ==========================================

export interface PlayerRank {
  level: number;
  title: string;
  emoji: string;
  minXp: number;
  maxXp: number;
  perk: string;
  description: string;
  color: string;
}

export const PLAYER_RANKS: PlayerRank[] = [
  {
    level: 1,
    title: 'Novice Speaker',
    emoji: '🌱',
    minXp: 0,
    maxXp: 100,
    perk: 'Unlocks Core Video Analysis',
    description: 'Starting the journey to overcome camera shyness and find your natural speaking voice.',
    color: 'from-emerald-400 to-green-600',
  },
  {
    level: 2,
    title: 'Vocal Explorer',
    emoji: '🗣️',
    minXp: 100,
    maxXp: 250,
    perk: 'Unlocks Tone & Emotional Presence Breakdown',
    description: 'Developing comfort speaking on camera and observing your voice tonality.',
    color: 'from-teal-400 to-emerald-600',
  },
  {
    level: 3,
    title: 'Articulate Apprentice',
    emoji: '💡',
    minXp: 250,
    maxXp: 450,
    perk: 'Unlocks Filler Word Heatmap',
    description: 'Consciously trimming filler words and structuring thoughts before speaking.',
    color: 'from-cyan-400 to-blue-600',
  },
  {
    level: 4,
    title: 'Poised Communicator',
    emoji: '🎯',
    minXp: 450,
    maxXp: 700,
    perk: 'Unlocks Posture & Eye Contact Tracking',
    description: 'Mastering posture, steady eye contact, and comfortable pauses.',
    color: 'from-blue-400 to-indigo-600',
  },
  {
    level: 5,
    title: 'Confident Storyteller',
    emoji: '📖',
    minXp: 700,
    maxXp: 1000,
    perk: 'Unlocks STAR Method Narrative Guide',
    description: 'Structuring clear narratives that hook listeners and deliver memorable takeaways.',
    color: 'from-indigo-400 to-purple-600',
  },
  {
    level: 6,
    title: 'Dynamic Presenter',
    emoji: '🚀',
    minXp: 1000,
    maxXp: 1400,
    perk: 'Unlocks Pacing & Pitch Modulation Curves',
    description: 'Modulating energy and pitch dynamically to keep audiences engaged.',
    color: 'from-purple-400 to-pink-600',
  },
  {
    level: 7,
    title: 'Persuasive Speaker',
    emoji: '⚡',
    minXp: 1400,
    maxXp: 1900,
    perk: 'Unlocks Audience Persuasion Index',
    description: 'Delivering persuasive arguments that move listeners to action.',
    color: 'from-amber-400 to-orange-600',
  },
  {
    level: 8,
    title: 'Stage Commander',
    emoji: '🤹',
    minXp: 1900,
    maxXp: 2500,
    perk: 'Unlocks Impromptu Pressure Drills',
    description: 'Effortlessly speaking off-the-cuff with zero preparation under pressure.',
    color: 'from-orange-400 to-red-600',
  },
  {
    level: 9,
    title: 'Charismatic Orator',
    emoji: '🎤',
    minXp: 2500,
    maxXp: 3300,
    perk: 'Unlocks Executive Presence Benchmark',
    description: 'Radiating executive presence, genuine warmth, and quiet authority.',
    color: 'from-rose-500 to-red-700',
  },
  {
    level: 10,
    title: 'The Future You',
    emoji: '🏆',
    minXp: 3300,
    maxXp: 5000,
    perk: 'Grandmaster Orator — All Insights & Badges Unlocked',
    description: 'You speak with unshakeable confidence, clarity, and authenticity.',
    color: 'from-amber-300 via-yellow-500 to-amber-600',
  },
];

export interface PlayerLevelInfo {
  currentRank: PlayerRank;
  nextRank: PlayerRank | null;
  level: number;
  totalXp: number;
  xpInCurrentLevel: number;
  xpNeededForNextLevel: number;
  progressPercent: number; // 0 to 100
}

export const calculatePlayerLevel = (xp: number): PlayerLevelInfo => {
  const clampedXp = Math.max(0, xp);
  let currentRank = PLAYER_RANKS[0];

  for (const rank of PLAYER_RANKS) {
    if (clampedXp >= rank.minXp) {
      currentRank = rank;
    }
  }

  const currentIndex = PLAYER_RANKS.findIndex((r) => r.level === currentRank.level);
  const nextRank = currentIndex < PLAYER_RANKS.length - 1 ? PLAYER_RANKS[currentIndex + 1] : null;

  if (!nextRank) {
    return {
      currentRank,
      nextRank: null,
      level: currentRank.level,
      totalXp: clampedXp,
      xpInCurrentLevel: clampedXp - currentRank.minXp,
      xpNeededForNextLevel: 0,
      progressPercent: 100,
    };
  }

  const xpSpan = nextRank.minXp - currentRank.minXp;
  const xpProgress = clampedXp - currentRank.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((xpProgress / xpSpan) * 100)));

  return {
    currentRank,
    nextRank,
    level: currentRank.level,
    totalXp: clampedXp,
    xpInCurrentLevel: xpProgress,
    xpNeededForNextLevel: Math.max(0, nextRank.minXp - clampedXp),
    progressPercent,
  };
};

// ==========================================
// Collectible Badges Catalog
// ==========================================

export interface GamificationBadge {
  id: string;
  title: string;
  emoji: string;
  category: 'Level' | 'Streak' | 'Skill' | 'Milestone' | 'Task';
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  description: string;
  criteria: string;
}

export const TASK_BADGE_IDS: Record<PlayTaskType, string> = {
  articulation: 'badge-task-articulation',
  clarity: 'badge-task-clarity',
  conversation: 'badge-task-conversation',
  eye_contact: 'badge-task-eye-contact',
  voice: 'badge-task-voice',
  structure: 'badge-task-structure',
  listening: 'badge-task-listening',
  habits: 'badge-task-habits',
  storytelling: 'badge-task-storytelling',
  humor: 'badge-task-humor',
  composure: 'badge-task-composure',
  pressure: 'badge-task-pressure',
};

export const ALL_BADGES: GamificationBadge[] = [
  {
    id: 'badge-twister-tongue',
    title: 'Twister Tongue',
    emoji: '👅',
    category: 'Level',
    rarity: 'Common',
    description: 'Warmed up your articulation with the Tongue Twisters on Level 1.',
    criteria: 'Clear Level 1 with 50+ score',
  },
  {
    id: 'badge-seven-c',
    title: 'Seven-C Master',
    emoji: '✅',
    category: 'Level',
    rarity: 'Common',
    description: 'Hit the 7 Cs of communication on Level 2.',
    criteria: 'Clear Level 2 with 52+ score',
  },
  {
    id: 'badge-conversation-opener',
    title: 'Conversation Opener',
    emoji: '💬',
    category: 'Level',
    rarity: 'Rare',
    description: 'Skipped small talk and opened a real conversation on Level 3.',
    criteria: 'Clear Level 3 with 55+ score',
  },
  {
    id: 'badge-presence-pro',
    title: 'Presence Pro',
    emoji: '👀',
    category: 'Level',
    rarity: 'Rare',
    description: 'Held eye contact and strong body language on Level 4.',
    criteria: 'Clear Level 4 with 58+ score',
  },
  {
    id: 'badge-voice-artist',
    title: 'Voice Artist',
    emoji: '🎵',
    category: 'Level',
    rarity: 'Rare',
    description: 'Played with pitch, pace and pause on Level 5.',
    criteria: 'Clear Level 5 with 61+ score',
  },
  {
    id: 'badge-prep-master',
    title: 'PREP Master',
    emoji: '🧱',
    category: 'Level',
    rarity: 'Epic',
    description: 'Structured a tight Point-Reason-Example-Point answer on Level 6.',
    criteria: 'Clear Level 6 with 64+ score',
  },
  {
    id: 'badge-active-listener',
    title: 'Active Listener',
    emoji: '👂',
    category: 'Level',
    rarity: 'Epic',
    description: 'Listened, echoed and empathized like a pro on Level 7.',
    criteria: 'Clear Level 7 with 67+ score',
  },
  {
    id: 'badge-habit-breaker',
    title: 'Habit Breaker',
    emoji: '🚫',
    category: 'Level',
    rarity: 'Epic',
    description: 'Named a habit to drop and a replacement to build on Level 8.',
    criteria: 'Clear Level 8 with 70+ score',
  },
  {
    id: 'badge-car-storyteller',
    title: 'CAR Storyteller',
    emoji: '📖',
    category: 'Level',
    rarity: 'Epic',
    description: 'Told a clear Conflict-Action-Result story on Level 9.',
    criteria: 'Clear Level 9 with 73+ score',
  },
  {
    id: 'badge-warm-wit',
    title: 'Warm Wit',
    emoji: '😄',
    category: 'Level',
    rarity: 'Epic',
    description: 'Landed a light, relatable funny line on Level 10.',
    criteria: 'Clear Level 10 with 76+ score',
  },
  {
    id: 'badge-conflict-cool',
    title: 'Conflict Cool',
    emoji: '🧘',
    category: 'Level',
    rarity: 'Legendary',
    description: 'Stayed calm and held a boundary in conflict on Level 11.',
    criteria: 'Clear Level 11 with 80+ score',
  },
  {
    id: 'badge-pressure-thinker',
    title: 'Pressure Thinker',
    emoji: '⚡',
    category: 'Level',
    rarity: 'Legendary',
    description: 'Thought fast, stayed clear and finished the 12-level quest on Level 12.',
    criteria: 'Clear Level 12 with 84+ score',
  },
  {
    id: 'badge-task-articulation',
    title: 'Crisp Speaker',
    emoji: '👅',
    category: 'Task',
    rarity: 'Common',
    description: 'Completed an articulation warm-up bot task.',
    criteria: 'Complete an articulation bot task',
  },
  {
    id: 'badge-task-clarity',
    title: 'Clear & Concise',
    emoji: '✅',
    category: 'Task',
    rarity: 'Common',
    description: 'Completed a clarity-focused bot task.',
    criteria: 'Complete a clarity bot task',
  },
  {
    id: 'badge-task-conversation',
    title: 'Ice Breaker',
    emoji: '💬',
    category: 'Task',
    rarity: 'Rare',
    description: 'Completed a conversation-starter bot task.',
    criteria: 'Complete a conversation bot task',
  },
  {
    id: 'badge-task-eye-contact',
    title: 'Lock In',
    emoji: '👀',
    category: 'Task',
    rarity: 'Rare',
    description: 'Held steady eye contact through an eye contact bot task.',
    criteria: 'Complete an eye contact bot task',
  },
  {
    id: 'badge-task-voice',
    title: 'Voice Player',
    emoji: '🎵',
    category: 'Task',
    rarity: 'Rare',
    description: 'Completed a Voice 3P bot task.',
    criteria: 'Complete a voice bot task',
  },
  {
    id: 'badge-task-structure',
    title: 'Structured Mind',
    emoji: '🧱',
    category: 'Task',
    rarity: 'Rare',
    description: 'Completed a structure-focused bot task.',
    criteria: 'Complete a structure bot task',
  },
  {
    id: 'badge-task-listening',
    title: 'Deep Listener',
    emoji: '👂',
    category: 'Task',
    rarity: 'Epic',
    description: 'Completed a listening bot task.',
    criteria: 'Complete a listening bot task',
  },
  {
    id: 'badge-task-habits',
    title: 'Habit Keeper',
    emoji: '🚫',
    category: 'Task',
    rarity: 'Epic',
    description: 'Completed a habit-breaking bot task.',
    criteria: 'Complete a habits bot task',
  },
  {
    id: 'badge-task-storytelling',
    title: 'Storyteller',
    emoji: '📖',
    category: 'Task',
    rarity: 'Epic',
    description: 'Completed a storytelling bot task.',
    criteria: 'Complete a storytelling bot task',
  },
  {
    id: 'badge-task-humor',
    title: 'Comic Timing',
    emoji: '😄',
    category: 'Task',
    rarity: 'Epic',
    description: 'Completed a humor bot task.',
    criteria: 'Complete a humor bot task',
  },
  {
    id: 'badge-task-composure',
    title: 'Composure Elite',
    emoji: '😌',
    category: 'Task',
    rarity: 'Epic',
    description: 'Completed a composure-focused bot task and stayed calm under pressure.',
    criteria: 'Complete a composure bot task',
  },
  {
    id: 'badge-task-pressure',
    title: 'Pressure Player',
    emoji: '⚡',
    category: 'Task',
    rarity: 'Legendary',
    description: 'Completed a pressure bot task and kept one solid point.',
    criteria: 'Complete a pressure bot task',
  },
  {
    id: 'badge-streak-3',
    title: '3-Day Fire',
    emoji: '🔥',
    category: 'Streak',
    rarity: 'Common',
    description: 'Maintained a 3-day reflection speaking streak.',
    criteria: 'Record 3 days in a row',
  },
  {
    id: 'badge-streak-7',
    title: 'Weekly Warrior',
    emoji: '⚡',
    category: 'Streak',
    rarity: 'Rare',
    description: 'Kept the momentum alive for a full week.',
    criteria: 'Record 7 days in a row',
  },
  {
    id: 'badge-zero-fillers',
    title: 'Zero Filler Ninja',
    emoji: '🥋',
    category: 'Skill',
    rarity: 'Epic',
    description: 'Delivered a session with virtually zero filler words.',
    criteria: 'Achieve 95+ score on speech clarity',
  },
  {
    id: 'badge-streak-30',
    title: 'Unstoppable',
    emoji: '💎',
    category: 'Streak',
    rarity: 'Legendary',
    description: 'A full month of showing up for yourself.',
    criteria: 'Record 30 days in a row',
  },
  {
    id: 'badge-quest-complete',
    title: 'The Future You',
    emoji: '👑',
    category: 'Milestone',
    rarity: 'Legendary',
    description: 'Cleared every level of the 12-level quest and became the speaker you imagined.',
    criteria: 'Clear all 12 practice levels',
  },
];

