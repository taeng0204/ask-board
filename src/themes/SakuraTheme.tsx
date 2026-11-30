import { Pin } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { ThemeBoardProps } from '../lib/types';
import { getDeterministicTilt, resolveColorIndex } from '../lib/utils';
import { AnswerCardActions } from './AnswerCardActions';

const SAKURA_PALETTE = [
  { bg: '#FFF7FA', border: '#FBCFE8', accent: '#EC4899' },
  { bg: '#FFFDF8', border: '#FDE68A', accent: '#F59E0B' },
  { bg: '#FFF3EC', border: '#FED7AA', accent: '#F97316' },
  { bg: '#F7F2FF', border: '#DDD6FE', accent: '#8B5CF6' },
  { bg: '#F1FBF5', border: '#BBF7D0', accent: '#10B981' },
  { bg: '#FFFBEB', border: '#FDE68A', accent: '#EAB308' },
];

const FALLING_PETALS = [
  { left: '8%', dur: '11s', delay: '-2s', size: 13 },
  { left: '22%', dur: '14s', delay: '-6s', size: 11 },
  { left: '37%', dur: '12.5s', delay: '-1s', size: 14 },
  { left: '54%', dur: '15s', delay: '-8s', size: 12 },
  { left: '68%', dur: '11.8s', delay: '-4s', size: 13 },
  { left: '82%', dur: '13.4s', delay: '-9s', size: 11 },
  { left: '92%', dur: '12.2s', delay: '-3s', size: 12 },
];

