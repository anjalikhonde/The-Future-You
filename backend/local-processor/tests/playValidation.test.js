import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const {
  MAX_LEADERBOARD_XP,
  MAX_SESSION_ID_LENGTH,
  computeCanonicalLeaderboardXp,
  computeStars,
  resolvePlayLevel,
  validatePlayScorePayload,
} = require('../playValidation.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const vectors = JSON.parse(
  fs.readFileSync(
    path.resolve(__dirname, '..', '..', '..', 'shared-content', 'scoring', 'test-vectors.json'),
    'utf8'
  )
);

const parseNumeric = (value) => {
  if (typeof value === 'number') return value;
  if (value === 'NaN') return Number.NaN;
  if (value === 'Infinity') return Number.POSITIVE_INFINITY;
  if (value === '-Infinity') return Number.NEGATIVE_INFINITY;
  return Number(value);
};

describe('canonical play score validation & server-authoritative rewards', () => {
  it('matches every shared-content stars vector', () => {
    for (const v of vectors.stars) {
      const level = resolvePlayLevel(v.levelId);
      expect(level, `Unknown vector level ${v.levelId}`).toBeTruthy();
      expect(computeStars(parseNumeric(v.score), level)).toBe(v.expected);
    }
  });

  it('rejects invalid payloads and ignores untrusted client XP/stars/levelNumber', () => {
    expect(validatePlayScorePayload({ score: 70, sessionId: 'sess-1' })).toMatchObject({ ok: false, status: 400 });
    expect(validatePlayScorePayload({ levelId: 'unknown-level', score: 70, sessionId: 'sess-1' }))
      .toMatchObject({ ok: false, status: 400 });

    for (const score of [-1, 100.1, Number.NaN, Number.POSITIVE_INFINITY, '70']) {
      expect(validatePlayScorePayload({ levelId: 'level-calm-grounded', score, sessionId: 'sess-1' }))
        .toMatchObject({ ok: false, status: 400 });
    }
    for (const xp of [-1, MAX_LEADERBOARD_XP + 1, 'lots']) {
      expect(validatePlayScorePayload({ levelId: 'level-calm-grounded', score: 70, xp, sessionId: 'sess-1' }))
        .toMatchObject({ ok: false, status: 400 });
    }
    expect(validatePlayScorePayload({ levelId: 'level-calm-grounded', score: 70, sessionId: '' }))
      .toMatchObject({ ok: false, status: 400 });
    expect(validatePlayScorePayload({
      levelId: 'level-calm-grounded',
      score: 70,
      sessionId: 's'.repeat(MAX_SESSION_ID_LENGTH + 1),
    })).toMatchObject({ ok: false, status: 400 });

    const valid = validatePlayScorePayload({
      levelId: 'level-calm-grounded',
      levelNumber: 99,
      score: 62.4,
      stars: 3,
      xp: 40,
      sessionId: '  sess-1  ',
    });
    expect(valid).toMatchObject({
      ok: true,
      levelId: 'level-calm-grounded',
      levelNumber: 1,
      score: 62,
      stars: 1,
      sessionId: 'sess-1',
      clientXpIgnored: true,
    });
  });

  it('derives canonical leaderboard XP for first clears, replays and improvements', () => {
    const level = resolvePlayLevel('level-calm-grounded');
    expect(level.unlockAfterScore).toBe(60);
    expect(level.xpReward).toBe(40);

    expect(computeCanonicalLeaderboardXp({ level, score: 62, stars: 1, existingRow: null }))
      .toEqual({ cleared: true, rewardXp: 40, totalXp: 40, improved: true });
    expect(computeCanonicalLeaderboardXp({ level, score: 50, stars: 0, existingRow: null }))
      .toEqual({ cleared: false, rewardXp: 0, totalXp: 0, improved: true });

    const existing = { score: 62, stars: 1, xp: 40 };
    expect(computeCanonicalLeaderboardXp({ level, score: 30, stars: 0, existingRow: existing }))
      .toEqual({ cleared: true, rewardXp: 0, totalXp: 40, improved: false });
    expect(computeCanonicalLeaderboardXp({ level, score: 62, stars: 3, existingRow: existing }))
      .toEqual({ cleared: true, rewardXp: 0, totalXp: 40, improved: false });

    // Star improvement 1 -> 3: round(40 * 0.2 * 2) = 16 XP.
    expect(computeCanonicalLeaderboardXp({ level, score: 96, stars: 3, existingRow: existing }))
      .toEqual({ cleared: true, rewardXp: 16, totalXp: 56, improved: true });
    // Same-star score improvement: round(40 * 0.1) = 4 XP.
    expect(computeCanonicalLeaderboardXp({ level, score: 66, stars: 1, existingRow: existing }))
      .toEqual({ cleared: true, rewardXp: 4, totalXp: 44, improved: true });
    // First clear after an earlier failed attempt awards the base reward.
    expect(computeCanonicalLeaderboardXp({ level, score: 70, stars: 2, existingRow: { score: 50, stars: 0, xp: 0 } }))
      .toEqual({ cleared: true, rewardXp: 40, totalXp: 40, improved: true });
  });
});
