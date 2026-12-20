// User-scoped Learn progress persistence backed by localStorage (offline cache)
// and canonical cloudProgress.ts (syncLearnProgressWithSupabase) for Supabase cloud sync.
import { learnLessons, courseLessonAliases, getCanonicalCourseLessonId } from '@/data/learnCourse';
import { sharedLearnCatalog } from '@/lib/shared-content';
import { syncLearnProgressWithSupabase } from '@/lib/cloudProgress';

export interface LearnProgress {
  done?: boolean;
  stars?: number;
  xp?: number;
  currentCardIndex?: number;
  completedAt?: string;
}

const ANON_SCOPE = 'anon';
const LAST_ACTIVE_SUFFIX = 'last-active';
const LEGACY_LAST_ACTIVE_KEY = 'learn:last-active';
const PENDING_SYNC_PREFIX = 'learn-pending-sync:';

const scopePrefix = (userId?: string | null): string => `learn:${userId || ANON_SCOPE}:`;
const lastActiveKey = (userId?: string | null): string => `${scopePrefix(userId)}${LAST_ACTIVE_SUFFIX}`;
const lessonStorageKey = (lessonId: string, userId?: string | null): string =>
  `${scopePrefix(userId)}${lessonId}`;
const pendingSyncKey = (userId: string): string => `${PENDING_SYNC_PREFIX}${userId}`;

// All known legacy aliases (PR #33 long slugs + canonical shared-content legacyLearnId/route mappings).
// Canonical IDs are preserved (seven-cs, eye-contact-body-language, prep-structure, storytelling-car).
export const buildLegacyLearnAliases = (): Record<string, string> => ({
  ...sharedLearnCatalog.canonicalIdMap,
  ...courseLessonAliases,
});

export const getCanonicalLearnLessonId = (id: string): string | null =>
  getCanonicalCourseLessonId(id);

const parseIsoTimestamp = (value: unknown): string | undefined => {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : undefined;
};

const pickEarliestIso = (a?: string, b?: string): string | undefined => {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(a) <= Date.parse(b) ? a : b;
};

const parseProgress = (raw: string | null): LearnProgress | null => {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null;
    const record = parsed as Record<string, unknown>;
    const progress: LearnProgress = {};
    if (record.done === true || record.completed === true) progress.done = true;
    if (typeof record.stars === 'number' && Number.isFinite(record.stars)) {
      progress.stars = Math.max(0, record.stars);
    }
    if (typeof record.xp === 'number' && Number.isFinite(record.xp)) {
      progress.xp = Math.max(0, record.xp);
    }
    const idx = record.currentCardIndex ?? record.current_card_index;
    if (typeof idx === 'number' && Number.isFinite(idx)) {
      progress.currentCardIndex = Math.max(0, Math.floor(idx));
    }
    const completedAt = parseIsoTimestamp(record.completedAt ?? record.completed_at);
    if (completedAt) progress.completedAt = completedAt;
    return progress;
  } catch {
    return null;
  }
};

// Monotonic merge: never decreases currentCardIndex, stars, or xp; done is sticky true;
// completedAt retains the earliest valid timestamp.
export const mergeLearnProgressRecords = (records: LearnProgress[]): LearnProgress => {
  const merged: LearnProgress = {};
  if (records.some((r) => r.done === true)) merged.done = true;
  const stars = records.flatMap((r) => (r.stars === undefined ? [] : [r.stars]));
  const xp = records.flatMap((r) => (r.xp === undefined ? [] : [r.xp]));
  const indices = records.flatMap((r) =>
    r.currentCardIndex === undefined ? [] : [r.currentCardIndex]
  );
  if (stars.length > 0) merged.stars = Math.max(...stars);
  if (xp.length > 0) merged.xp = Math.max(...xp);
  if (indices.length > 0) merged.currentCardIndex = Math.max(...indices);
  let earliest: string | undefined;
  for (const r of records) {
    earliest = pickEarliestIso(earliest, r.completedAt);
  }
  if (earliest) merged.completedAt = earliest;
  return merged;
};

const getStorage = (): Storage | null => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
};

const readProgress = (storage: Storage, key: string): LearnProgress | null => {
  try {
    return parseProgress(storage.getItem(key));
  } catch {
    return null;
  }
};

