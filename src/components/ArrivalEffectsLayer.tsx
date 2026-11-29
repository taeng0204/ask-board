import type { CSSProperties } from 'react';
import type { AnswerKind, ThemeId } from '../lib/types';
import { getThemeMeta } from '../themes';

export interface ArrivalBurst {
  id: number;
  author: string;
  kind: AnswerKind;
  preview: string;
}

interface ArrivalEffectsLayerProps {
  theme: ThemeId;
  burst: ArrivalBurst | null;
}

const CONFETTI_PARTICLES = [
  { left: '22%', dx: '-40px', dy: '210px', rot: '220deg', dur: '1.7s', color: '#FDE047' },
  { left: '31%', dx: '30px', dy: '250px', rot: '-180deg', dur: '1.9s', color: '#F472B6' },
  { left: '40%', dx: '-25px', dy: '230px', rot: '310deg', dur: '1.6s', color: '#34D399' },
  { left: '48%', dx: '45px', dy: '260px', rot: '-260deg', dur: '2.0s', color: '#60A5FA' },
  { left: '55%', dx: '-35px', dy: '240px', rot: '200deg', dur: '1.8s', color: '#FB923C' },
  { left: '64%', dx: '35px', dy: '215px', rot: '-290deg', dur: '1.7s', color: '#A78BFA' },
  { left: '74%', dx: '-20px', dy: '245px', rot: '250deg', dur: '1.9s', color: '#F9A8D4' },
  { left: '80%', dx: '28px', dy: '200px', rot: '-210deg', dur: '1.65s', color: '#FCD34D' },
];

const RISING_SPARKLES = [
  { left: '24%', dx: '-18px', dur: '1.6s', symbol: '✦' },
  { left: '36%', dx: '16px', dur: '1.8s', symbol: '★' },
  { left: '49%', dx: '-12px', dur: '1.5s', symbol: '✧' },
  { left: '62%', dx: '22px', dur: '1.9s', symbol: '✦' },
  { left: '75%', dx: '-14px', dur: '1.7s', symbol: '✿' },
];

export function ArrivalEffectsLayer({ theme, burst }: ArrivalEffectsLayerProps) {
  if (!burst) return null;

  const meta = getThemeMeta(theme);
  const who = burst.author || '익명';
  const kindLabel = burst.kind === 'question' ? '새 질문' : '새 답변';

  return (
    <div
      key={burst.id}
      className="pointer-events-none fixed inset-0 z-45 overflow-hidden"
      aria-hidden="true"
    >
      {/* Celebratory Arrival Banner */}
      <div
        className={`animate-banner-pop fixed top-16 sm:top-6 left-1/2 flex max-w-[90vw] items-center gap-2.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold shadow-xl backdrop-blur-xl ${
          meta.isDark
            ? 'border-amber-200/35 bg-slate-950/82 text-amber-100'
            : 'border-slate-900/10 bg-white/95 text-slate-800'
        }`}
      >
        <span className="text-base leading-none">{meta.arrivalEmoji}</span>
        <span className="truncate">
          <strong className="font-bold">{who}</strong>님의 {kindLabel} ·{' '}
          <span className="opacity-80">{meta.arrivalNoun}!</span>
        </span>
      </div>

      {/* Theme-specific micro particles */}
      {theme === 'starlight' && (
        <>
          {/* Shooting star streak across night sky */}
          <div className="animate-shooting-star absolute top-16 right-16 h-[2.5px] w-36 rounded-full bg-gradient-to-r from-amber-100 via-amber-200/80 to-transparent shadow-[0_0_16px_3px_rgba(254,243,199,0.8)]" />
          {RISING_SPARKLES.map((s, idx) => (
            <span
              key={idx}
              className="animate-sparkle-rise absolute bottom-28 text-amber-200 text-lg drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]"
              style={
                {
                  left: s.left,
                  '--dx': s.dx,
                  '--part-dur': s.dur,
                } as CSSProperties
              }
            >
              {s.symbol}
            </span>
          ))}
        </>
      )}

      {theme === 'chalkboard' &&
        RISING_SPARKLES.map((s, idx) => (
          <span
            key={idx}
            className="animate-sparkle-rise absolute top-44 font-hand text-2xl text-[#FFF3B0]/90 chalk-text-shadow"
            style={
              {
                left: s.left,
                '--dx': s.dx,
                '--part-dur': s.dur,
              } as CSSProperties
            }
          >
            {s.symbol}
          </span>
        ))}

      {theme === 'sky' &&
        RISING_SPARKLES.map((s, idx) => (
          <span
            key={idx}
            className="animate-sparkle-rise absolute bottom-28 text-xl opacity-90"
            style={
              {
                left: s.left,
                '--dx': s.dx,
                '--part-dur': s.dur,
              } as CSSProperties
            }
          >
            {idx % 2 === 0 ? '☁️' : '✨'}
          </span>
        ))}

      {theme === 'sakura' &&
        CONFETTI_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="animate-confetti-drop absolute top-8 rounded-tl-full rounded-br-full bg-gradient-to-br from-pink-200 to-rose-400 shadow-xs"
            style={
              {
                left: p.left,
                width: '13px',
                height: '9px',
                '--dx': p.dx,
                '--dy': p.dy,
                '--rot': p.rot,
                '--part-dur': p.dur,
              } as CSSProperties
            }
          />
        ))}

      {(theme === 'whiteboard' || theme === 'corkboard' || theme === 'minimal') &&
        CONFETTI_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="animate-confetti-drop absolute top-8 rounded-xs shadow-2xs"
            style={
              {
                left: p.left,
                width: idx % 2 === 0 ? '10px' : '7px',
                height: idx % 2 === 0 ? '10px' : '12px',
                backgroundColor: p.color,
                '--dx': p.dx,
                '--dy': p.dy,
                '--rot': p.rot,
                '--part-dur': p.dur,
              } as CSSProperties
            }
          />
        ))}
    </div>
  );
}
