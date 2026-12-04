// Learn mode data: static lesson catalog for the /learn pages.
// The order follows Anjali's Easy → Medium → Hard sequence and mirrors the
// 12 Play levels one-to-one (L1 Tongue Twisters … L12 Thinking Fast).

// Coaching topics supported in the Learn mode catalog.
export type LearnTopic =
  // Easy
  | 'Tongue twisters / articulation'
  | 'The 7 Cs of communication'
  // Medium
  | 'Starting a conversation'
  | 'Eye contact and body language'
  | 'Voice 3P (pitch, pace, pause)'
  | 'Structuring your thoughts'
  | 'Listening like a pro'
  // Hard
  | 'Habits to stop'
  | 'Storytelling with CAR'
  | 'Using humor'
  | 'Staying calm in conflict'
  | 'Thinking fast under pressure'
  // Legacy prototype topics (kept so older pages still type-check)
  | 'Cutting filler words'
  | 'Finding your pace'
  | 'Posture and body language'
  | 'Voice energy and volume'
  | 'Tone and expression';

// Difficulty stage from Anjali's sequence.
export type LearnStage = 'Easy' | 'Medium' | 'Hard';

// Single lesson entry used by the Learn mode lesson cards.
export interface LearnLesson {
  id: string; // Lesson id used for /learn/:id navigation.
  title: string; // Short lesson title for cards and headers.
  topic: LearnTopic; // Coaching topic covered by this lesson.
  stage: LearnStage; // Easy / Medium / Hard stage from Anjali's sequence.
  minutes: number; // Estimated lesson length in minutes.
  available: boolean; // False when the lesson is coming soon.
  // Matching Play quest level (bot task) this lesson content maps to.
  playLevelId?: string;
}

// Static Learn mode lesson catalog — exactly 12 lessons, Anjali's order.
export const learnLessons: LearnLesson[] = [
  // ── EASY ──
  {
    id: 'tongue-twisters',
    title: 'Tongue Twisters',
    topic: 'Tongue twisters / articulation',
    stage: 'Easy',
    minutes: 3,
    available: false,
    playLevelId: 'level-1',
  },
  {
    id: 'seven-cs',
    title: 'The 7 Cs of Communication',
    topic: 'The 7 Cs of communication',
    stage: 'Easy',
    minutes: 5,
    available: false,
    playLevelId: 'level-2',
  },

  // ── MEDIUM ──
  {
    id: 'starting-a-conversation',
    title: 'Starting a Conversation',
    topic: 'Starting a conversation',
    stage: 'Medium',
    minutes: 5,
    available: false,
    playLevelId: 'level-3',
  },
  {
    id: 'posture-and-body-language',
    title: 'Eye Contact & Body Language',
    topic: 'Eye contact and body language',
    stage: 'Medium',
    minutes: 6,
    available: true,
    playLevelId: 'level-4',
  },
  {
    id: 'voice-energy-and-volume',
    title: 'Voice 3P — Pitch, Pace & Pause',
    topic: 'Voice 3P (pitch, pace, pause)',
    stage: 'Medium',
    minutes: 8,
    available: true,
    playLevelId: 'level-5',
  },
  {
    id: 'structuring-your-thoughts',
    title: 'PREP — Structure Your Answer',
    topic: 'Structuring your thoughts',
    stage: 'Medium',
    minutes: 10,
    available: true,
    playLevelId: 'level-6',
  },
  {
    id: 'listen-like-a-pro',
    title: 'Listen Like a Pro',
    topic: 'Listening like a pro',
    stage: 'Medium',
    minutes: 6,
    available: false,
    playLevelId: 'level-7',
  },

  // ── HARD ──
  {
    id: 'cutting-filler-words',
    title: 'Five Habits to Stop',
    topic: 'Habits to stop',
    stage: 'Hard',
    minutes: 5,
    available: true,
    playLevelId: 'level-8',
  },
  {
    id: 'storytelling-with-car',
    title: 'Storytelling with CAR',
    topic: 'Storytelling with CAR',
    stage: 'Hard',
    minutes: 7,
    available: false,
    playLevelId: 'level-9',
  },
  {
    id: 'tone-and-expression',
    title: 'Using Humor',
    topic: 'Using humor',
    stage: 'Hard',
    minutes: 6,
    available: true,
    playLevelId: 'level-10',
  },
  {
    id: 'staying-calm-in-conflict',
    title: 'Staying Calm in Conflict',
    topic: 'Staying calm in conflict',
    stage: 'Hard',
    minutes: 7,
    available: false,
    playLevelId: 'level-11',
  },
  {
    id: 'thinking-fast-under-pressure',
    title: 'Thinking Fast Under Pressure',
    topic: 'Thinking fast under pressure',
    stage: 'Hard',
    minutes: 8,
    available: false,
    playLevelId: 'level-12',
  },
];
