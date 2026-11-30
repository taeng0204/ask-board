import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Pin,
  Radio,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import type { Answer, ThemeId } from '../lib/types';
import { formatRelativeTime } from '../lib/utils';
import { getThemeMeta } from '../themes';

interface CloseUpModalProps {
  answer: Answer | null;
  allAnswers: Answer[];
  theme: ThemeId;
  isAdmin: boolean;
  isSpotlightSynced: boolean;
  isLiked: boolean;
  onClose: () => void;
  onNavigate: (nextId: string) => void;
  onToggleLike: (id: string) => void;
  onToggleSpotlightSync: (id: string | null) => void;
  onTogglePin: (answer: Answer) => void;
  onDelete: (id: string) => void;
}

export function CloseUpModal({
  answer,
  allAnswers,
  theme,
  isAdmin,
  isSpotlightSynced,
  isLiked,
  onClose,
  onNavigate,
  onToggleLike,
  onToggleSpotlightSync,
  onTogglePin,
  onDelete,
}: CloseUpModalProps) {
  const currentIndex = answer
    ? allAnswers.findIndex((item) => item.id === answer.id)
    : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < allAnswers.length - 1;

  useEffect(() => {
    if (!answer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // If synced spotlight and viewer is non-admin, don't dismiss synced broadcast unintentionally?
        // Actually letting viewers close local closeup OR admin close synced spotlight is great UX!
        onClose();
      } else if (e.key === 'ArrowLeft' && hasPrev) {
        onNavigate(allAnswers[currentIndex - 1].id);
      } else if (e.key === 'ArrowRight' && hasNext) {
        onNavigate(allAnswers[currentIndex + 1].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer, hasPrev, hasNext, allAnswers, currentIndex, onClose, onNavigate]);

  if (!answer) return null;

  const { isDark } = getThemeMeta(theme);
  const fontClass =
    theme === 'chalkboard' || theme === 'whiteboard'
      ? 'font-hand'
      : theme === 'minimal'
        ? 'font-sans'
        : 'font-soft';

  const cardThemeClasses: Record<ThemeId, string> = {
    chalkboard:
      'chalkboard-surface border-2 border-dashed border-[#FFF3B0]/55 text-[#F9FCF7] shadow-[0_28px_80px_rgba(0,0,0,0.65)]',
    whiteboard:
      'bg-[#FFF49C] border border-amber-300/70 text-[#2D2912] shadow-[0_28px_70px_rgba(15,23,42,0.35)]',
    sky: 'bg-white border-2 border-sky-100 text-[#173558] shadow-[0_28px_70px_rgba(37,99,235,0.28)]',
    starlight:
      'bg-gradient-to-b from-[#17224d] to-[#10183a] border border-amber-300/40 text-[#FFFBEB] shadow-[0_0_70px_-10px_rgba(251,191,36,0.38)]',
    sakura:
      'bg-[#FFF8FA] border-2 border-pink-200 text-[#4A2033] shadow-[0_28px_70px_rgba(244,114,182,0.28)]',
    corkboard:
      'bg-[#FFFDF6] border border-stone-300 text-stone-800 shadow-[0_28px_70px_rgba(56,28,8,0.45)]',
    minimal:
      'bg-white border border-slate-200 text-slate-900 shadow-[0_28px_70px_rgba(15,23,42,0.25)]',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/68 p-4 sm:p-8 backdrop-blur-md"
      onClick={onClose}
    >
      {/* Left Navigation Arrow (Desktop) */}
      {hasPrev && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(allAnswers[currentIndex - 1].id);
          }}
          aria-label="이전 글"
          className="hidden sm:flex fixed left-8 top-1/2 -translate-y-1/2 z-50 h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25 transition cursor-pointer"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}

      {/* Right Navigation Arrow (Desktop) */}
      {hasNext && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(allAnswers[currentIndex + 1].id);
          }}
          aria-label="다음 글"
          className="hidden sm:flex fixed right-8 top-1/2 -translate-y-1/2 z-50 h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25 transition cursor-pointer"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      {/* Enlarged Close-Up Card Wrapper */}
      <div
        className="w-full max-w-2xl flex flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
      <div
        className={`animate-closeup-zoom relative w-full max-h-[78vh] overflow-y-auto rounded-3xl p-6 sm:p-12 transition-all ${cardThemeClasses[theme]}`}
      >
        {/* Top bar: Badges + Close */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
                isDark
                  ? 'bg-white/12 text-amber-200'
                  : 'bg-slate-900/8 text-slate-700'
              }`}
            >
              <span>{answer.kind === 'question' ? '🙋 질문' : '💬 답변'}</span>
              <span className="opacity-40">·</span>
              <span>{answer.author || '익명'}</span>
            </span>

            {answer.isPinned && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  isDark
                    ? 'bg-amber-400/20 text-amber-200'
                    : 'bg-amber-500/20 text-amber-900'
                }`}
              >
                <Pin className="h-3 w-3 fill-current" />
                고정됨
              </span>
            )}

            {isSpotlightSynced && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                <Radio className="h-3 w-3 animate-pulse" />
                전체 화면 공유 중
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="확대 닫기"
            className={`rounded-full p-2 transition cursor-pointer ${
              isDark
                ? 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
                : 'bg-black/6 text-slate-600 hover:bg-black/12 hover:text-slate-900'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Enlarged Content */}
        <p
          className={`mt-7 whitespace-pre-wrap break-words leading-snug ${fontClass} ${
            theme === 'chalkboard' || theme === 'whiteboard'
              ? 'text-3xl sm:text-5xl'
              : 'text-2xl sm:text-4xl font-semibold'
          }`}
        >
          {answer.content}
        </p>

        {/* Bottom Interactive Controls */}
        <div
          className={`mt-9 flex flex-wrap items-center justify-between gap-3 border-t pt-5 ${
            isDark ? 'border-white/12' : 'border-black/10'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleLike(answer.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-95 cursor-pointer ${
                isLiked
                  ? 'border-rose-400/60 bg-rose-500 text-white shadow-sm'
                  : isDark
                    ? 'border-white/20 bg-white/10 text-white hover:bg-white/15'
                    : 'border-black/10 bg-white/80 text-slate-700 hover:bg-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
              <span>공감 {answer.likes}</span>
            </button>

            <span
              className={`text-xs ${
                isDark ? 'text-white/55' : 'text-slate-500'
              }`}
            >
              {formatRelativeTime(answer.createdAt)}
              {currentIndex >= 0 && ` · ${currentIndex + 1} / ${allAnswers.length}`}
            </span>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onToggleSpotlightSync(isSpotlightSynced ? null : answer.id)
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  isSpotlightSynced
                    ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                    : isDark
                      ? 'bg-amber-300 text-slate-950 hover:bg-amber-200'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
                <span>
                  {isSpotlightSynced ? '전체 공유 끄기' : '모두에게 확대 공유'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onTogglePin(answer)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  isDark
                    ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                    : 'border-black/10 bg-white/80 text-slate-700 hover:bg-white'
                }`}
              >
                <Pin className={`h-3.5 w-3.5 ${answer.isPinned ? 'fill-current' : ''}`} />
                <span>{answer.isPinned ? '고정 해제' : '고정'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onDelete(answer.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500 hover:text-white transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>삭제</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Prev / Next Controls Below Card (Zero Overlap!) */}
      {(hasPrev || hasNext) && (
        <div className="flex sm:hidden items-center justify-center gap-3">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && onNavigate(allAnswers[currentIndex - 1].id)}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>이전</span>
          </button>
          <span className="text-xs font-medium text-white/75">
            {currentIndex + 1} / {allAnswers.length}
          </span>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && onNavigate(allAnswers[currentIndex + 1].id)}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md disabled:opacity-35 cursor-pointer"
          >
            <span>다음</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
      </div>
    </div>
  );
}
