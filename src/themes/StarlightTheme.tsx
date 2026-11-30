import { Pin } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { ThemeBoardProps } from '../lib/types';
import { getFloatTiming, resolveColorIndex } from '../lib/utils';
import { AnswerCardActions } from './AnswerCardActions';

const LANTERN_PALETTE = [
  {
    bg: 'linear-gradient(180deg, rgba(254, 243, 199, 0.16) 0%, rgba(245, 158, 11, 0.24) 100%)',
    border: 'rgba(253, 224, 71, 0.42)',
    glow: '0 0 34px -6px rgba(251, 191, 36, 0.38)',
    ember: '#FDE68A',
  },
  {
    bg: 'linear-gradient(180deg, rgba(255, 228, 230, 0.15) 0%, rgba(244, 114, 182, 0.22) 100%)',
    border: 'rgba(253, 164, 175, 0.40)',
    glow: '0 0 34px -6px rgba(244, 114, 182, 0.34)',
    ember: '#FDA4AF',
  },
  {
    bg: 'linear-gradient(180deg, rgba(237, 233, 254, 0.15) 0%, rgba(139, 92, 246, 0.24) 100%)',
    border: 'rgba(196, 181, 253, 0.40)',
    glow: '0 0 34px -6px rgba(167, 139, 250, 0.36)',
    ember: '#DDD6FE',
  },
  {
    bg: 'linear-gradient(180deg, rgba(209, 250, 229, 0.14) 0%, rgba(16, 185, 129, 0.22) 100%)',
    border: 'rgba(110, 231, 183, 0.38)',
    glow: '0 0 34px -6px rgba(52, 211, 153, 0.32)',
    ember: '#A7F3D0',
  },
  {
    bg: 'linear-gradient(180deg, rgba(219, 234, 254, 0.14) 0%, rgba(59, 130, 246, 0.24) 100%)',
    border: 'rgba(147, 197, 253, 0.40)',
    glow: '0 0 34px -6px rgba(96, 165, 250, 0.36)',
    ember: '#BFDBFE',
  },
  {
    bg: 'linear-gradient(180deg, rgba(255, 237, 213, 0.16) 0%, rgba(249, 115, 22, 0.24) 100%)',
    border: 'rgba(253, 186, 116, 0.42)',
    glow: '0 0 34px -6px rgba(251, 146, 60, 0.36)',
    ember: '#FED7AA',
  },
];

const STARS = [
  { x: '6%', y: '12%', s: 2, d: '2.8s', dl: '0s' },
  { x: '15%', y: '24%', s: 3, d: '3.9s', dl: '-1.2s' },
  { x: '24%', y: '9%', s: 2, d: '4.5s', dl: '-0.5s' },
  { x: '38%', y: '15%', s: 2.5, d: '3.2s', dl: '-2.1s' },
  { x: '52%', y: '7%', s: 2, d: '4.1s', dl: '-0.8s' },
  { x: '66%', y: '18%', s: 3, d: '3.6s', dl: '-1.8s' },
  { x: '78%', y: '11%', s: 2, d: '2.9s', dl: '-0.4s' },
  { x: '89%', y: '22%', s: 3, d: '4.4s', dl: '-2.6s' },
  { x: '93%', y: '44%', s: 2, d: '3.5s', dl: '-1.1s' },
  { x: '8%', y: '52%', s: 2.5, d: '4.0s', dl: '-1.7s' },
  { x: '18%', y: '76%', s: 2, d: '3.3s', dl: '-0.9s' },
  { x: '84%', y: '68%', s: 2.5, d: '3.8s', dl: '-2.2s' },
  { x: '44%', y: '86%', s: 2, d: '4.6s', dl: '-1.4s' },
  { x: '72%', y: '82%', s: 2, d: '3.1s', dl: '-0.3s' },
  { x: '31%', y: '48%', s: 1.5, d: '5.0s', dl: '-2.9s' },
  { x: '61%', y: '41%', s: 2, d: '3.7s', dl: '-1.5s' },
];

