import { describe, expect, it } from 'vitest';
import {
  PLAY_LEVELS,
  buildScoreBreakdown,
  getLevelById,
  getLevelStatus,
  isLevelUnlocked,
  type LevelProgress,
  type PlayLevel,
} from '@/data/playLevels';
import { learnLessons } from '@/data/learnLessons';

const legacyIdTitle: Record<string, string> = {
  'level-1': 'Tongue Twisters',
  'level-2': 'The 7 Cs of Communication',
  'level-3': 'Starting a Conversation',
  'level-4': 'Eye Contact & Body Language',
  'level-5': 'Voice 3P — Pitch, Pace, Pause',
  'level-6': 'PREP — Structure Your Answer',
  'level-7': 'Listen Like a Pro',
  'level-8': 'Five Habits to Stop',
  'level-9': 'Storytelling with CAR',
  'level-10': 'Using Humor',
  'level-11': 'Staying Calm in Conflict',
  'level-12': 'Thinking Fast Under Pressure',
};

const newIdTitle: Record<string, string> = {
  'level-calm-grounded': 'Calm & Grounded',
  'level-build-confidence': 'Build Your Confidence',
  'level-clean-speech': 'Clean Speech',
  'level-steady-pace': 'Steady Pace',
  'level-pitch-command': 'Pitch Command',
  'level-full-command': 'Full Command',
};

const progressFor = (status: LevelProgress['status'], bestScore = 0): LevelProgress => ({
  bestScore,
  stars: status === 'completed' ? 3 : 0,
  attempts: status === 'completed' ? 1 : 0,
  status,
  completedAt: status === 'completed' ? '2026-12-13T00:00:00.000Z' : null,
});

const progressMap = (entries: Array<[string, LevelProgress]>): Record<string, LevelProgress> =>
  Object.fromEntries(entries);

const byId = (id: string): PlayLevel => {
  const level = getLevelById(id);
  if (!level) throw new Error(`Missing level: ${id}`);
  return level;
};

describe('Play level ids', () => {
  it('has 18 unique levels numbered 1..18 in ladder order', () => {
    expect(PLAY_LEVELS).toHaveLength(18);
    expect(PLAY_LEVELS.map((level) => level.level)).toEqual(
      Array.from({ length: 18 }, (_, index) => index + 1)
    );
    expect(new Set(PLAY_LEVELS.map((level) => level.id)).size).toBe(18);
    expect(new Set(PLAY_LEVELS.map((level) => level.title)).size).toBe(18);
  });

  it('keeps the legacy 12 ids attached to their original activities', () => {
    for (const [id, title] of Object.entries(legacyIdTitle)) {
      expect(byId(id).title).toBe(title);
    }
  });

  it('gives the six new activities fresh, non-colliding ids', () => {
    for (const [id, title] of Object.entries(newIdTitle)) {
      expect(byId(id).title).toBe(title);
      expect(legacyIdTitle[id]).toBeUndefined();
    }
  });

  it('never reuses a legacy id for a different activity', () => {
    for (const level of PLAY_LEVELS) {
      const legacyTitle = legacyIdTitle[level.id];
      if (legacyTitle) expect(level.title).toBe(legacyTitle);
    }
  });
});

describe('Learn ↔ Play mapping', () => {
  it('maps all 18 lessons to distinct Play levels in the same order', () => {
    expect(learnLessons).toHaveLength(18);
    const playLevelIds = learnLessons.map((lesson) => lesson.playLevelId);
    expect(new Set(playLevelIds).size).toBe(18);

    learnLessons.forEach((lesson, index) => {
      expect(lesson.playLevelId).toBe(PLAY_LEVELS[index].id);
      expect(getLevelById(lesson.playLevelId ?? '')).toBeDefined();
    });
  });
});

describe('Ladder unlocks by order, not id number', () => {
  it('unlocks level 1 and locks level 2 until the first is cleared', () => {
    expect(getLevelStatus(PLAY_LEVELS[0], {}).status).toBe('available');
    expect(getLevelStatus(PLAY_LEVELS[1], {}).status).toBe('locked');
    expect(isLevelUnlocked(1, {})).toBe(true);
    expect(isLevelUnlocked(2, {})).toBe(false);
  });

  it('uses the previous ladder level even when its id is a legacy number', () => {
    const progress = progressMap([[byId('level-calm-grounded').id, progressFor('completed')]]);
    const second = getLevelStatus(PLAY_LEVELS[1], progress);
    expect(second.status).toBe('available');
    expect(isLevelUnlocked(2, progress)).toBe(true);

    // Position 3 is legacy "level-1" — its previous is position 2.
    expect(isLevelUnlocked(3, progress)).toBe(false);
  });

  it('keeps migrated cleared levels cleared even if new levels were inserted before them', () => {
    const progress = progressMap([[byId('level-1').id, progressFor('completed', 90)]]);
    const tongueTwisters = getLevelStatus(byId('level-1'), progress);
    expect(tongueTwisters.status).toBe('completed');
    expect(tongueTwisters.bestScore).toBe(90);

    // The new first level is still available; the second remains locked.
    expect(getLevelStatus(byId('level-calm-grounded'), progress).status).toBe('available');
    expect(getLevelStatus(byId('level-build-confidence'), progress).status).toBe('locked');
  });
});

describe('Transparent score breakdown', () => {
  it('gives zero speaking points on silence for a mic level', () => {
    const level = byId('level-1'); // Tongue Twisters, needsMic
    const breakdown = buildScoreBreakdown({ level, warmup: 100, seconds: 0, covered: 0 });
    const speaking = breakdown.parts.find((part) => part.label === 'Speaking time');
    expect(speaking?.points).toBe(0);
    expect(breakdown.total).toBe(50); // only the warm-up game
  });

  it('reaches 100 when warm-up, speaking time and challenges are all complete', () => {
    const level = byId('level-1');
    const breakdown = buildScoreBreakdown({
      level,
      warmup: 100,
      seconds: level.game.speakSeconds,
      covered: level.game.challenges?.length ?? 0,
    });
    expect(breakdown.total).toBe(100);
  });

  it('scores quizzes on accuracy only (no speaking part)', () => {
    const level = byId('level-2'); // 7 Cs, needsMic false
    const breakdown = buildScoreBreakdown({ level, warmup: 80, seconds: 60, covered: 3 });
    expect(breakdown.parts).toHaveLength(1);
    expect(breakdown.total).toBe(80);
  });

  it('returns a bounded, non-empty breakdown for every level', () => {
    for (const level of PLAY_LEVELS) {
      expect(level.game.howToPlay, `${level.title} has how-to-play copy`).toBeTruthy();
      const breakdown = buildScoreBreakdown({
        level,
        warmup: 100,
        seconds: level.game.speakSeconds,
        covered: level.game.challenges?.length ?? 0,
      });
      expect(breakdown.parts.length).toBeGreaterThan(0);
      expect(breakdown.total).toBeGreaterThanOrEqual(0);
      expect(breakdown.total).toBeLessThanOrEqual(100);
    }
  });
});
