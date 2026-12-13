import { describe, expect, it, vi } from 'vitest';
import {
  VOICE_RMS_THRESHOLD,
  computeRms,
  isVoiceActivity,
  resolveSpeakingSeconds,
  revokePreviousObjectUrl,
  takeFileExtension,
  takeFileName,
} from '@/lib/playScoring';

const bytes = (length: number, value: (index: number) => number): Uint8Array =>
  Uint8Array.from({ length }, (_, index) => value(index));

describe('Voice activity detection', () => {
  it('treats digital silence as no voice', () => {
    const rms = computeRms(bytes(256, () => 128));
    expect(rms).toBe(0);
    expect(isVoiceActivity(rms)).toBe(false);
  });

  it('ignores low-level background noise', () => {
    const rms = computeRms(bytes(256, (index) => (index % 2 === 0 ? 127 : 129)));
    expect(rms).toBeLessThan(VOICE_RMS_THRESHOLD);
    expect(isVoiceActivity(rms)).toBe(false);
  });

  it('detects a speech-like waveform', () => {
    const rms = computeRms(bytes(256, (index) => (index % 2 === 0 ? 168 : 88)));
    expect(rms).toBeGreaterThan(VOICE_RMS_THRESHOLD);
    expect(isVoiceActivity(rms)).toBe(true);
  });

  it('returns 0 for an empty buffer', () => {
    expect(computeRms(new Uint8Array(0))).toBe(0);
  });
});

describe('resolveSpeakingSeconds', () => {
  it('does not credit silent recordings', () => {
    expect(
      resolveSpeakingSeconds({
        needsMic: true,
        meterState: 'active',
        detectedSeconds: 0,
        capturedSeconds: 30,
      })
    ).toBe(0);
  });

  it('credits only detected time when the meter is active', () => {
    expect(
      resolveSpeakingSeconds({
        needsMic: true,
        meterState: 'active',
        detectedSeconds: 12.4,
        capturedSeconds: 30,
      })
    ).toBe(12.4);
  });

  it('never exceeds the captured duration', () => {
    expect(
      resolveSpeakingSeconds({
        needsMic: true,
        meterState: 'active',
        detectedSeconds: 45,
        capturedSeconds: 30,
      })
    ).toBe(30);
  });

  it('returns 0 when detection is unavailable instead of falling back to duration', () => {
    for (const meterState of ['idle', 'unavailable'] as const) {
      expect(
        resolveSpeakingSeconds({
          needsMic: true,
          meterState,
          detectedSeconds: 0,
          capturedSeconds: 30,
        })
      ).toBe(0);
    }
  });

  it('keeps duration for non-mic recordings', () => {
    expect(
      resolveSpeakingSeconds({
        needsMic: false,
        meterState: 'unavailable',
        detectedSeconds: 0,
        capturedSeconds: 32,
      })
    ).toBe(32);
  });

  it('clamps negative input', () => {
    expect(
      resolveSpeakingSeconds({
        needsMic: true,
        meterState: 'active',
        detectedSeconds: -5,
        capturedSeconds: -1,
      })
    ).toBe(0);
  });
});

describe('Recorded take retention', () => {
  it('picks a sensible file extension', () => {
    expect(takeFileExtension('video/webm;codecs=vp9,opus')).toBe('webm');
    expect(takeFileExtension('audio/webm;codecs=opus')).toBe('webm');
    expect(takeFileExtension('audio/mp4')).toBe('mp4');
    expect(takeFileExtension('audio/ogg;codecs=opus')).toBe('ogg');
    expect(takeFileExtension('audio/wav')).toBe('wav');
    expect(takeFileExtension('')).toBe('webm');
  });

  it('names downloads after the level and timestamp', () => {
    expect(takeFileName(6, 'video/webm', 123)).toBe('future-you-level-6-123.webm');
    expect(takeFileName(18, 'audio/mp4', 456)).toBe('future-you-level-18-456.mp4');
  });

  it('revokes the previous blob URL exactly once', () => {
    const revoke = vi.fn();
    revokePreviousObjectUrl(null, revoke);
    expect(revoke).not.toHaveBeenCalled();

    revokePreviousObjectUrl('blob:old-take', revoke);
    expect(revoke).toHaveBeenCalledTimes(1);
    expect(revoke).toHaveBeenCalledWith('blob:old-take');
  });
});
