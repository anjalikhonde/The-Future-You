import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getCanonicalLearnLessonId,
  getPendingLearnSyncIds,
  loadLastActiveLearnLessonId,
  loadLearnProgress,
  mergeLearnProgressRecords,
  saveLastActiveLearnLessonId,
  saveLearnProgress,
  syncLearnProgress,
} from '@/data/learnProgress';
import { learnLessons } from '@/data/learnCourse';

const mockSyncLearnProgressWithSupabase = vi.fn();

vi.mock('@/lib/cloudProgress', () => ({
  syncLearnProgressWithSupabase: (...args: unknown[]) =>
    mockSyncLearnProgressWithSupabase(...args),
}));

describe('Learn canonical catalog, user-scoped persistence & cloud sync', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockSyncLearnProgressWithSupabase.mockReset();
  });

  it('loads 18 canonical course lessons in order with preserved shared-content IDs', () => {
    expect(learnLessons).toHaveLength(18);
    const ids = learnLessons.map((l) => l.id);
    expect(ids).toContain('seven-cs');
    expect(ids).toContain('eye-contact-body-language');
    expect(ids).toContain('prep-structure');
    expect(ids).toContain('storytelling-car');
    expect(ids).not.toContain('seven-cs-of-communication');
    expect(ids).not.toContain('eye-contact-and-body-language');
    expect(ids).not.toContain('prep-structure-your-answer');
    expect(ids).not.toContain('storytelling-with-car');
  });

  it('resolves PR #33 long-slug aliases and shared-content legacy aliases to canonical IDs', () => {
    expect(getCanonicalLearnLessonId('seven-cs-of-communication')).toBe('seven-cs');
    expect(getCanonicalLearnLessonId('eye-contact-and-body-language')).toBe('eye-contact-body-language');
    expect(getCanonicalLearnLessonId('prep-structure-your-answer')).toBe('prep-structure');
    expect(getCanonicalLearnLessonId('storytelling-with-car')).toBe('storytelling-car');
    expect(getCanonicalLearnLessonId('structuring-your-thoughts')).toBe('prep-structure');
    expect(getCanonicalLearnLessonId('posture-and-body-language')).toBe('eye-contact-body-language');
    expect(getCanonicalLearnLessonId('voice-energy-and-volume')).toBe('voice-3p');
    // Historical shared-content mapping preserved for Android & Supabase parity:
    expect(getCanonicalLearnLessonId('tone-and-expression')).toBe('using-humor');
    expect(getCanonicalLearnLessonId('cutting-filler-words')).toBe('clean-speech');
    expect(getCanonicalLearnLessonId('finding-your-pace')).toBe('steady-pace');
    expect(getCanonicalLearnLessonId('nonexistent-lesson-xyz')).toBeNull();
  });

  it('persists partial progress and resumes without allowing stale lower indices to regress', () => {
    const userId = 'user-111';
    saveLearnProgress('seven-cs', { currentCardIndex: 4, stars: 2, xp: 20 }, userId);
    // Attempt stale lower write
    saveLearnProgress('seven-cs', { currentCardIndex: 1, stars: 1, xp: 5 }, userId);
    const loaded = loadLearnProgress(userId);
    expect(loaded['seven-cs']).toMatchObject({
      currentCardIndex: 4,
      stars: 2,
      xp: 20,
    });
    expect(loaded['seven-cs']?.done).toBeUndefined();
  });

  it('preserves done state and the earliest valid completedAt timestamp', () => {
    const userId = 'user-222';
    const earlier = '2026-12-10T10:00:00.000Z';
    const later = '2026-12-18T12:00:00.000Z';

    saveLearnProgress('prep-structure', { done: true, completedAt: later, currentCardIndex: 6 }, userId);
    saveLearnProgress('prep-structure', { done: false, completedAt: earlier, currentCardIndex: 2 }, userId);

    const loaded = loadLearnProgress(userId);
    expect(loaded['prep-structure']).toMatchObject({
      done: true,
      completedAt: earlier,
      currentCardIndex: 6,
    });
  });

  it('isolates Learn progress and last-active lesson strictly by Supabase userId', () => {
    saveLearnProgress('seven-cs', { done: true, currentCardIndex: 7, xp: 50 }, 'user-a');
    saveLastActiveLearnLessonId('seven-cs', 'user-a');

    saveLearnProgress('voice-3p', { currentCardIndex: 2, xp: 10 }, 'user-b');
    saveLastActiveLearnLessonId('voice-3p', 'user-b');

    const progressA = loadLearnProgress('user-a');
    const progressB = loadLearnProgress('user-b');
    const progressAnon = loadLearnProgress(null);

    expect(progressA['seven-cs']?.done).toBe(true);
    expect(progressA['voice-3p']).toBeUndefined();
    expect(progressB['seven-cs']).toBeUndefined();
    expect(progressB['voice-3p']?.currentCardIndex).toBe(2);
    expect(Object.keys(progressAnon)).toHaveLength(0);

    expect(loadLastActiveLearnLessonId('user-a')).toBe('seven-cs');
    expect(loadLastActiveLearnLessonId('user-b')).toBe('voice-3p');
    expect(loadLastActiveLearnLessonId(null)).toBeNull();
  });

  it('migrates legacy unscoped localStorage keys and PR #33 long slugs into anon scope', () => {
    window.localStorage.setItem(
      'learn:seven-cs-of-communication',
      JSON.stringify({ done: true, stars: 3, xp: 25 })
    );
    window.localStorage.setItem(
      'learn:seven-cs',
      JSON.stringify({ stars: 2, xp: 10, currentCardIndex: 5 })
    );
    const loaded = loadLearnProgress(null);
    expect(loaded['seven-cs']).toMatchObject({
      done: true,
      stars: 3,
      xp: 25,
      currentCardIndex: 5,
    });
    expect(window.localStorage.getItem('learn:seven-cs-of-communication')).toBeNull();
    expect(window.localStorage.getItem('learn:seven-cs')).toBeNull();
  });

  it('retains pending queue on offline sync failure and clears on retry success (idempotent)', async () => {
    const userId = 'user-sync-1';
    saveLearnProgress('storytelling-car', { currentCardIndex: 3 }, userId);
    expect(getPendingLearnSyncIds(userId)).toEqual(['storytelling-car']);

    // Offline / failed sync (syncLearnProgressWithSupabase returns null) keeps pending queue and local progress intact.
    mockSyncLearnProgressWithSupabase.mockResolvedValueOnce(null);
    const failed = await syncLearnProgress(userId);
    expect(failed.ok).toBe(false);
    expect(failed.progress['storytelling-car']?.currentCardIndex).toBe(3);
    expect(getPendingLearnSyncIds(userId)).toEqual(['storytelling-car']);
    expect(mockSyncLearnProgressWithSupabase).toHaveBeenCalledWith(userId, {
      'storytelling-car': {
        done: false,
        stars: 0,
        xp: 0,
        currentCardIndex: 3,
        completedAt: null,
      },
    });

    // Retry succeeds and merges higher cloud state monotonically.
    const cloudCompletedAt = '2026-12-15T08:30:00.000Z';
    mockSyncLearnProgressWithSupabase.mockResolvedValueOnce({
      'storytelling-car': {
        currentCardIndex: 6,
        done: true,
        stars: 0,
        xp: 0,
        completedAt: cloudCompletedAt,
      },
    });
    const retried = await syncLearnProgress(userId);
    expect(retried.ok).toBe(true);
    expect(getPendingLearnSyncIds(userId)).toEqual([]);
    expect(retried.progress['storytelling-car']).toMatchObject({
      currentCardIndex: 6,
      done: true,
      completedAt: cloudCompletedAt,
    });

    // Repeated sync with stale lower cloud index does not regress.
    mockSyncLearnProgressWithSupabase.mockResolvedValueOnce({
      'storytelling-car': { currentCardIndex: 1, done: false, stars: 0, xp: 0, completedAt: null },
    });
    const repeated = await syncLearnProgress(userId);
    expect(repeated.ok).toBe(true);
    expect(repeated.progress['storytelling-car']).toMatchObject({
      currentCardIndex: 6,
      done: true,
      completedAt: cloudCompletedAt,
    });
  });

  it('migrates anon progress into the first signed-in user once and keeps later accounts isolated', () => {
    saveLearnProgress('seven-cs', { currentCardIndex: 4, xp: 15 }, null);
    saveLastActiveLearnLessonId('seven-cs', null);

    const firstUser = loadLearnProgress('user-first');
    expect(firstUser['seven-cs']).toMatchObject({ currentCardIndex: 4, xp: 15 });
    expect(loadLastActiveLearnLessonId('user-first')).toBe('seven-cs');
    expect(loadLearnProgress(null)).toEqual({});
    expect(loadLastActiveLearnLessonId(null)).toBeNull();

    const secondUser = loadLearnProgress('user-second');
    expect(secondUser).toEqual({});
    expect(loadLastActiveLearnLessonId('user-second')).toBeNull();
  });

  it('canonicalizes legacy aliases during cloud sync result merge', async () => {
    const userId = 'user-alias';
    saveLearnProgress('using-humor', { currentCardIndex: 2 }, userId);
    mockSyncLearnProgressWithSupabase.mockResolvedValueOnce({
      'tone-and-expression': {
        done: true,
        stars: 3,
        xp: 30,
        currentCardIndex: 4,
        completedAt: '2026-12-16T00:00:00.000Z',
      },
    });
    const result = await syncLearnProgress(userId);
    expect(result.ok).toBe(true);
    expect(result.progress).not.toHaveProperty('tone-and-expression');
    expect(result.progress['using-humor']).toMatchObject({
      done: true,
      stars: 3,
      xp: 30,
      currentCardIndex: 4,
      completedAt: '2026-12-16T00:00:00.000Z',
    });
  });

  it('preserves saves made while a sync upload is in flight and keeps them pending', async () => {
    const userId = 'user-race';
    saveLearnProgress('storytelling-car', { currentCardIndex: 2 }, userId);
    mockSyncLearnProgressWithSupabase.mockImplementationOnce(async () => {
      // Simulate a user advancing while the network request is in flight.
      saveLearnProgress('storytelling-car', { currentCardIndex: 5 }, userId);
      return {
        'storytelling-car': {
          done: false,
          stars: 0,
          xp: 0,
          currentCardIndex: 3,
          completedAt: null,
        },
      };
    });

    const result = await syncLearnProgress(userId);
    expect(result.ok).toBe(true);
    expect(result.progress['storytelling-car']?.currentCardIndex).toBe(5);
    expect(loadLearnProgress(userId)['storytelling-car']?.currentCardIndex).toBe(5);
    expect(getPendingLearnSyncIds(userId)).toEqual(['storytelling-car']);
  });

  it('mergeLearnProgressRecords is commutative and monotonic', () => {
    const a = { currentCardIndex: 2, stars: 3, xp: 10, done: false };
    const b = { currentCardIndex: 5, stars: 1, xp: 40, done: true, completedAt: '2026-12-12T00:00:00.000Z' };
    expect(mergeLearnProgressRecords([a, b])).toEqual(mergeLearnProgressRecords([b, a]));
    expect(mergeLearnProgressRecords([a, b])).toEqual({
      currentCardIndex: 5,
      stars: 3,
      xp: 40,
      done: true,
      completedAt: '2026-12-12T00:00:00.000Z',
    });
  });
});
