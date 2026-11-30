import { Pin } from 'lucide-react';
import type { ThemeBoardProps } from '../lib/types';
import { hashString, resolveColorIndex } from '../lib/utils';
import { AnswerCardActions } from './AnswerCardActions';

const CHALK_PALETTE = [
  { text: '#F7FBF4', accent: 'rgba(247, 251, 244, 0.25)', bullet: '✦' },
  { text: '#FFF3B0', accent: 'rgba(255, 243, 176, 0.30)', bullet: '★' },
  { text: '#FFD6E0', accent: 'rgba(255, 214, 224, 0.28)', bullet: '✿' },
  { text: '#C8F7DC', accent: 'rgba(200, 247, 220, 0.28)', bullet: '❋' },
  { text: '#C2E7FF', accent: 'rgba(194, 231, 255, 0.28)', bullet: '✧' },
  { text: '#FFE1C6', accent: 'rgba(255, 225, 198, 0.28)', bullet: '♡' },
];

export function ChalkboardTheme({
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
    <div className="relative min-h-screen w-full overflow-x-hidden chalkboard-surface text-[#F7FBF4] flex flex-col">
      {/* Chalk dust slate noise overlay */}
      <svg
        className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.075] mix-blend-screen"
        aria-hidden="true"
      >
        <filter id="chalkNoise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#chalkNoise)" />
      </svg>

      {/* Wooden chalkboard outer frame */}
      <div
        className="pointer-events-none fixed inset-0 z-10 border-[10px] sm:border-[14px] border-[#6b4423] shadow-[inset_0_0_28px_rgba(0,0,0,0.65)]"
        style={{
          borderImage:
            'linear-gradient(135deg, #8b5a2b 0%, #5c3a1d 45%, #7c4f28 75%, #4e3017 100%) 1',
        }}
        aria-hidden="true"
      />

      {/* Hand-drawn classroom chalk doodles */}
      <svg
        className="pointer-events-none fixed top-10 left-8 hidden md:block w-28 h-28 text-white/18"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {/* Little chalk star & paper plane */}
        <path d="M22 30 L25 18 L28 30 L40 33 L28 36 L25 48 L22 36 L10 33 Z" />
        <path d="M58 28 L92 18 L76 46 L70 34 Z" />
        <path d="M20 74 Q42 62 56 76 T94 72" strokeDasharray="3 5" />
      </svg>

      <svg
        className="pointer-events-none fixed top-14 right-10 hidden md:block w-28 h-28 text-[#FFF3B0]/18"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {/* Cute chalk cloud & sparkles */}
        <path d="M40 46 C32 46 28 38 35 33 C37 24 50 22 57 29 C65 26 74 33 72 41 C78 44 74 52 66 52 H42 C37 52 35 48 40 46 Z" />
        <path d="M84 74 L86 65 L88 74 L97 76 L88 78 L86 87 L84 78 L75 76 Z" />
        <circle cx="58" cy="76" r="2.5" />
      </svg>

      <main
        className={`relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 sm:px-10 pt-20 sm:pt-16 ${
          settings.presentationMode ? 'pb-32 sm:pb-24' : 'pb-32 sm:pb-44'
        }`}
      >
        {/* Center Hero Question on Chalkboard */}
        <section className="mx-auto w-full max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/30 bg-white/[0.04] px-4 py-1 text-sm font-hand tracking-wide text-[#FFF3B0]">
            <span>✦</span>
            <span>오늘의 칠판 질문</span>
            <span>✦</span>
          </div>

          <div className="relative mt-4 px-3 sm:px-8 py-4">
            <svg
              className="pointer-events-none absolute -top-1 left-0 h-8 w-8 text-white/35"
              viewBox="0 0 36 36"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M6 26 C5 14 7 8 18 6 L30 5" />
            </svg>
            <svg
              className="pointer-events-none absolute -bottom-1 right-0 h-8 w-8 text-white/35"
              viewBox="0 0 36 36"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M30 10 C31 22 29 28 18 30 L6 31" />
            </svg>

            <h1
              className={`font-hand font-bold leading-snug tracking-wide text-[#F9FCF7] chalk-text-shadow break-keep ${
                isLarge ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-5xl'
              }`}
            >
              {question?.title || '질문을 준비 중이에요'}
            </h1>

            {question?.subtitle && (
              <p className="mt-3 font-hand text-xl sm:text-2xl text-[#D8F3DC]/85 chalk-text-shadow">
                {question.subtitle}
              </p>
            )}

            {/* Hand-drawn chalk underline */}
            <svg
              className="mx-auto mt-5 h-4 w-64 sm:w-80 text-[#FFF3B0]/65"
              viewBox="0 0 320 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M8 10 Q85 3 160 11 T312 8" />
              <path d="M65 15 Q165 11 260 15" strokeWidth="1.4" opacity="0.6" />
            </svg>
          </div>
        </section>

        {/* Anonymous & Nickname Chalk Notes Below */}
        <section className="mt-8 sm:mt-10 flex-1">
          {answers.length === 0 ? (
            <div className="mx-auto mt-8 max-w-md rounded-2xl border border-dashed border-white/25 bg-white/[0.025] px-6 py-10 text-center">
              <p className="font-hand text-2xl sm:text-3xl text-white/80 chalk-text-shadow">
                아직 칠판이 깨끗해요 ✨
              </p>
              <p className="mt-2 font-hand text-lg text-white/55">
                아래에서 첫 번째 분필 글씨를 남겨보세요!
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-x-6 gap-y-5 ${
                isLarge
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              }`}
            >
              {answers.map((answer, idx) => {
                const palette =
                  CHALK_PALETTE[resolveColorIndex(answer, CHALK_PALETTE.length)];
                const tilt = ((hashString(answer.id) % 5) - 2) * 0.45;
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
                    className={`group animate-chalk-in relative flex flex-col justify-between rounded-xl border border-dashed px-5 py-4 transition-all duration-200 hover:-translate-y-1 hover:bg-white/[0.06] cursor-pointer ${
                      isFresh ? 'animate-fresh-halo ring-1 ring-amber-200/60' : ''
                    }`}
                    style={{
                      borderColor: answer.isPinned
                        ? 'rgba(255, 243, 176, 0.72)'
                        : answer.kind === 'question'
                          ? 'rgba(194, 231, 255, 0.55)'
                          : palette.accent,
                      backgroundColor: answer.isPinned
                        ? 'rgba(255, 243, 176, 0.08)'
                        : 'rgba(255, 255, 255, 0.02)',
                      transform: `rotate(${tilt}deg)`,
                      animationDelay: `${Math.min(idx * 35, 220)}ms`,
                    }}
                  >
                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                        <span
                          className="font-hand text-base opacity-85 select-none"
                          style={{ color: palette.text }}
                        >
                          {palette.bullet} {answer.author || '익명'}
                        </span>

                        <div className="flex items-center gap-1">
                          {isFresh && (
                            <span className="rounded-full bg-amber-300/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                              NEW
                            </span>
                          )}
                          {answer.kind === 'question' && (
                            <span className="rounded-full border border-sky-200/40 bg-sky-300/15 px-2 py-0.5 text-[10px] font-semibold text-sky-100">
                              🙋 질문
                            </span>
                          )}
                          {answer.isPinned && (
                            <span className="inline-flex items-center gap-0.5 rounded-full border border-[#FFF3B0]/50 bg-[#FFF3B0]/15 px-2 py-0.5 text-[10px] font-medium text-[#FFF3B0]">
                              <Pin className="h-2.5 w-2.5 fill-current" />
                              고정
                            </span>
                          )}
                        </div>
                      </div>

                      <p
                        className={`font-hand whitespace-pre-wrap break-words leading-relaxed chalk-text-shadow ${
                          isLarge ? 'text-2xl sm:text-[26px]' : 'text-xl sm:text-[22px]'
                        }`}
                        style={{ color: palette.text }}
                      >
                        {answer.content}
                      </p>
                    </div>

                    <AnswerCardActions
                      answer={answer}
                      isLiked={likedIds.has(answer.id)}
                      isAdmin={isAdmin}
                      variant="chalk"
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

      {/* Wooden Chalk Ledge with Chalk Sticks & Eraser (clean slim ledge on mobile) */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-3 sm:h-6 bg-gradient-to-b from-[#8d5c32] via-[#6b4221] to-[#4b2d15] shadow-[0_-4px_14px_rgba(0,0,0,0.45)]"
        aria-hidden="true"
      >
        <div className="hidden sm:flex absolute -top-2 left-16 items-end gap-2">
          <div className="h-2 w-10 rounded-sm bg-[#F8FAF5] shadow-sm -rotate-1" />
          <div className="h-2 w-8 rounded-sm bg-[#FFF3B0] shadow-sm rotate-1" />
          <div className="h-2 w-7 rounded-sm bg-[#FFD6E0] shadow-sm" />
          <div className="h-2 w-9 rounded-sm bg-[#BDE0FE] shadow-sm -rotate-1" />
        </div>

        <div className="hidden sm:flex absolute -top-4 right-16 flex-col items-center">
          <div className="h-2.5 w-16 rounded-t-md bg-gradient-to-b from-[#d4a373] to-[#b07d4f] shadow" />
          <div className="h-2 w-16 rounded-b-xs bg-[#2b2d42]" />
        </div>
      </div>
    </div>
  );
}
