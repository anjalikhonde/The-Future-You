import { describe, expect, it } from 'vitest';
import {
  INTERIM_V3_ID_MAP,
  INTERIM_V3_PROGRESS_KEY,
  LEGACY_V2_PROGRESS_KEY,
  PLAY_PROGRESS_STORAGE_KEY,
  migrateProgress,
  sanitizeProgress,
} from '@/lib/playProgress';
import { PLAY_LEVELS, getLevelById, type LevelProgress } from '@/data/playLevels';

const progress = (bestScore: number, status: LevelProgress['status'] = 'completed'): LevelProgress => ({
  bestScore,
  stars: status === 'completed' ? 2 : 0,
  attempts: 1,
  status,
  completedAt: status === 'completed' ? '2026-12-13T00:00:00.000Z' : null,
});

const store = (entries: Record<string, string | null>) => (key: string) => entries[key] ?? null;

describe('Play progress migration', () => {
  it('prefers the current v4 key over older stores', () => {
    const result = migrateProgress(
      store({
        [PLAY_PROGRESS_STORAGE_KEY]: JSON.stringify({ 'level-1': progress(88) }),
        [INTERIM_V3_PROGRESS_KEY]: JSON.stringify({ 'level-3': progress(95) }),
        [LEGACY_V2_PROGRESS_KEY]: JSON.stringify({ 'level-1': progress(60) }),
      })
    );
    expect(result.sourceKey).toBe(PLAY_PROGRESS_STORAGE_KEY);
    expect(result.progress['level-1'].bestScore).toBe(88);
  });

  it('remaps the interim v3 ladder back to stable activity ids', () => {
    const result = migrateProgress(
      store({
        [INTERIM_V3_PROGRESS_KEY]: JSON.stringify({
          'level-1': progress(70), // interim: Calm & Grounded
          'level-3': progress(80), // interim: Tongue Twisters (legacy level-1)
          'level-16': progress(90), // interim: Thinking Fast (legacy level-12)
        }),
      })
    );

    expect(result.sourceKey).toBe(INTERIM_V3_PROGRESS_KEY);
    expect(result.progress['level-calm-grounded'].bestScore).toBe(70);
    expect(result.progress['level-1'].bestScore).toBe(80);
    expect(result.progress['level-12'].bestScore).toBe(90);
  });

  it('copies the shipped v2 ladder 1:1 because its ids are the stable legacy ids', () => {
    const result = migrateProgress(
      store({
        [LEGACY_V2_PROGRESS_KEY]: JSON.stringify({
          'level-1': progress(61),
          'level-9': progress(77),
          'level-12': progress(84),
        }),
      })
    );

    expect(result.sourceKey).toBe(LEGACY_V2_PROGRESS_KEY);
    expect(result.progress['level-1'].bestScore).toBe(61);
    expect(result.progress['level-9'].bestScore).toBe(77);
    expect(result.progress['level-12'].bestScore).toBe(84);
  });

  it('drops unknown ids from the old 10-level ladder and invalid entries', () => {
    const result = migrateProgress(
      store({
        [LEGACY_V2_PROGRESS_KEY]: JSON.stringify({
          'level-1': progress(50),
          'level-30': progress(99),
          'not-a-level': progress(99),
          'level-2': { bestScore: 'oops' },
        }),
      })
    );

    expect(Object.keys(result.progress)).toEqual(['level-1']);
  });

  it('does not resurrect old progress when the current key is empty', () => {
    const result = migrateProgress(
      store({
        [PLAY_PROGRESS_STORAGE_KEY]: JSON.stringify({}),
        [LEGACY_V2_PROGRESS_KEY]: JSON.stringify({ 'level-1': progress(70) }),
      })
    );

    expect(result.sourceKey).toBe(PLAY_PROGRESS_STORAGE_KEY);
    expect(result.progress).toEqual({});
  });

  it('does not fall back when the current key is corrupt', () => {
    const result = migrateProgress(
      store({
        [PLAY_PROGRESS_STORAGE_KEY]: '{not json',
        [LEGACY_V2_PROGRESS_KEY]: JSON.stringify({ 'level-1': progress(70) }),
      })
    );

    expect(result.sourceKey).toBe(PLAY_PROGRESS_STORAGE_KEY);
    expect(result.progress).toEqual({});
  });

  it('maps every interim id to a real, unique stable level', () => {
    const values = Object.values(INTERIM_V3_ID_MAP);
    expect(Object.keys(INTERIM_V3_ID_MAP)).toHaveLength(18);
    expect(new Set(values).size).toBe(18);
    for (const stableId of values) {
      expect(getLevelById(stableId), `${stableId} should exist`).toBeDefined();
    }
    expect(new Set(values)).toEqual(new Set(PLAY_LEVELS.map((level) => level.id)));
  });
});

describe('sanitizeProgress', () => {
  it('keeps the strongest result when two ids collapse onto one level', () => {
    const result = sanitizeProgress(
      {
        a: progress(40),
        b: progress(90),
        c: progress(90, 'available'),
      },
      { a: 'level-1', b: 'level-1', c: 'level-1' }
    );
    expect(result['level-1'].bestScore).toBe(90);
    expect(result['level-1'].status).toBe('completed');
  });
});
