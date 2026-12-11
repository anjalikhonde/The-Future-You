import { describe, expect, it } from 'vitest';

process.env.SUPABASE_URL = process.env.SUPABASE_URL || 'http://127.0.0.1:54321';
process.env.SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'test-service-role-key';
process.env.ENABLE_QUEUE = 'false';

const { calculateEnergyScore, computeScores } = await import('../scoring.js');
const { default: serverModule } = await import('../server.js');
const { claimNextJob, normalizeStorageObjectPath, setSupabaseClient } = serverModule;

describe('AI scoring calibration & multimodal integration', () => {
  it('normalizes 16-bit PCM RMS via dBFS instead of saturating speech at 100', () => {
    expect(calculateEnergyScore(0)).toBe(0);
    // Quiet speech (~250 RMS / -42 dBFS) vs normal conversational speech (~2500 RMS / -22 dBFS)
    const quiet = calculateEnergyScore(250);
    const conversational = calculateEnergyScore(2500);
    const loud = calculateEnergyScore(12000);
    expect(quiet).toBeGreaterThan(20);
    expect(quiet).toBeLessThan(conversational);
    expect(conversational).toBeGreaterThan(60);
    expect(conversational).toBeLessThan(95);
    expect(loud).toBeGreaterThanOrEqual(80);
  });

  it('does not invent posture or structure=95 when unavailable', () => {
    const scored = computeScores(
      {
        duration: 30,
        transcript: 'Hello world testing clarity and pace.',
        filler_count: 1,
        posture_available: false,
        posture_score: null,
        average_rms: 2200,
        wpm_std_dev: 4,
      },
      { toneScore: 72, phase1StructureScore: null, advancedMetrics: null }
    );

    expect(scored.postureAvailable).toBe(false);
    expect(scored.confidenceScore).toBeNull();
    expect(scored.structureScore).toBeNull();
    // Re-weighted overall score excludes null confidence rather than substituting fake 0.5 posture
    expect(scored.overallScore).toBeGreaterThan(40);
  });

  it('integrates Phase 2 coherence and fusion scores into overall output', () => {
    const baseResults = {
      duration: 60,
      transcript: 'Structured reflection builds clarity over time. Practicing daily creates momentum.',
      filler_count: 0,
      posture_available: true,
      posture_score: 0.9,
      average_shoulder_slope: 0.01,
      average_centering_offset: 0.02,
      average_rms: 3000,
      wpm_std_dev: 2,
    };

    const withoutPhase2 = computeScores(baseResults, {
      toneScore: 75,
      phase1StructureScore: 65,
      advancedMetrics: null,
    });
    const withPhase2 = computeScores(baseResults, {
      toneScore: 75,
      phase1StructureScore: 65,
      advancedMetrics: {
        coherence: { flow_score: 0.88 },
        fusion: { congruence_score: 82 },
        kinematic: { posture_index: 0.85 },
      },
    });

    expect(withPhase2.phase2Integrated).toBe(true);
    expect(withPhase2.structureScore).toBe(88);
    expect(withPhase2.confidenceScore).not.toBe(withoutPhase2.confidenceScore);
  });
});

describe('Worker queue atomic claiming & path helpers', () => {
  it('normalizes both raw storage paths and Supabase URLs', () => {
    expect(normalizeStorageObjectPath('user-1/rec-1/video.mp4')).toBe('user-1/rec-1/video.mp4');
    expect(
      normalizeStorageObjectPath('https://proj.supabase.co/storage/v1/object/public/recordings/user-1/rec-1/video.mp4?t=123')
    ).toBe('user-1/rec-1/video.mp4');
  });

  it('loses race gracefully when another worker already claimed the row', async () => {
    const fakeClient = {
      from: () => {
        let isUpdate = false;
        const chain = {
          select: () => chain,
          update: () => {
            isUpdate = true;
            return chain;
          },
          eq: () => chain,
          lt: () => Promise.resolve({ error: null }),
          order: () => chain,
          limit: () =>
            isUpdate
              ? chain
              : Promise.resolve({ data: [{ id: 'rec-1', video_url: 'user-1/rec-1.mp4' }], error: null }),
          maybeSingle: () => Promise.resolve({ data: null, error: null }),
        };
        return chain;
      },
    };
    setSupabaseClient(fakeClient);
    const res = await claimNextJob();
    expect(res.job).toBeNull();
    expect(res.lostRace).toBe(true);
  });
});
