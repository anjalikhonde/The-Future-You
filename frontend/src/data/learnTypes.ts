export type Card =
  | { kind: "hook"; text: string }
  | { kind: "concept"; text: string }
  | { kind: "flip"; question: string; answer: string }
  | { kind: "saythis"; mode?: "say" | "do"; dont: string; say: string }
  | { kind: "voicedemo"; title: string; examples: { label: "wrong" | "right"; text: string; rate: number; pitch: number; tip: string }[] }
  | { kind: "quiz"; question: string; options: string[]; answerIndex: number }
  | { kind: "tryit"; task: string }
  | { kind: "recap"; text: string };

export type Level = "easy" | "medium" | "hard";

export type LearnDiagramKind =
  | "sequence"
  | "progression"
  | "conversation"
  | "story-arc"
  | "articulation"
  | "principles"
  | "comparison"
  | "cycle"
  | "habit-grid"
  | "spectrum"
  | "humor-filter"
  | "conflict-path"
  | "pitch-outline"
  | "integration";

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
  type: "paragraph";
  heading?: string;
  paragraphs: string[];
}

export interface LearnExampleBlock {
  type: "example";
  heading: string;
  context: string;
  lines: { speaker: string; text: string }[];
  explanation?: string;
}

export interface LearnStepsBlock {
  type: "steps";
  heading: string;
  introduction?: string;
  steps: { title: string; detail: string }[];
}

export interface LearnListBlock {
  type: "list";
  heading: string;
  introduction?: string;
  items: { title: string; detail: string }[];
}

export interface LearnPracticeBlock {
  type: "practice";
  heading: string;
  instructions: string;
  steps?: string[];
  successSignal?: string;
}

export interface LearnCheckBlock {
  type: "check";
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface LearnTakeawayBlock {
  type: "takeaway";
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
  | "level-1"
  | "level-2"
  | "level-3"
  | "level-4"
  | "level-5"
  | "level-6"
  | "level-7"
  | "level-8"
  | "level-9"
  | "level-10"
  | "level-11"
  | "level-12";

export interface LearnLesson {
  id: string;
  title: string;
  level: Level;
  order: number;
  minutes: number;
  recap: string;
  visual: LearnDiagram;
  playLevelId?: PlayLevelId;
  video: { title: string; url: string };
  content: LearnContentBlock[];
}

// Kept for the standalone legacy player component and its isolated tests.
export interface FlashLesson {
  id: string;
  title: string;
  level: Level;
  minutes: number;
  cards: Card[];
}