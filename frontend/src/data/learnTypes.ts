// Re-export canonical 7-card Learn domain types from shared-content adapter.
export type { Card, Level, FlashLesson } from '@/lib/shared-content/types';

import type { Level } from '@/lib/shared-content/types';

// Rich course diagram kinds introduced in PR #33 (stored in shared-content/learn/course-blocks.json).
export type LearnDiagramKind =
  | 'sequence'
  | 'progression'
  | 'conversation'
  | 'story-arc'
  | 'articulation'
  | 'principles'
  | 'comparison'
  | 'habit-grid'
  | 'spectrum'
  | 'humor-filter'
  | 'conflict-path'
  | 'pitch-outline'
  | 'integration';

export interface LearnDiagramItem {
  label: string;
  detail: string;
}

export interface LearnDiagram {
  kind: LearnDiagramKind;
  title: string;
  description: string;
  items: LearnDiagramItem[];
  sequence?: string[];
}

export interface LearnParagraphBlock {
  type: 'paragraph';
  heading?: string;
  paragraphs: string[];
}

export interface LearnExampleBlock {
  type: 'example';
  heading: string;
  context: string;
  lines: { speaker: string; text: string }[];
  explanation?: string;
}

export interface LearnStepsBlock {
  type: 'steps';
  heading: string;
  introduction?: string;
  steps: { title: string; detail: string }[];
}

export interface LearnListBlock {
  type: 'list';
  heading: string;
  introduction?: string;
  items: { title: string; detail: string }[];
}

export interface LearnPracticeBlock {
  type: 'practice';
  heading: string;
  instructions: string;
  steps?: string[];
  successSignal?: string;
}

export interface LearnCheckBlock {
  type: 'check';
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface LearnTakeawayBlock {
  type: 'takeaway';
  heading: string;
  text: string;
}

export type LearnContentBlock =
  | LearnParagraphBlock
  | LearnExampleBlock
  | LearnStepsBlock
  | LearnListBlock
  | LearnPracticeBlock
  | LearnCheckBlock
  | LearnTakeawayBlock;

export type PlayLevelId =
  | 'level-calm-grounded'
  | 'level-build-confidence'
  | 'level-1'
  | 'level-2'
  | 'level-3'
  | 'level-4'
  | 'level-5'
  | 'level-6'
  | 'level-7'
  | 'level-8'
  | 'level-9'
  | 'level-10'
  | 'level-11'
  | 'level-12'
  | 'level-clean-speech'
  | 'level-steady-pace'
  | 'level-pitch-command'
  | 'level-full-command';

// Additive rich course lesson shape keyed by canonical lesson ID (Android keeps 7-card FlashLesson).
export interface LearnLesson {
  id: string;
  title: string;
  level: Level;
  order: number;
  minutes: number;
  recap: string;
  visual: LearnDiagram;
  playLevelId: PlayLevelId;
  video: { title: string; url: string };
  content: LearnContentBlock[];
}
