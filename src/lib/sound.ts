/**
 * Lightweight Web Audio synthesizer for Grade 4 cheerful sound feedback
 * (works offline with zero external audio assets).
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType,
  peakGain: number
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Bright joyful ascending chime when the student answers correctly */
export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.16, 'triangle', 0.22); // C5
  playTone(ctx, 659.25, 0.1, 0.18, 'triangle', 0.22); // E5
  playTone(ctx, 783.99, 0.2, 0.22, 'triangle', 0.24); // G5
  playTone(ctx, 1046.5, 0.3, 0.36, 'sine', 0.25); // C6
}

/** Gentle encouraging "oops, try again!" double marimba tone for Attempt 1 wrong */
export function playRetrySound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 392.0, 0, 0.18, 'sine', 0.2); // G4
  playTone(ctx, 311.13, 0.16, 0.28, 'sine', 0.18); // Eb4
}

/** Soft sympathetic cue when Attempt 2 is still incorrect */
export function playWrongFinalSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 329.63, 0, 0.18, 'triangle', 0.18); // E4
  playTone(ctx, 277.18, 0.16, 0.2, 'triangle', 0.16); // C#4
  playTone(ctx, 220.0, 0.32, 0.34, 'sine', 0.16); // A3
}

/** Celebratory short fanfare upon completing a quiz level */
export function playVictorySound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.22);
  playTone(ctx, 659.25, 0.11, 0.14, 'triangle', 0.22);
  playTone(ctx, 783.99, 0.22, 0.16, 'triangle', 0.24);
  playTone(ctx, 1046.5, 0.34, 0.22, 'triangle', 0.25);
  playTone(ctx, 783.99, 0.52, 0.14, 'triangle', 0.2);
  playTone(ctx, 1046.5, 0.64, 0.45, 'sine', 0.26);
}
