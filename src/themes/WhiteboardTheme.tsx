import { Pin } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { ThemeBoardProps } from '../lib/types';
import { getDeterministicTilt, resolveColorIndex } from '../lib/utils';
import { AnswerCardActions } from './AnswerCardActions';

const POSTIT_PALETTE = [
  { bg: '#FFF49C', topBand: '#F5E470', fold: '#EBD555', magnet: '#EF4444', ink: '#2D2912' },
  { bg: '#FFD6E0', topBand: '#F6B8C8', fold: '#EC9EB4', magnet: '#3B82F6', ink: '#3A1A25' },
  { bg: '#C9F7E4', topBand: '#A5EAD0', fold: '#88DEC0', magnet: '#F59E0B', ink: '#133329' },
  { bg: '#D3EAFF', topBand: '#B2D8FA', fold: '#92C7F7', magnet: '#EC4899', ink: '#142B44' },
  { bg: '#FFE3BC', topBand: '#F7CE96', fold: '#F0BC76', magnet: '#10B981', ink: '#3C250E' },
  { bg: '#EAE0FF', topBand: '#D4C3FA', fold: '#BFA7F5', magnet: '#F97316', ink: '#291D42' },
];

export function WhiteboardTheme({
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
    <div className="relative min-h-screen w-full overflow-x-hidden whiteboard-surface text-slate-800 flex flex-col">
      {/* Brushed metallic aluminum frame */}
      <div
        className="pointer-events-none fixed inset-0 z-10 border-[8px] sm:border-[12px] border-slate-300/90 shadow-[inset_0_2px_14px_rgba(15,23,42,0.12)]"
        aria-hidden="true"
      />

      {/* Subtle hand-drawn whiteboard corner doodles */}
      <svg
        className="pointer-events-none fixed top-12 left-8 hidden lg:block w-24 h-24 text-sky-400/25"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M18 32 Q38 14 56 32 T86 28" />
        <path d="M24 58 L30 46 L36 58 L48 61 L38 68 L41 80 L30 73 L19 80 L22 68 L12 61 Z" />
      </svg>

      <main
        className={`relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 sm:px-10 pt-20 sm:pt-16 ${
          settings.presentationMode ? 'pb-32 sm:pb-24' : 'pb-32 sm:pb-44'
        }`}
      >
        {/* Center Question written on Whiteboard */}
        <section className="mx-auto w-full max-w-3xl text-center">
          <div className="relative inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold tracking-wide text-slate-600 shadow-sm ring-1 ring-slate-200/90">
            <span className="h-3 w-3 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-sm" />
            <span>화이트보드 질문</span>
            <span className="h-3 w-3 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 shadow-sm" />
          </div>

          <div className="relative mt-5 px-2">
            <h1
              className={`relative inline-block font-hand font-bold leading-snug text-slate-900 break-keep ${
                isLarge ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-5xl'
              }`}
            >
              <span className="relative z-10">
                {question?.title || '질문을 준비 중이에요'}
              </span>
              <span
                className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-1 -z-0 h-3.5 sm:h-4 w-[76%] rounded-full bg-amber-300/55 -rotate-[0.4deg]"
                aria-hidden="true"
              />
            </h1>

            {question?.subtitle && (
              <p className="mt-3 font-soft text-base sm:text-lg text-slate-500">
                {question.subtitle}
              </p>
            )}

            <svg
              className="mx-auto mt-5 h-3 w-52 sm:w-72 text-sky-400/65"
              viewBox="0 0 280 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 7 Q140 2 274 7" />
            </svg>
          </div>
        </section>

        {/* Post-it Sticky Notes Grid */}
        <section className="mt-8 sm:mt-10 flex-1">
          {answers.length === 0 ? (
            <div className="mx-auto mt-8 max-w-md rounded-2xl border-2 border-dashed border-slate-300/80 bg-white/70 px-6 py-10 text-center">
              <div className="mx-auto mb-3 h-12 w-12 -rotate-4 rounded-sm bg-[#FFF49C] shadow-md flex items-center justify-center text-xl">
                📝
              </div>
              <p className="font-hand text-2xl sm:text-3xl text-slate-700">
                화이트보드가 아직 비어있어요!
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                아래에서 첫 번째 포스트잇 쪽지를 붙여보세요.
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
                  POSTIT_PALETTE[resolveColorIndex(answer, POSTIT_PALETTE.length)];
                const rot = getDeterministicTilt(answer.id, 3.1);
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
                    className={`group postit-card animate-postit-in flex min-h-[178px] flex-col justify-between rounded-[3px] px-5 pt-6 pb-4 cursor-pointer ${
                      isFresh ? 'animate-fresh-halo' : ''
                    }`}
                    style={
                      {
                        '--note-rot': `${rot}deg`,
                        backgroundColor: palette.bg,
                        color: palette.ink,
                        animationDelay: `${Math.min(idx * 35, 220)}ms`,
                      } as CSSProperties
                    }
                  >
                    {/* Top sticky adhesive tint strip */}
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 h-5 rounded-t-[3px] opacity-75"
                      style={{ backgroundColor: palette.topBand }}
                      aria-hidden="true"
                    />

                    {/* Subtle folded paper bottom-right corner */}
                    <div
                      className="pointer-events-none absolute right-0 bottom-0 h-4 w-4"
                      style={{
                        background: `linear-gradient(135deg, ${palette.fold} 48%, rgba(248,250,252,0.7) 52%)`,
                      }}
                      aria-hidden="true"
                    />

                    {/* Cute round magnet or translucent tape */}
                    {idx % 2 === 0 ? (
                      <div
                        className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 h-4 w-4 rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.28)] ring-2 ring-white/50"
                        style={{
                          background: `radial-gradient(circle at 32% 30%, #ffffff99, ${palette.magnet} 55%)`,
                        }}
                        aria-hidden="true"
                      />
                    ) : (
                      <div
                        className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 h-5 w-14 -rotate-1 rounded-[2px] bg-white/60 backdrop-blur-[1px] shadow-xs border border-black/5"
                        aria-hidden="true"
                      />
                    )}

                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                        <span className="font-hand text-sm font-bold opacity-60">
                          from. {answer.author || '익명'}
                        </span>
                        <div className="flex items-center gap-1">
                          {isFresh && (
                            <span className="rounded-full bg-amber-600/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                              NEW
                            </span>
                          )}
                          {answer.kind === 'question' && (
                            <span className="rounded-full bg-sky-600/15 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                              🙋 질문
                            </span>
                          )}
                          {answer.isPinned && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] font-semibold">
                              <Pin className="h-2.5 w-2.5 fill-current" />
                              고정
                            </span>
                          )}
                        </div>
                      </div>

                      <p
                        className={`font-hand whitespace-pre-wrap break-words leading-snug ${
                          isLarge ? 'text-2xl sm:text-[26px]' : 'text-xl sm:text-[22px]'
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

      {/* Bottom Aluminum Marker Tray (decorations shown cleanly on desktop/tablet) */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-2.5 sm:h-5 bg-gradient-to-b from-slate-200 via-slate-300 to-slate-400 shadow-[0_-3px_10px_rgba(15,23,42,0.12)]"
        aria-hidden="true"
      >
        <div className="hidden sm:flex absolute -top-2 left-16 items-center gap-3">
          <div className="flex items-center">
            <div className="h-2.5 w-11 rounded-l-full bg-white border border-slate-300 shadow-xs" />
            <div className="h-2.5 w-4 rounded-r-sm bg-blue-600 shadow-xs" />
          </div>
          <div className="flex items-center">
            <div className="h-2.5 w-11 rounded-l-full bg-white border border-slate-300 shadow-xs" />
            <div className="h-2.5 w-4 rounded-r-sm bg-rose-500 shadow-xs" />
          </div>
          <div className="flex items-center">
            <div className="h-2.5 w-11 rounded-l-full bg-white border border-slate-300 shadow-xs" />
            <div className="h-2.5 w-4 rounded-r-sm bg-slate-800 shadow-xs" />
          </div>
        </div>

        <div className="hidden sm:flex absolute -top-3.5 right-16 flex-col">
          <div className="h-2.5 w-14 rounded-t-md bg-sky-500 shadow-xs" />
          <div className="h-1.5 w-14 bg-slate-700" />
        </div>
      </div>
    </div>
  );
}
