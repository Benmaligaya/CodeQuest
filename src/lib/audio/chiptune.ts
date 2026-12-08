'use client';

let audioCtx: AudioContext | null = null;

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

function withRunningContext(fn: (ctx: AudioContext) => void): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running') {
          fn(ctx);
        }
      })
      .catch(() => {
        // Ignore autoplay restrictions before user gesture
      });
    return;
  }

  fn(ctx);
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'square',
  gainValue = 0.2
) {
  const now = ctx.currentTime + startOffset;
  const sustainUntil = now + Math.min(0.03, duration * 0.35);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.setValueAtTime(gainValue, sustainUntil);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration);
}

export function playRunClick(enabled: boolean) {
  if (!enabled) return;
  withRunningContext((ctx) => {
    playTone(ctx, 520, 0, 0.08, 'square', 0.18);
  });
}

export function playSuccessChime(enabled: boolean) {
  if (!enabled) return;
  withRunningContext((ctx) => {
    playTone(ctx, 523.25, 0, 0.1, 'square', 0.2); // C5
    playTone(ctx, 659.25, 0.08, 0.1, 'square', 0.2); // E5
    playTone(ctx, 783.99, 0.16, 0.16, 'square', 0.22); // G5
  });
}

export function playLevelUpFanfare(enabled: boolean) {
  if (!enabled) return;
  withRunningContext((ctx) => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      playTone(ctx, freq, i * 0.09, i === notes.length - 1 ? 0.3 : 0.1, 'square', 0.22);
    });
  });
}

export function playErrorBuzz(enabled: boolean) {
  if (!enabled) return;
  withRunningContext((ctx) => {
    playTone(ctx, 220, 0, 0.11, 'sawtooth', 0.18);
    playTone(ctx, 165, 0.09, 0.16, 'sawtooth', 0.18);
  });
}
