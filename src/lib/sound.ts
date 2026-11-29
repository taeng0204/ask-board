import type { ThemeId } from './types';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/** Plays a soft, pleasant theme-matched arrival chime using Web Audio API. */
export function playArrivalChime(theme: ThemeId): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notesByTheme: Record<ThemeId, number[]> = {
      chalkboard: [523.25, 659.25], // C5 -> E5 warm classroom bell
      whiteboard: [587.33, 880], // D5 -> A5 crisp pop
      sky: [523.25, 659.25, 783.99], // C5 -> E5 -> G5 airy windchime
      starlight: [659.25, 783.99, 1046.5], // E5 -> G5 -> C6 celestial shimmer
      sakura: [587.33, 739.99, 880], // D5 -> F#5 -> A5 spring harp
      corkboard: [440, 554.37], // A4 -> C#5 cozy woodblock
      minimal: [523.25, 783.99], // C5 -> G5 clean studio chime
    };

    const notes = notesByTheme[theme] || [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = theme === 'starlight' || theme === 'sky' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.38);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.42);
    });
  } catch {
    // Browser autoplay policies may block sound before interaction; fail silently
  }
}