// Load progress for the given Supabase userId (or 'anon' when signed out).
// Migrates legacy unscoped keys, alias keys, and first-sign-in anon progress once.
export const loadLearnProgress = (userId?: string | null): Record<string, LearnProgress> => {
  const progress: Record<string, LearnProgress> = {};
  const storage = getStorage();
  if (!storage) return progress;

  const aliases = buildLegacyLearnAliases();
  const isUser = Boolean(userId);

  for (const lesson of learnLessons) {
    const aliasIds = Object.entries(aliases)
      .filter(([alias, canonical]) => canonical === lesson.id && alias !== lesson.id)
      .map(([alias]) => alias);

    const activeKeys = [
      lessonStorageKey(lesson.id, userId),
      ...aliasIds.map((alias) => lessonStorageKey(alias, userId)),
    ];
    // On first sign-in, migrate anon-scoped progress into the user scope and then remove it.
    const anonKeys = isUser
      ? [
          lessonStorageKey(lesson.id, null),
          ...aliasIds.map((alias) => lessonStorageKey(alias, null)),
        ]
      : [];
    // Always absorb legacy unscoped keys written by the pre-scoping pages.
    const legacyKeys = [
      `learn:${lesson.id}`,
      ...aliasIds.map((alias) => `learn:${alias}`),
    ];

    const records = [...activeKeys, ...anonKeys, ...legacyKeys]
      .map((key) => readProgress(storage, key))
      .filter((record): record is LearnProgress => record !== null);

    if (records.length === 0) continue;
    const merged = mergeLearnProgressRecords(records);
    progress[lesson.id] = merged;

    try {
      storage.setItem(lessonStorageKey(lesson.id, userId), JSON.stringify(merged));
      for (const alias of aliasIds) {
        storage.removeItem(lessonStorageKey(alias, userId));
      }
      if (isUser) {
        storage.removeItem(lessonStorageKey(lesson.id, null));
        for (const alias of aliasIds) {
          storage.removeItem(lessonStorageKey(alias, null));
        }
      }
      storage.removeItem(`learn:${lesson.id}`);
      for (const alias of aliasIds) {
        storage.removeItem(`learn:${alias}`);
      }
    } catch {
      // Ignore quota/storage write failures
    }
  }

  return progress;
};

// Save a single lesson update monotonically into the user's scoped cache and mark pending sync.
export const saveLearnProgress = (
  lessonId: string,
  update: LearnProgress,
  userId?: string | null
): LearnProgress | null => {
  const canonicalId = getCanonicalLearnLessonId(lessonId);
  if (!canonicalId) return null;

  const storage = getStorage();
  const existing = storage
    ? readProgress(storage, lessonStorageKey(canonicalId, userId))
    : null;
  const normalizedUpdate: LearnProgress = {
    ...update,
    completedAt:
      update.done === true
        ? pickEarliestIso(existing?.completedAt, parseIsoTimestamp(update.completedAt) ?? new Date().toISOString())
        : parseIsoTimestamp(update.completedAt),
  };

  const merged = mergeLearnProgressRecords(
    existing ? [existing, normalizedUpdate] : [normalizedUpdate]
  );

  if (storage) {
    try {
      storage.setItem(lessonStorageKey(canonicalId, userId), JSON.stringify(merged));
      if (userId) markPendingLearnSync(userId, canonicalId, storage);
    } catch {
      // Ignore quota/storage write failures
    }
  }

  return merged;
};

const markPendingLearnSync = (userId: string, lessonId: string, storage: Storage): void => {
  try {
    const raw = storage.getItem(pendingSyncKey(userId));
    const current = raw ? (JSON.parse(raw) as unknown) : [];
    const list = Array.isArray(current) ? current.filter((x): x is string => typeof x === 'string') : [];
    if (!list.includes(lessonId)) {
      list.push(lessonId);
      storage.setItem(pendingSyncKey(userId), JSON.stringify(list));
    }
  } catch {
    // Ignore corrupt queue entries
  }
};

