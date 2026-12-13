import { getLevelById, type LevelProgress } from '@/data/playLevels';

/** Current storage key (v4). */
export const PLAY_PROGRESS_STORAGE_KEY = 'tfu_play_progress_v4';
/** Interim 18-level build: level-1..level-12 meant different activities. */
export const INTERIM_V3_PROGRESS_KEY = 'tfu_play_progress_v3';
/** Shipped 12-level ladder: level-1..level-12 map to the original activities. */
export const LEGACY_V2_PROGRESS_KEY = 'tfu_play_progress_v2';

/**
 * The first 18-level build reused level-1..level-12 for newly inserted
 * lessons. This maps those interim ids back to the stable activity ids so
 * nobody's progress is silently credited to a different lesson.
 */
export const INTERIM_V3_ID_MAP: Readonly<Record<string, string>> = {
  'level-1': 'level-calm-grounded',
  'level-2': 'level-build-confidence',
  'level-3': 'level-1',
  'level-4': 'level-2',
  'level-5': 'level-3',
  'level-6': 'level-4',
  'level-7': 'level-5',
  'level-8': 'level-6',
  'level-9': 'level-7',
  'level-10': 'level-8',
  'level-11': 'level-clean-speech',
  'level-12': 'level-steady-pace',
  'level-13': 'level-9',
  'level-14': 'level-10',
  'level-15': 'level-11',
  'level-16': 'level-12',
  'level-17': 'level-pitch-command',
  'level-18': 'level-full-command',
};

export const isLevelProgress = (value: unknown): value is LevelProgress => {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<LevelProgress>;
  return (
    typeof candidate.bestScore === 'number' &&
    Number.isFinite(candidate.bestScore) &&
    typeof candidate.stars === 'number' &&
    typeof candidate.attempts === 'number' &&
    (candidate.status === 'available' || candidate.status === 'locked' || candidate.status === 'completed') &&
    (candidate.completedAt === null ||
      candidate.completedAt === undefined ||
      typeof candidate.completedAt === 'string')
  );
};

const pickBestProgress = (a: LevelProgress, b: LevelProgress): LevelProgress => {
  if (b.bestScore !== a.bestScore) return b.bestScore > a.bestScore ? b : a;
  if (b.stars !== a.stars) return b.stars > a.stars ? b : a;
  return b.status === 'completed' && a.status !== 'completed' ? b : a;
};

/** Drop unknown ids and merge duplicate entries, keeping the strongest result. */
export const sanitizeProgress = (
  raw: unknown,
  idMap?: Readonly<Record<string, string>>
): Record<string, LevelProgress> => {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, LevelProgress> = {};

  for (const [rawId, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!isLevelProgress(value)) continue;
    const stableId = idMap?.[rawId] ?? rawId;
    if (!getLevelById(stableId)) continue;
    const existing = result[stableId];
    result[stableId] = existing ? pickBestProgress(existing, value) : value;
  }

  return result;
};

export interface ProgressMigration {
  progress: Record<string, LevelProgress>;
  sourceKey: string | null;
}

/**
 * Resolve stored progress in priority order:
 *   1. v4 (current, stable activity ids)
 *   2. v3 (interim 18-level build, remapped by activity)
 *   3. v2 (shipped 12-level ladder, already using stable legacy ids)
 *
 * `read` is injected so callers (and tests) can pass localStorage or an
 * in-memory store. The current key always wins: if it exists but is empty, we
 * do not resurrect older data the user has already cleared.
 */
export const migrateProgress = (
  read: (key: string) => string | null
): ProgressMigration => {
  const sources: Array<{ key: string; idMap?: Readonly<Record<string, string>> }> = [
    { key: PLAY_PROGRESS_STORAGE_KEY },
    { key: INTERIM_V3_PROGRESS_KEY, idMap: INTERIM_V3_ID_MAP },
    { key: LEGACY_V2_PROGRESS_KEY },
  ];

  for (const source of sources) {
    const raw = read(source.key);
    if (raw === null) continue;

    try {
      const parsed = JSON.parse(raw);
      const progress = sanitizeProgress(parsed, source.idMap);
      const isCurrent = source.key === PLAY_PROGRESS_STORAGE_KEY;
      if (isCurrent || Object.keys(progress).length > 0) {
        return { progress, sourceKey: source.key };
      }
    } catch {
      // Corrupt current data should not fall back to stale keys either.
      if (source.key === PLAY_PROGRESS_STORAGE_KEY) {
        return { progress: {}, sourceKey: source.key };
      }
    }
  }

  return { progress: {}, sourceKey: null };
};
