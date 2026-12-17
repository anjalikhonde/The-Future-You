import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { FlashLesson } from '../../data/learnTypes';
import { learnLessons } from '../../data/flashLessons';
import LessonPlayer from './LessonPlayer';

const expectedLessonIds = [
  'calm-and-grounded',
  'build-your-confidence',
  'tongue-twisters',
  'seven-cs-of-communication',
  'starting-a-conversation',
  'eye-contact-and-body-language',
  'voice-3p',
  'prep-structure-your-answer',
  'listen-like-a-pro',
  'five-habits-to-stop',
  'clean-speech',
  'steady-pace',
  'storytelling-with-car',
  'using-humor',
  'staying-calm-in-conflict',
  'thinking-fast-under-pressure',
  'pitch-command',
  'full-command',
];

const variantLesson: FlashLesson = {
  id: 'voice-3p',
  title: 'Card variants',
  level: 'medium',
  minutes: 1,
  cards: [
    { kind: 'hook', text: 'Hook variant' },
    { kind: 'concept', text: 'Concept variant' },
    { kind: 'flip', question: 'Flip question', answer: 'Flip answer' },
    { kind: 'saythis', dont: 'Avoid this', say: 'Use this' },
    {
      kind: 'voicedemo',
      title: 'Demo title',
      examples: [
        { label: 'wrong', text: 'Wrong example', rate: 1.2, pitch: 1, tip: 'Wrong tip' },
        { label: 'right', text: 'I know what you are doing.', rate: 0.9, pitch: 1, tip: 'Right tip' },
      ],
    },
    { kind: 'quiz', question: 'Quiz question', options: ['Correct option', 'Other option'], answerIndex: 0 },
    { kind: 'tryit', task: 'Try this task' },
    { kind: 'recap', text: 'Recap variant' },
  ],
};

let spokenUtterances: SpeechSynthesisUtterance[];
let speechSynthesisMock: {
  getVoices: ReturnType<typeof vi.fn>;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
  cancel: ReturnType<typeof vi.fn>;
  speak: ReturnType<typeof vi.fn>;
};
let audioInstances: MockAudio[];
let originalWindowDescriptors: Record<string, PropertyDescriptor | undefined>;

class MockSpeechSynthesisUtterance {
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  rate = 1;
  pitch = 1;
  volume = 1;

  constructor(readonly text: string) {}
}

class MockAudio {
  currentTime = 0;
  volume = 1;
  pause = vi.fn();
  play = vi.fn().mockResolvedValue(undefined);
  addEventListener = vi.fn();

  constructor(readonly src: string) {
    audioInstances.push(this);
  }
}

beforeEach(() => {
  spokenUtterances = [];
  audioInstances = [];
  originalWindowDescriptors = {
    Audio: Object.getOwnPropertyDescriptor(window, 'Audio'),
    SpeechSynthesisUtterance: Object.getOwnPropertyDescriptor(window, 'SpeechSynthesisUtterance'),
    speechSynthesis: Object.getOwnPropertyDescriptor(window, 'speechSynthesis'),
  };
  speechSynthesisMock = {
    getVoices: vi.fn(() => []),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    cancel: vi.fn(),
    speak: vi.fn((utterance: SpeechSynthesisUtterance) => spokenUtterances.push(utterance)),
  };
  vi.stubGlobal('SpeechSynthesisUtterance', MockSpeechSynthesisUtterance);
  vi.stubGlobal('speechSynthesis', speechSynthesisMock);
  vi.stubGlobal('Audio', MockAudio);
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockSpeechSynthesisUtterance });
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: speechSynthesisMock });
  Object.defineProperty(window, 'Audio', { configurable: true, value: MockAudio });
});

afterEach(() => {
  cleanup();
  for (const [key, descriptor] of Object.entries(originalWindowDescriptors)) {
    if (descriptor) Object.defineProperty(window, key, descriptor);
    else Reflect.deleteProperty(window, key);
  }
  vi.unstubAllGlobals();
});

describe('LessonPlayer', () => {
  it('matches the canonical lesson order', () => {
    expect(learnLessons.map((lesson) => lesson.id)).toEqual(expectedLessonIds);
  });

  it('renders each supported card variant', async () => {
    render(<LessonPlayer lesson={variantLesson} />);
    expect(screen.getByText('Hook variant')).toBeTruthy();

    const cards = [
      'Concept variant',
      'Flip question',
      'Avoid this',
      'Demo title',
      'Quiz question',
      'Try this task',
      'Recap variant',
    ];

    for (const cardText of cards) {
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));
      expect(await screen.findByText(cardText)).toBeTruthy();

      if (cardText === 'Demo title') {
        expect(screen.getByRole('button', { name: /Wrong way/ })).toBeTruthy();
        expect(screen.getByRole('button', { name: /Right way/ })).toBeTruthy();
      }
    }
  });

  it('plays voice-demo speech with the example rate and pitch', async () => {
    render(<LessonPlayer lesson={variantLesson} />);
    for (let index = 0; index < 4; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    }
    fireEvent.click(await screen.findByRole('button', { name: /Right way/ }));

    await waitFor(() => expect(spokenUtterances).toHaveLength(1));
    expect(spokenUtterances[0].text).toBe('I know what you are doing.');
    expect(spokenUtterances[0].rate).toBe(0.9);
    expect(spokenUtterances[0].pitch).toBe(1);
  });

  it('stops and rewinds a voice-demo recording when the player unmounts', async () => {
    const { unmount } = render(<LessonPlayer lesson={variantLesson} />);
    for (let index = 0; index < 4; index += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    }
    fireEvent.click(await screen.findByRole('button', { name: /Wrong way/ }));

    await waitFor(() => expect(audioInstances).toHaveLength(1));
    const audio = audioInstances[0];
    expect(audio.src).toBe('/audio/demos/voice-3p.mp3');
    expect(audio.play).toHaveBeenCalled();

    audio.currentTime = 2;
    unmount();

    expect(audio.pause).toHaveBeenCalled();
    expect(audio.currentTime).toBe(0);
    expect(speechSynthesisMock.cancel).toHaveBeenCalled();
  });
});