export const getPendingLearnSyncIds = (userId: string): string[] => {
  const storage = getStorage();
  if (!storage || !userId) return [];
  try {
    const raw = storage.getItem(pendingSyncKey(userId));
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

// Synchronize user-scoped Learn progress with Supabase via canonical cloudProgress.ts.
// Idempotent and safe offline: keeps pending IDs for retry if the network call fails.
export const syncLearnProgress = async (
  userId: string
): Promise<{ ok: boolean; progress: Record<string, LearnProgress> }> => {
  const localProgress = loadLearnProgress(userId);
  if (!userId) return { ok: false, progress: localProgress };

  const storage = getStorage();
  const localMap: Record<
    string,
    { done: boolean; stars: number; xp: number; currentCardIndex: number; completedAt: string | null }
  > = {};

  for (const [lessonId, entry] of Object.entries(localProgress)) {
    localMap[lessonId] = {
      done: entry.done === true,
      stars: entry.stars ?? 0,
      xp: entry.xp ?? 0,
      currentCardIndex: entry.currentCardIndex ?? 0,
      completedAt: entry.completedAt ?? null,
    };
  }

  try {
    const cloud = await syncLearnProgressWithSupabase(userId, localMap);
    if (!cloud) return { ok: false, progress: localProgress };

    // Re-read local progress after the await so saves made during sync are not overwritten.
    const freshLocal = loadLearnProgress(userId);
    const mergedAll: Record<string, LearnProgress> = { ...freshLocal };
    for (const [lessonId, entry] of Object.entries(cloud)) {
      const canonicalId = getCanonicalLearnLessonId(lessonId);
      if (!canonicalId) continue;
      const prev = mergedAll[canonicalId];
      const next = mergeLearnProgressRecords([
        ...(prev ? [prev] : []),
        {
          done: entry.done || undefined,
          stars: entry.stars,
          xp: entry.xp,
          currentCardIndex: entry.currentCardIndex,
          completedAt: entry.completedAt ?? undefined,
        },
      ]);
      mergedAll[canonicalId] = next;
      if (storage) {
        try {
          storage.setItem(lessonStorageKey(canonicalId, userId), JSON.stringify(next));
        } catch {
          // Ignore storage write error
        }
      }
    }

    if (storage) {
      try {
        // Keep markers for lessons edited while the upload was in flight.
        const stillPending = getPendingLearnSyncIds(userId).filter((id) => {
          const canonicalId = getCanonicalLearnLessonId(id);
          if (!canonicalId) return false;
          return JSON.stringify(freshLocal[canonicalId] ?? null) !== JSON.stringify(localProgress[canonicalId] ?? null);
        });
        if (stillPending.length > 0) {
          storage.setItem(pendingSyncKey(userId), JSON.stringify(stillPending));
        } else {
          storage.removeItem(pendingSyncKey(userId));
        }
      } catch {
        // Ignore storage error
      }
    }

    return { ok: true, progress: mergedAll };
  } catch {
    return { ok: false, progress: localProgress };
  }
};

export const loadLastActiveLearnLessonId = (userId?: string | null): string | null => {
  const storage = getStorage();
  if (!storage) return null;
  const isUser = Boolean(userId);
  const keys = [
    lastActiveKey(userId),
    ...(isUser ? [lastActiveKey(null)] : []),
    LEGACY_LAST_ACTIVE_KEY,
  ];
  let canonicalId: string | null = null;
  for (const key of keys) {
    try {
      const raw = storage.getItem(key);
      if (!raw) continue;
      const resolved = getCanonicalLearnLessonId(raw);
      if (resolved) {
        canonicalId = resolved;
        break;
      }
    } catch {
      // Ignore storage read error
    }
  }
  if (!canonicalId) return null;
  try {
    storage.setItem(lastActiveKey(userId), canonicalId);
    if (isUser) storage.removeItem(lastActiveKey(null));
    storage.removeItem(LEGACY_LAST_ACTIVE_KEY);
  } catch {
    // Ignore storage write error
  }
  return canonicalId;
};

export const saveLastActiveLearnLessonId = (lessonId: string, userId?: string | null): void => {
  const canonicalId = getCanonicalLearnLessonId(lessonId);
  if (!canonicalId) {
    throw new Error(`Unknown canonical Learn lesson: ${lessonId}`);
  }
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(lastActiveKey(userId), canonicalId);
  } catch {
    // Ignore storage write error
  }
};