export function SakuraTheme({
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
    <div className="relative min-h-screen w-full overflow-x-hidden sakura-surface text-[#4A2535] flex flex-col">
      {/* Delicate Cherry Blossom Branch Silhouettes in Top Corners */}
      <svg
        className="pointer-events-none fixed top-0 left-0 w-52 sm:w-72 h-44 opacity-80"
        viewBox="0 0 280 180"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M-10 18 C45 32 95 55 155 44 C195 36 225 48 255 64"
          stroke="#9D6B75"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M78 44 C95 72 118 92 148 102"
          stroke="#9D6B75"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {[
          { cx: 52, cy: 36, r: 12 },
          { cx: 110, cy: 48, r: 15 },
          { cx: 155, cy: 42, r: 13 },
          { cx: 202, cy: 46, r: 11 },
          { cx: 136, cy: 96, r: 12 },
          { cx: 88, cy: 76, r: 10 },
        ].map((b, i) => (
          <g key={i}>
            <circle cx={b.cx} cy={b.cy} r={b.r} fill="#FBCFE8" opacity="0.9" />
            <circle cx={b.cx - 4} cy={b.cy - 3} r={b.r * 0.55} fill="#FCE7F3" />
            <circle cx={b.cx} cy={b.cy} r={2.2} fill="#F472B6" />
          </g>
        ))}
      </svg>

      {/* Bottom-right complementary cherry blossom branch */}
      <svg
        className="pointer-events-none fixed bottom-0 right-0 hidden sm:block w-60 h-40 opacity-75 scale-x-[-1] scale-y-[-1]"
        viewBox="0 0 280 180"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M-10 20 C52 36 104 54 162 42 C196 35 224 46 250 60"
          stroke="#9D6B75"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {[
          { cx: 56, cy: 36, r: 12 },
          { cx: 118, cy: 46, r: 14 },
          { cx: 168, cy: 42, r: 12 },
          { cx: 212, cy: 48, r: 10 },
        ].map((b, i) => (
          <g key={i}>
            <circle cx={b.cx} cy={b.cy} r={b.r} fill="#FBCFE8" opacity="0.9" />
            <circle cx={b.cx - 4} cy={b.cy - 3} r={b.r * 0.55} fill="#FCE7F3" />
            <circle cx={b.cx} cy={b.cy} r={2} fill="#F472B6" />
          </g>
        ))}
      </svg>

      {/* Gently Drifting Cherry Blossom Petals */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {FALLING_PETALS.map((p, idx) => (
          <span
            key={idx}
            className="animate-petal-fall absolute -top-6 rounded-tl-full rounded-br-full bg-gradient-to-br from-pink-200 to-rose-300/80 shadow-2xs"
            style={
              {
                left: p.left,
                width: `${p.size}px`,
                height: `${Math.round(p.size * 0.72)}px`,
                '--petal-dur': p.dur,
                '--petal-delay': p.delay,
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
        {/* Center Spring Blossom Letter Question Card */}
        <section className="mx-auto w-full max-w-3xl text-center">
          <div className="relative rounded-[30px] border border-pink-200/90 bg-white/88 px-7 sm:px-12 py-8 backdrop-blur-md shadow-[0_18px_42px_-16px_rgba(244,114,182,0.28)]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100/85 px-3.5 py-1 text-xs font-semibold text-pink-700">
              <span>🌸</span>
              <span>봄바람 오늘의 질문</span>
            </span>

            <h1
              className={`mt-4 font-soft font-bold leading-snug text-[#4A2033] break-keep ${
                isLarge ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl'
              }`}
            >
              {question?.title || '질문을 준비 중이에요'}
            </h1>

            {question?.subtitle && (
              <p className="mt-2.5 font-soft text-sm sm:text-base text-rose-800/65">
                {question.subtitle}
              </p>
            )}
          </div>
        </section>

        {/* Spring Stationery Postcards Grid */}
        <section className="mt-9 sm:mt-11 flex-1">
          {answers.length === 0 ? (
            <div className="mx-auto mt-6 max-w-md rounded-3xl border border-pink-200/80 bg-white/75 px-6 py-10 text-center shadow-xs">
              <p className="text-3xl mb-2">🌸</p>
              <p className="font-soft text-xl font-bold text-[#5C2940]">
                봄바람이 살랑이고 있어요
              </p>
              <p className="mt-1.5 font-soft text-sm text-rose-800/60">
                아래에서 첫 번째 봄 엽서를 띄워보세요!
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-5 sm:gap-6 ${
                isLarge
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              }`}
            >
              {answers.map((answer, idx) => {
                const palette =
                  SAKURA_PALETTE[resolveColorIndex(answer, SAKURA_PALETTE.length)];
                const rot = getDeterministicTilt(answer.id, 1.8);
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
                    className={`group animate-card-rise relative flex min-h-[168px] flex-col justify-between rounded-2xl border px-5 pt-5 pb-4 transition-all duration-200 hover:-translate-y-1.5 hover:shadow-lg cursor-pointer ${
                      isFresh ? 'animate-fresh-halo' : ''
                    }`}
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: answer.isPinned ? '#F472B6' : palette.border,
                      boxShadow: '0 10px 24px -12px rgba(190, 24, 93, 0.16)',
                      transform: `rotate(${rot}deg)`,
                      animationDelay: `${Math.min(idx * 35, 220)}ms`,
                    }}
                  >
                    {/* Tiny decorative corner blossom dot */}
                    <span
                      className="pointer-events-none absolute top-3 right-3 text-sm opacity-45 select-none"
                      aria-hidden="true"
                    >
                      ❀
                    </span>

                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-1.5 pr-5">
                        <span
                          className="font-soft text-xs font-semibold"
                          style={{ color: palette.accent }}
                        >
                          {answer.author || '익명'}
                        </span>
                        {isFresh && (
                          <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-600">
                            NEW
                          </span>
                        )}
                        {answer.kind === 'question' && (
                          <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                            🙋 질문
                          </span>
                        )}
                        {answer.isPinned && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-semibold text-pink-700">
                            <Pin className="h-2.5 w-2.5 fill-current" />
                            고정
                          </span>
                        )}
                      </div>

                      <p
                        className={`font-soft whitespace-pre-wrap break-words leading-relaxed text-[#432332] ${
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
