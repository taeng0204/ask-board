import { Pin } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { ThemeBoardProps } from '../lib/types';
import { getDeterministicTilt, resolveColorIndex } from '../lib/utils';
import { AnswerCardActions } from './AnswerCardActions';

const MEMO_PALETTE = [
  { bg: '#FFFDF6', pin: '#E11D48', tape: 'rgba(251, 191, 36, 0.45)', pattern: 'lined' },
  { bg: '#F6E7CE', pin: '#2563EB', tape: 'rgba(52, 211, 153, 0.42)', pattern: 'kraft' },
  { bg: '#EFF6FF', pin: '#F59E0B', tape: 'rgba(244, 114, 182, 0.4)', pattern: 'grid' },
  { bg: '#FFF1F3', pin: '#10B981', tape: 'rgba(96, 165, 250, 0.42)', pattern: 'lined' },
  { bg: '#EFFAF3', pin: '#8B5CF6', tape: 'rgba(251, 146, 60, 0.42)', pattern: 'grid' },
  { bg: '#FFFBE2', pin: '#EC4899', tape: 'rgba(167, 139, 250, 0.42)', pattern: 'kraft' },
];

function getPaperStyle(bg: string, pattern: string): CSSProperties {
  if (pattern === 'grid') {
    return {
      backgroundColor: bg,
      backgroundImage:
        'linear-gradient(to right, rgba(148,163,184,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.14) 1px, transparent 1px)',
      backgroundSize: '18px 18px',
    };
  }
  if (pattern === 'lined') {
    return {
      backgroundColor: bg,
      backgroundImage:
        'repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(148,163,184,0.18) 28px)',
    };
  }
  return { backgroundColor: bg };
}