export function StarlightTheme({
  question,
  answers,
  settings,
  isAdmin,
  likedIds,
  freshIds,
  onOpenCloseUp,
  onToggleLike,
  onSpotlight,
  onTogglePin,
  onDeleteAnswer,
}: ThemeBoardProps) {
  const isLarge = settings.cardScale === 'large';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#060918] via-[#11193B] to-[#1D2551] text-[#FEF9EC] flex flex-col">
      {/* Aurora ribbons */}
      <div
        className="pointer-events-none fixed -top-24 left-1/4 h-96 w-[38rem] rounded-full bg-gradient-to-r from-indigo-500/22 via-teal-400/18 to-violet-500/22 blur-3xl animate-aurora"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed bottom-0 right-1/6 h-80 w-[30rem] rounded-full bg-amber-400/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Subtle constellation SVG */}
      <svg
        className="pointer-events-none fixed top-12 right-12 hidden lg:block w-48 h-36 text-amber-100/15"
        viewBox="0 0 200 140"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeDasharray="3 4"
        aria-hidden="true"
      >
        <path d="M22 36 L68 24 L112 52 L162 30 L178 88 L120 104 L68 24" />
        <circle cx="22" cy="36" r="2.2" fill="currentColor" />
        <circle cx="68" cy="24" r="2.8" fill="currentColor" />
        <circle cx="112" cy="52" r="2.2" fill="currentColor" />
        <circle cx="162" cy="30" r="2.5" fill="currentColor" />
        <circle cx="178" cy="88" r="2" fill="currentColor" />
        <circle cx="120" cy="104" r="2.2" fill="currentColor" />
      </svg>

      {/* Crescent Moon */}
      <div
        className="pointer-events-none fixed top-3 left-3 sm:top-12 sm:left-14 opacity-90"
        aria-hidden="true"
      >
        <svg className="h-10 w-10 sm:h-14 sm:w-14" viewBox="0 0 64 64" fill="none">
          <defs>
            <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="30" fill="url(#moonGlow)" />
          <path
            d="M36 14C26.06 14 18 22.06 18 32C18 41.94 26.06 50 36 50C40.25 50 44.16 48.52 47.24 46.05C45.32 46.67 43.27 47 41.14 47C30.86 47 22.52 38.66 22.52 28.38C22.52 22.38 25.37 17.04 29.8 13.64C31.78 13.87 33.86 14 36 14Z"
            fill="#FEF3C7"
          />
        </svg>
      </div>

      {/* Twinkling Starfield */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {STARS.map((star, idx) => (
          <span
            key={idx}
            className="animate-twinkle absolute rounded-full bg-amber-50 shadow-[0_0_8px_rgba(254,243,199,0.85)]"
            style={
              {
                left: star.x,
                top: star.y,
                width: `${star.s}px`,
                height: `${star.s}px`,
                '--twinkle-dur': star.d,
                '--twinkle-delay': star.dl,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <main
        className={`relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 sm:px-10 pt-20 sm:pt-16 ${
          settings.presentationMode ? 'pb-32 sm:pb-24' : 'pb-32 sm:pb-44'
        }`}
      >
        {/* Center Starlight Question Halo */}
        <section className="mx-auto w-full max-w-3xl text-center">
          <div className="relative rounded-3xl border border-amber-200/22 bg-white/[0.045] px-6 sm:px-12 py-8 backdrop-blur-md shadow-[0_0_64px_-15px_rgba(251,191,36,0.24)]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/25 bg-amber-200/10 px-3.5 py-1 text-xs font-medium tracking-wide text-amber-200">
              <span>✨</span>
              <span>밤하늘의 질문</span>
            </span>

            <h1
              className={`mt-4 font-soft font-bold leading-snug text-[#FFFBEB] drop-shadow-[0_0_18px_rgba(253,230,138,0.28)] break-keep ${
                isLarge ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl'
              }`}
            >
              {question?.title || '밤하늘에 질문을 띄워주세요'}
            </h1>

            {question?.subtitle && (
              <p className="mt-3 font-soft text-sm sm:text-base text-indigo-200/80">
                {question.subtitle}
              </p>
            )}
          </div>
        </section>

        {/* Floating Sky Lanterns */}
        <section className="mt-10 sm:mt-12 flex-1">
          {answers.length === 0 ? (
            <div className="mx-auto mt-6 max-w-md rounded-3xl border border-white/10 bg-white/[0.03] px-6 py-10 text-center backdrop-blur-sm">
              <p className="text-3xl mb-2">🏮</p>
              <p className="font-soft text-xl text-amber-100/90">
                밤하늘이 고요하게 반짝이고 있어요
              </p>
              <p className="mt-1.5 font-soft text-sm text-indigo-200/65">
                첫 번째 풍등에 마음을 담아 띄워보세요.
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-6 ${
                isLarge
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              }`}
            >
              {answers.map((answer, idx) => {
                const palette =
                  LANTERN_PALETTE[resolveColorIndex(answer, LANTERN_PALETTE.length)];
                const timing = getFloatTiming(answer.id);
                const isFresh = freshIds.has(answer.id);

                return (
                  <div
                    key={answer.id}
                    className="animate-cloud-in"
                    style={{ animationDelay: `${Math.min(idx * 45, 260)}ms` }}
                  >
                    <article
                      onClick={() => onOpenCloseUp(answer.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenCloseUp(answer.id);
                        }
                      }}
                      className={`group animate-lantern-float relative flex flex-col justify-between rounded-[26px] border px-5 pt-5 pb-4 backdrop-blur-md transition-all hover:brightness-110 hover:scale-[1.02] cursor-pointer ${
                        isFresh ? 'animate-fresh-halo' : ''
                      }`}
                      style={
                        {
                          '--float-dur': timing.duration,
                          '--float-delay': timing.delay,
                          background: palette.bg,
                          borderColor: answer.isPinned
                            ? 'rgba(253, 224, 71, 0.78)'
                            : palette.border,
                          boxShadow: palette.glow,
                        } as CSSProperties
                      }
                    >
                      {/* Warm lantern inner bottom ember */}
                      <div
                        className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 h-3.5 w-16 rounded-full blur-md opacity-75"
                        style={{ backgroundColor: palette.ember }}
                        aria-hidden="true"
                      />

                      <div>
                        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                          <span className="font-soft text-xs text-amber-100/75">
                            ✦ {answer.author || '익명 별빛'}
                          </span>
                          <div className="flex items-center gap-1">
                            {isFresh && (
                              <span className="rounded-full bg-amber-300/25 px-2 py-0.5 text-[10px] font-bold text-amber-100">
                                NEW
                              </span>
                            )}
                            {answer.kind === 'question' && (
                              <span className="rounded-full border border-sky-200/35 bg-sky-300/15 px-2 py-0.5 text-[10px] font-medium text-sky-100">
                                🙋 질문
                              </span>
                            )}
                            {answer.isPinned && (
                              <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-300/45 bg-amber-300/15 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                                <Pin className="h-2.5 w-2.5 fill-current" />
                                고정
                              </span>
                            )}
                          </div>
                        </div>

                        <p
                          className={`font-soft whitespace-pre-wrap break-words leading-relaxed text-[#FFFDF5] ${
                            isLarge ? 'text-xl sm:text-[22px]' : 'text-base sm:text-[17px]'
                          }`}
                        >
                          {answer.content}
                        </p>
                      </div>

                      <AnswerCardActions
                        answer={answer}
                        isLiked={likedIds.has(answer.id)}
                        isAdmin={isAdmin}
                        variant="lantern"
                        onToggleLike={onToggleLike}
                        onSpotlight={onSpotlight}
                        onTogglePin={onTogglePin}
                        onDelete={onDeleteAnswer}
                      />
                    </article>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
