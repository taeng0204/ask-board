import { Pin } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { ThemeBoardProps } from '../lib/types';
import { getFloatTiming, resolveColorIndex } from '../lib/utils';
import { AnswerCardActions } from './AnswerCardActions';

const CLOUD_PALETTE = [
  { fill: '#FFFFFF', glow: 'rgba(147, 197, 253, 0.36)' },
  { fill: '#FFF5F8', glow: 'rgba(249, 168, 212, 0.28)' },
  { fill: '#FFFDF2', glow: 'rgba(253, 224, 71, 0.25)' },
  { fill: '#F2F9FF', glow: 'rgba(125, 211, 252, 0.35)' },
  { fill: '#F7F4FF', glow: 'rgba(196, 181, 253, 0.30)' },
  { fill: '#F2FCF7', glow: 'rgba(110, 231, 183, 0.28)' },
];

export function SkyCloudsTheme({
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
    <div className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#3E9FF4] via-[#84CEFE] to-[#EAF7FF] text-slate-800 flex flex-col">
      {/* Radiant warm sun & halo */}
      <div
        className="pointer-events-none fixed -top-28 -left-24 h-96 w-96 rounded-full bg-amber-100/55 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-10 left-10 hidden sm:block h-20 w-20 rounded-full bg-gradient-to-br from-[#FFFBEB] via-[#FFE58F] to-[#FFD166]/70 shadow-[0_0_64px_26px_rgba(255,244,180,0.58)] opacity-90"
        aria-hidden="true"
      />

      {/* Ambient slow-drifting background clouds */}
      <div
        className="pointer-events-none fixed top-16 right-[5%] w-60 opacity-45 animate-drift-cloud"
        aria-hidden="true"
      >
        <svg viewBox="0 0 220 90" fill="white">
          <circle cx="65" cy="54" r="28" />
          <circle cx="105" cy="40" r="34" />
          <circle cx="150" cy="52" r="26" />
          <rect x="55" y="54" width="105" height="28" rx="14" />
        </svg>
      </div>

      <div
        className="pointer-events-none fixed top-[42%] left-[2%] w-52 opacity-30 animate-drift-cloud-reverse"
        aria-hidden="true"
      >
        <svg viewBox="0 0 220 90" fill="white">
          <circle cx="65" cy="54" r="26" />
          <circle cx="108" cy="42" r="32" />
          <circle cx="152" cy="54" r="24" />
          <rect x="55" y="54" width="104" height="26" rx="13" />
        </svg>
      </div>

      {/* Tiny distant birds */}
      <svg
        className="pointer-events-none fixed top-24 left-[22%] hidden md:block w-16 h-10 text-white/60"
        viewBox="0 0 80 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M10 22 Q16 14 22 20 Q28 14 34 22" />
        <path d="M46 14 Q50 9 54 13 Q58 9 62 14" strokeWidth="1.6" opacity="0.8" />
      </svg>

      {/* Layered Ghibli-style cumulus horizon cloudbank */}
      <svg
        className="pointer-events-none fixed inset-x-0 bottom-0 z-0 w-full h-32 sm:h-40 opacity-85"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,180 L0,125 Q80,75 180,108 Q265,45 390,95 Q490,32 625,92 Q745,28 890,95 Q1020,40 1165,98 Q1280,55 1440,105 L1440,180 Z"
          fill="rgba(255,255,255,0.52)"
        />
        <path
          d="M0,180 L0,145 Q130,100 250,132 Q380,82 540,128 Q680,78 830,130 Q990,82 1150,134 Q1300,95 1440,132 L1440,180 Z"
          fill="rgba(255,255,255,0.88)"
        />
      </svg>

      <main
        className={`relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 sm:px-10 pt-24 sm:pt-18 ${
          settings.presentationMode ? 'pb-32 sm:pb-24' : 'pb-32 sm:pb-44'
        }`}
      >
        {/* Center Hero Question Nestled Inside a Seamless Fluffy Cloud */}
        <section className="mx-auto w-full max-w-3xl text-center animate-float-hero">
          <div
            className="relative mx-auto mt-4 sm:mt-6 pt-8 sm:pt-9 pb-7 sm:pb-8 px-6 sm:px-14"
            style={{
              filter: 'drop-shadow(0 20px 32px rgba(30, 96, 180, 0.18))',
            }}
          >
            {/* Seamless 100%-opaque cloud puffs merged into one silky cumulus shape */}
            <div
              className="pointer-events-none absolute inset-0 rounded-[44px] sm:rounded-[52px] bg-white"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -top-7 sm:-top-9 left-[10%] sm:left-[12%] h-16 sm:h-22 w-20 sm:w-28 rounded-full bg-white"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -top-10 sm:-top-13 left-[32%] h-20 sm:h-28 w-28 sm:w-36 rounded-full bg-white"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -top-8 sm:-top-10 right-[12%] sm:right-[14%] h-18 sm:h-24 w-24 sm:w-32 rounded-full bg-white"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute top-1/2 -left-3 sm:-left-7 -translate-y-1/2 h-16 sm:h-24 w-16 sm:w-24 rounded-full bg-white"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute top-1/2 -right-3 sm:-right-7 -translate-y-1/2 h-16 sm:h-24 w-16 sm:w-24 rounded-full bg-white"
              aria-hidden="true"
            />
            {/* Soft pale-sky underside highlight inside the cloud */}
            <div
              className="pointer-events-none absolute inset-x-6 bottom-0 h-8 rounded-b-[46px] bg-gradient-to-t from-sky-100/65 to-transparent"
              aria-hidden="true"
            />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100/90 px-3.5 py-1 text-xs font-semibold text-sky-700">
                <span>☁️</span>
                <span>하늘 위 오늘의 질문</span>
              </span>

              <h1
                className={`mt-3 font-soft font-bold leading-snug text-[#173558] break-keep ${
                  isLarge ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl'
                }`}
              >
                {question?.title || '구름 위에 질문을 띄워주세요'}
              </h1>

              {question?.subtitle && (
                <p className="mt-2.5 font-soft text-sm sm:text-base text-sky-700/75">
                  {question.subtitle}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Floating Cloud Answers */}
        <section className="mt-10 sm:mt-14 flex-1">
          {answers.length === 0 ? (
            <div className="mx-auto mt-6 max-w-md rounded-[36px] bg-white/68 backdrop-blur-sm px-6 py-10 text-center shadow-sm">
              <p className="text-3xl mb-2">☁️</p>
              <p className="font-soft text-xl font-bold text-[#1E3A5F]">
                하늘이 아직 맑고 고요해요
              </p>
              <p className="mt-1.5 font-soft text-sm text-sky-900/65">
                아래에서 첫 번째 구름 조각을 띄워보세요!
              </p>
            </div>
          ) : (
            <div
              className={`grid gap-x-6 gap-y-10 ${
                isLarge
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              }`}
            >
              {answers.map((answer, idx) => {
                const palette =
                  CLOUD_PALETTE[resolveColorIndex(answer, CLOUD_PALETTE.length)];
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
                      className={`group animate-float-bob relative flex flex-col justify-between rounded-[34px] px-6 pt-6 pb-4 transition-transform duration-300 hover:scale-[1.03] cursor-pointer ${
                        isFresh ? 'animate-fresh-halo' : ''
                      }`}
                      style={
                        {
                          '--float-dur': timing.duration,
                          '--float-delay': timing.delay,
                          backgroundColor: palette.fill,
                          boxShadow: `0 14px 30px -10px ${palette.glow}, inset 0 -6px 14px rgba(186, 230, 253, 0.35)`,
                        } as CSSProperties
                      }
                    >
                      <span
                        className="pointer-events-none absolute -top-4 left-7 h-10 w-12 rounded-full"
                        style={{ backgroundColor: palette.fill }}
                        aria-hidden="true"
                      />
                      <span
                        className="pointer-events-none absolute -top-6 left-16 h-12 w-16 rounded-full"
                        style={{ backgroundColor: palette.fill }}
                        aria-hidden="true"
                      />
                      <span
                        className="pointer-events-none absolute -top-4 right-9 h-10 w-13 rounded-full"
                        style={{ backgroundColor: palette.fill }}
                        aria-hidden="true"
                      />

                      <div className="relative z-10">
                        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                          <span className="font-soft text-xs font-semibold text-sky-700/75">
                            ☁️ {answer.author || '익명 구름'}
                          </span>
                          <div className="flex items-center gap-1">
                            {isFresh && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                NEW
                              </span>
                            )}
                            {answer.kind === 'question' && (
                              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                                🙋 질문
                              </span>
                            )}
                            {answer.isPinned && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                                <Pin className="h-2.5 w-2.5 fill-current" />
                                고정
                              </span>
                            )}
                          </div>
                        </div>

                        <p
                          className={`font-soft whitespace-pre-wrap break-words leading-relaxed text-[#1B3A5C] ${
                            isLarge ? 'text-xl sm:text-[22px]' : 'text-base sm:text-[17px]'
                          }`}
                        >
                          {answer.content}
                        </p>
                      </div>

                      <div className="relative z-10">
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
                      </div>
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
