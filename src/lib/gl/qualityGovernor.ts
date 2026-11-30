// A tab that was in the background comes back with a huge frame gap: it says nothing about the GPU
const MAX_FRAME_GAP_SEC = 0.25;
// Shader compile and canvas reallocation make the first frames slow on any device
const DEFAULT_WARMUP_FRAMES = 6;
const DEFAULT_SAMPLE_FRAMES = 24;
// One decision never cuts the resolution by more than 40% or less than 8%, so a single bad sample
// neither collapses the picture nor changes nothing
const MIN_STEP = 0.6;
const MAX_STEP = 0.92;
// A slow stretch is often not the GPU at all (a page transition, a busy main thread, a power-saving
// frame cap), so a lowered resolution is tried at full again after this many good samples in a row...
const RECOVER_AFTER_GOOD_SAMPLES = 8;
// ...but only this many times, so a GPU that really is at its limit cannot flip the picture back and
// forth forever
const MAX_RECOVERIES = 2;

export interface QualityGovernorOptions {
  /** Average frame time above which the render counts as too slow. */
  slowFrameMs: number;
  /** The resolution never drops below this share of full. */
  minRenderScale: number;
  sampleFrames?: number;
  warmupFrames?: number;
}

export interface QualitySettings {
  renderScale: number;
  /** Last resort: draw on every other frame once the resolution is already at its floor. */
  halveRate: boolean;
}

export interface QualityGovernor {
  /** Feeds in one frame's duration. Returns the new settings when they change, otherwise null. */
  record: (frameSec: number) => QualitySettings | null;
}

/**
 * Keeps a full-screen shader inside its frame budget without touching a device that keeps up: it
 * steps down only when the frames really are slow, jumping straight to the resolution the measured
 * cost calls for (cost grows with the square of the scale), and only then, as a last resort, halves
 * the frame rate. A step down is not final: after a long run of good frames the full resolution is
 * tried again (a couple of times at most), so a brief stall never leaves the picture blurry for good.
 */
export function createQualityGovernor({
  slowFrameMs,
  minRenderScale,
  sampleFrames = DEFAULT_SAMPLE_FRAMES,
  warmupFrames = DEFAULT_WARMUP_FRAMES,
}: QualityGovernorOptions): QualityGovernor {
  let renderScale = 1;
  let halveRate = false;
  let warmup = warmupFrames;
  let frames = 0;
  let totalSec = 0;
  let goodSamples = 0;
  let recoveries = 0;

  return {
    record(frameSec) {
      if (frameSec > MAX_FRAME_GAP_SEC) return null;
      if (warmup > 0) {
        warmup -= 1;
        return null;
      }

      totalSec += frameSec;
      frames += 1;
      if (frames < sampleFrames) return null;

      const averageMs = (totalSec / frames) * 1000;
      frames = 0;
      totalSec = 0;

      if (averageMs <= slowFrameMs) {
        const lowered = renderScale < 1 || halveRate;
        if (!lowered || recoveries >= MAX_RECOVERIES) {
          goodSamples = 0;
          return null;
        }
        goodSamples += 1;
        if (goodSamples < RECOVER_AFTER_GOOD_SAMPLES) return null;

        goodSamples = 0;
        recoveries += 1;
        renderScale = 1;
        halveRate = false;
        warmup = warmupFrames;
        return { renderScale, halveRate };
      }

      goodSamples = 0;
      if (halveRate) return null;

      if (renderScale > minRenderScale) {
        const step = Math.min(MAX_STEP, Math.max(MIN_STEP, Math.sqrt(slowFrameMs / averageMs)));
        renderScale = Math.max(minRenderScale, renderScale * step);
      } else {
        halveRate = true;
      }
      // Reallocating the canvas costs a few frames of its own, which must not count against the new size
      warmup = warmupFrames;
      return { renderScale, halveRate };
    },
  };
}
