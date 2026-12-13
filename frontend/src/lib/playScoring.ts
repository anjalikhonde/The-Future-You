/** Browser-side voice activity helpers, kept pure so they can be tested. */

export type VoiceMeterState = 'idle' | 'active' | 'unavailable';

/** RMS gate for voice activity detection (0..1 amplitude). */
export const VOICE_RMS_THRESHOLD = 0.02;

/**
 * Root-mean-square of Web Audio time-domain bytes (silence is centred on 128).
 */
export const computeRms = (timeDomainData: Uint8Array): number => {
  if (timeDomainData.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < timeDomainData.length; i++) {
    const value = (timeDomainData[i] - 128) / 128;
    sum += value * value;
  }
  return Math.sqrt(sum / timeDomainData.length);
};

export const isVoiceActivity = (
  rms: number,
  threshold: number = VOICE_RMS_THRESHOLD
): boolean => rms > threshold;

/**
 * Only actual detected voice time counts. If the meter never started (old
 * browser, blocked AudioContext, uploaded take), speaking points are 0 instead
 * of silently crediting the full duration.
 */
export const resolveSpeakingSeconds = (opts: {
  needsMic: boolean;
  meterState: VoiceMeterState;
  detectedSeconds: number;
  capturedSeconds: number;
}): number => {
  const captured = Math.max(0, opts.capturedSeconds);
  if (!opts.needsMic) return captured;
  if (opts.meterState !== 'active') return 0;
  return Math.min(captured, Math.max(0, opts.detectedSeconds));
};

export const takeFileExtension = (mimeType: string): string => {
  const type = mimeType.toLowerCase();
  if (type.includes('mp4')) return 'mp4';
  if (type.includes('ogg')) return 'ogg';
  if (type.includes('wav')) return 'wav';
  return 'webm';
};

export const takeFileName = (
  levelNumber: number,
  mimeType: string,
  now: number = Date.now()
): string => `future-you-level-${levelNumber}-${now}.${takeFileExtension(mimeType)}`;

/** Release the previous blob URL before replacing it (no-op for null). */
export const revokePreviousObjectUrl = (
  previous: string | null,
  revoke: (url: string) => void = (url) => URL.revokeObjectURL(url)
): void => {
  if (previous) revoke(previous);
};
