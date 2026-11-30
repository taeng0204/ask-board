import { Pin } from 'lucide-react';
import type { ThemeBoardProps } from '../lib/types';
import { resolveColorIndex } from '../lib/utils';
import { AnswerCardActions } from './AnswerCardActions';

const ACCENT_PALETTE = [
  '#475569',
  '#10B981',
  '#3B82F6',
  '#8B5CF6',
  '#F43F5E',
  '#F59E0B',
];

export function MinimalTheme({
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
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#F7F7F5] text-slate-900 flex flex-col">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-white via-white/60 to-transparent"
        aria-hidden="true"
      />

      <main
        className={`relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 sm:px-10 pt-20 sm:pt-18 ${
          settings.presentationMode ? 'pb-32 sm:pb-24' : 'pb-32 sm:pb-44'
        }`}
      >
        <section className="mx-auto w-full max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1 text-xs font-medium text-slate-500 shadow-2xs">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>Live Q&amp;A Board</span>
          </div>

          <h1
            className={`mt-4 font-bold tracking-tight text-slate-900 leading-tight break-keep ${
              isLarge ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-4xl'
            }`}
          >
            {question?.title || '질문을 준비 중이에요'}
          </h1>

          {question?.subtitle && (
            <p className="mt-3 text-base sm:text-lg text-slate-500 font-normal">
              {question.subtitle}
            </p>
          )}

          <div className="mx-auto mt-7 h-px w-24 bg-slate-200" />
        </section>

        <section className="mt-8 sm:mt-10 flex-1">
          {answers.length === 0 ? (
            <div className="mx-auto mt-8 max-w-md rounded-2xl border border-slate-200/80 bg-white px-6 py-11 text-center shadow-xs">
              <p className="text-lg font-semibold text-slate-800">
                아직 도착한 이야기가 없어요
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                아래 입력창에서 익명 또는 닉네임으로 첫 글을 남겨주세요.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {answers.map((answer, idx) => {
                const accent =
                  ACCENT_PALETTE[resolveColorIndex(answer, ACCENT_PALETTE.length)];
                const isFresh = freshIds.has(answer.id);
                const displayName = answer.author || '익명';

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
                    className={`group animate-card-rise relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer ${
                      isFresh
                        ? 'border-emerald-400 ring-2 ring-emerald-400/20'
                        : answer.isPinned
                          ? 'border-slate-900/20 ring-1 ring-slate-900/10 shadow-sm'
                          : 'border-slate-200/85 shadow-2xs'
                    }`}
                    style={{ animationDelay: `${Math.min(idx * 30, 220)}ms` }}
                  >
                    <span
                      className="pointer-events-none absolute inset-y-4 left-0 w-1 rounded-r-full"
                      style={{ backgroundColor: accent }}
                      aria-hidden="true"
                    />

                    <div className="pl-2">
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white"
                            style={{ backgroundColor: accent }}
                          >
                            {displayName.slice(0, 1)}
                          </span>
                          <span className="text-xs font-semibold text-slate-600">
                            {displayName}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          {isFresh && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              NEW
                            </span>
                          )}
                          {answer.kind === 'question' && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                              🙋 질문
                            </span>
                          )}
                          {answer.isPinned && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-white">
                              <Pin className="h-2.5 w-2.5 fill-current" />
                              고정
                            </span>
                          )}
                        </div>
                      </div>

                      <p
                        className={`whitespace-pre-wrap break-words leading-relaxed text-slate-800 font-medium ${
                          isLarge ? 'text-xl sm:text-[22px]' : 'text-[15px] sm:text-base'
                        }`}
                      >
                        {answer.content}
                      </p>
                    </div>

                    <div className="pl-2">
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
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