export function CorkboardTheme({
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
    <div className="relative min-h-screen w-full overflow-x-hidden corkboard-surface text-stone-800 flex flex-col">
      {/* Walnut wood frame */}
      <div
        className="pointer-events-none fixed inset-0 z-10 border-[10px] sm:border-[14px] border-[#5C3A21] shadow-[inset_0_0_24px_rgba(48,24,8,0.55)]"
        aria-hidden="true"
      />

      {/* Cozy warm string fairy lights draped across top left */}
      <svg
        className="pointer-events-none fixed top-2 left-3 hidden sm:block w-80 h-16 z-20 opacity-90"
        viewBox="0 0 320 64"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 8 Q85 48 165 24 T320 12"
          stroke="#4A2C16"
          strokeWidth="1.6"
        />
        {[
          { x: 42, y: 26 },
          { x: 96, y: 34 },
          { x: 156, y: 26 },
          { x: 222, y: 28 },
          { x: 280, y: 20 },
        ].map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y + 4} r="9" fill="#FDE68A" opacity="0.28" />
            <circle cx={b.x} cy={b.y + 4} r="3.6" fill="#FEF3C7" />
          </g>
        ))}
      </svg>

      <main
        className={`relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 sm:px-10 pt-20 sm:pt-16 ${
          settings.presentationMode ? 'pb-32 sm:pb-24' : 'pb-32 sm:pb-44'
        }`}
      >
        {/* Pinned Index Card Question Hero */}
        <section className="mx-auto w-full max-w-3xl text-center">
          <div
            className="relative mx-auto rounded-md bg-[#FFFDF8] px-7 sm:px-12 py-7 sm:py-8 shadow-[0_12px_28px_-8px_rgba(56,28,8,0.45)] border border-stone-200/80"
            style={{
              backgroundImage:
                'linear-gradient(to bottom, transparent 40px, rgba(244, 63, 94, 0.25) 41px, transparent 42px), repeating-linear-gradient(to bottom, transparent, transparent 31px, rgba(148, 163, 184, 0.16) 32px)',
            }}
          >
            <span
              className="pointer-events-none absolute top-3.5 left-5 h-5 w-5 rounded-full shadow-[0_3px_5px_rgba(0,0,0,0.4)]"
              style={{
                background: 'radial-gradient(circle at 32% 30%, #fda4af, #dc2626 60%, #7f1d1d 100%)',
              }}
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute top-3.5 right-5 h-5 w-5 rounded-full shadow-[0_3px_5px_rgba(0,0,0,0.4)]"
              style={{
                background: 'radial-gradient(circle at 32% 30%, #fde68a, #d97706 60%, #78350f 100%)',
              }}
              aria-hidden="true"
            />

            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-amber-800/75">
              PINNED QUESTION
            </span>

            <h1
              className={`mt-2.5 font-soft font-bold leading-snug text-stone-800 break-keep ${
                isLarge ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl'
              }`}
            >
              {question?.title || '질문을 준비 중이에요'}
            </h1>

            {question?.subtitle && (
              <p className="mt-2.5 font-soft text-sm sm:text-base text-stone-500">
                {question.subtitle}
              </p>
            )}
          </div>
        </section>

        {/* Pinned Paper Memo Cards */}
        <section className="mt-9 sm:mt-11 flex-1">
          {answers.length === 0 ? (
            <div className="mx-auto mt-8 max-w-md rounded-lg bg-[#FFFDF7]/92 px-6 py-9 text-center shadow-lg -rotate-1">
              <p className="text-2xl mb-2">📌</p>
              <p className="font-soft text-xl font-bold text-stone-700">
                코르크 보드가 아직 비어있어요
              </p>
              <p className="mt-1.5 text-sm text-stone-500">
                첫 번째 메모지를 압정으로 꽂아보세요!
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-6 sm:gap-7 ${
                isLarge
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
              }`}
            >
              {answers.map((answer, idx) => {
                const palette =
                  MEMO_PALETTE[resolveColorIndex(answer, MEMO_PALETTE.length)];
                const rot = getDeterministicTilt(answer.id, 3.0);
                const usePin = idx % 2 === 0;
                const isFresh = freshIds.has(answer.id);

                return (
                  <article
                    key={answer.id}
                    onClick={() => onOpenCloseUp(answer.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenCloseUp(answer.id);
                      }
                    }}
                    className={`group cork-note animate-postit-in relative flex min-h-[172px] flex-col justify-between rounded-[4px] border border-stone-300/60 px-5 pt-7 pb-4 text-stone-800 cursor-pointer ${
                      isFresh ? 'animate-fresh-halo' : ''
                    }`}
                    style={
                      {
                        '--note-rot': `${rot}deg`,
                        ...getPaperStyle(palette.bg, palette.pattern),
                        animationDelay: `${Math.min(idx * 35, 220)}ms`,
                      } as CSSProperties
                    }
                  >
                    {usePin ? (
                      <div
                        className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 h-4.5 w-4.5 rounded-full shadow-[0_3px_5px_rgba(0,0,0,0.38)]"
                        style={{
                          background: `radial-gradient(circle at 30% 28%, #ffffffaa, ${palette.pin} 58%, rgba(0,0,0,0.45) 100%)`,
                        }}
                        aria-hidden="true"
                      />
                    ) : (
                      <div
                        className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 h-5 w-16 rotate-1 rounded-[1px] shadow-xs"
                        style={{ backgroundColor: palette.tape }}
                        aria-hidden="true"
                      />
                    )}

                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                        <span className="font-soft text-xs font-semibold text-stone-500">
                          {answer.author || '익명'}
                        </span>
                        <div className="flex items-center gap-1">
                          {isFresh && (
                            <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              NEW
                            </span>
                          )}
                          {answer.kind === 'question' && (
                            <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                              🙋 질문
                            </span>
                          )}
                          {answer.isPinned && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              <Pin className="h-2.5 w-2.5 fill-current" />
                              고정
                            </span>
                          )}
                        </div>
                      </div>

                      <p
                        className={`font-soft whitespace-pre-wrap break-words leading-relaxed text-stone-800 ${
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
                      variant="light"
                      onToggleLike={onToggleLike}
                      onSpotlight={onSpotlight}
                      onTogglePin={onTogglePin}
                      onDelete={onDeleteAnswer}
                    />
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
