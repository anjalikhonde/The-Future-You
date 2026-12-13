// Learn mode data: static lesson catalog for the /learn pages.
// 18 lessons in the same order as the 18 Play levels (1:1 mapping).
// Same content, two modes: Learn teaches it, Play lets you practice + prove it.

export type LearnTopic =
  | 'Calm and grounded'
  | 'Build your confidence'
  | 'Tongue twisters / articulation'
  | 'The 7 Cs of communication'
  | 'Starting a conversation'
  | 'Eye contact and body language'
  | 'Voice 3P (pitch, pace, pause)'
  | 'Structuring your thoughts'
  | 'Listening like a pro'
  | 'Habits to stop'
  | 'Clean speech'
  | 'Steady pace'
  | 'Storytelling with CAR'
  | 'Using humor'
  | 'Staying calm in conflict'
  | 'Thinking fast under pressure'
  | 'Pitch command'
  | 'Full command'
  // Legacy prototype topics (kept so older pages still type-check)
  | 'Cutting filler words'
  | 'Finding your pace'
  | 'Posture and body language'
  | 'Voice energy and volume'
  | 'Tone and expression';

export type LearnStage = 'Easy' | 'Medium' | 'Hard';

export interface LearnLesson {
  id: string;
  title: string;
  topic: LearnTopic;
  stage: LearnStage;
  minutes: number;
  available: boolean;
  playLevelId?: string;
}

export const learnLessons: LearnLesson[] = [
  // EASY (1-5)
  { id: 'calm-and-grounded', title: 'Calm & Grounded', topic: 'Calm and grounded', stage: 'Easy', minutes: 4, available: false, playLevelId: 'level-calm-grounded' },
  { id: 'build-your-confidence', title: 'Build Your Confidence', topic: 'Build your confidence', stage: 'Easy', minutes: 5, available: false, playLevelId: 'level-build-confidence' },
  { id: 'tongue-twisters', title: 'Tongue Twisters', topic: 'Tongue twisters / articulation', stage: 'Easy', minutes: 3, available: false, playLevelId: 'level-1' },
  { id: 'seven-cs', title: 'The 7 Cs of Communication', topic: 'The 7 Cs of communication', stage: 'Easy', minutes: 5, available: false, playLevelId: 'level-2' },
  { id: 'starting-a-conversation', title: 'Starting a Conversation', topic: 'Starting a conversation', stage: 'Easy', minutes: 5, available: false, playLevelId: 'level-3' },

  // MEDIUM (6-12)
  { id: 'posture-and-body-language', title: 'Eye Contact & Body Language', topic: 'Eye contact and body language', stage: 'Medium', minutes: 6, available: true, playLevelId: 'level-4' },
  { id: 'voice-energy-and-volume', title: 'Voice 3P — Pitch, Pace & Pause', topic: 'Voice 3P (pitch, pace, pause)', stage: 'Medium', minutes: 8, available: true, playLevelId: 'level-5' },
  { id: 'structuring-your-thoughts', title: 'PREP — Structure Your Answer', topic: 'Structuring your thoughts', stage: 'Medium', minutes: 10, available: true, playLevelId: 'level-6' },
  { id: 'listen-like-a-pro', title: 'Listen Like a Pro', topic: 'Listening like a pro', stage: 'Medium', minutes: 6, available: false, playLevelId: 'level-7' },
  { id: 'habits-to-stop', title: 'Five Habits to Stop', topic: 'Habits to stop', stage: 'Medium', minutes: 5, available: true, playLevelId: 'level-8' },
  { id: 'clean-speech', title: 'Clean Speech', topic: 'Clean speech', stage: 'Medium', minutes: 5, available: false, playLevelId: 'level-clean-speech' },
  { id: 'steady-pace', title: 'Steady Pace', topic: 'Steady pace', stage: 'Medium', minutes: 5, available: false, playLevelId: 'level-steady-pace' },

  // HARD (13-18)
  { id: 'storytelling-with-car', title: 'Storytelling with CAR', topic: 'Storytelling with CAR', stage: 'Hard', minutes: 7, available: false, playLevelId: 'level-9' },
  { id: 'tone-and-expression', title: 'Using Humor', topic: 'Using humor', stage: 'Hard', minutes: 6, available: true, playLevelId: 'level-10' },
  { id: 'staying-calm-in-conflict', title: 'Staying Calm in Conflict', topic: 'Staying calm in conflict', stage: 'Hard', minutes: 7, available: false, playLevelId: 'level-11' },
  { id: 'thinking-fast-under-pressure', title: 'Thinking Fast Under Pressure', topic: 'Thinking fast under pressure', stage: 'Hard', minutes: 8, available: false, playLevelId: 'level-12' },
  { id: 'pitch-command', title: 'Pitch Command', topic: 'Pitch command', stage: 'Hard', minutes: 6, available: false, playLevelId: 'level-pitch-command' },
  { id: 'full-command', title: 'Full Command', topic: 'Full command', stage: 'Hard', minutes: 10, available: false, playLevelId: 'level-full-command' },
];
