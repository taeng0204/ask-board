import { Heart, Maximize2, Pin, Trash2 } from 'lucide-react';
import type { Answer } from '../lib/types';
import { formatRelativeTime } from '../lib/utils';

interface AnswerCardActionsProps {
  answer: Answer;
  isLiked: boolean;
  isAdmin: boolean;
  variant: 'dark' | 'light' | 'chalk' | 'lantern';
  onToggleLike: (id: string) => void;
  onSpotlight: (id: string) => void;
  onTogglePin: (answer: Answer) => void;
  onDelete: (id: string) => void;
}

export function AnswerCardActions({
  answer,
  isLiked,
  isAdmin,
  variant,
  onToggleLike,
  onSpotlight,
  onTogglePin,
  onDelete,
}: AnswerCardActionsProps) {
  const isDarkTone = variant === 'dark' || variant === 'chalk' || variant === 'lantern';

  const likeBtnClass = isLiked
    ? variant === 'chalk'
      ? 'bg-rose-400/25 text-rose-200 border-rose-300/40'
      : variant === 'lantern'
        ? 'bg-rose-400/20 text-rose-200 border-rose-300/35'
        : isDarkTone
          ? 'bg-rose-500/20 text-rose-300 border-rose-400/30'
          : 'bg-rose-500/12 text-rose-600 border-rose-300/60'
    : variant === 'chalk'
      ? 'text-white/60 hover:text-white/95 hover:bg-white/10 border-white/15'
      : variant === 'lantern'
        ? 'text-amber-100/60 hover:text-amber-100 hover:bg-white/10 border-white/15'
        : isDarkTone
          ? 'text-slate-300/70 hover:text-white hover:bg-white/10 border-white/10'
          : 'text-slate-600/75 hover:text-slate-900 hover:bg-black/5 border-black/8';

  const adminBtnClass = isDarkTone
    ? 'text-white/60 hover:text-white hover:bg-white/15'
    : 'text-slate-600/70 hover:text-slate-900 hover:bg-black/8';

  const timeClass = isDarkTone ? 'text-white/45' : 'text-slate-500/75';

  return (
    <div
      className="mt-3 flex items-center justify-between gap-2 pt-1 text-xs"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleLike(answer.id);
          }}
          aria-label="공감하기"
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-all active:scale-95 cursor-pointer ${likeBtnClass}`}
        >
          <Heart
            className={`h-3 w-3 transition-transform ${
              isLiked ? 'fill-current scale-110' : ''
            }`}
          />
          <span>{answer.likes > 0 ? answer.likes : '공감'}</span>
        </button>
        <span className={`text-[11px] ${timeClass}`}>
          {formatRelativeTime(answer.createdAt)}
        </span>
      </div>

      {isAdmin && (
        <div className="flex items-center gap-0.5 opacity-75 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          <button
            type="button"
            title="모든 화면에 스포트라이트"
            onClick={(e) => {
              e.stopPropagation();
              onSpotlight(answer.id);
            }}
            className={`rounded-md p-1 transition-colors cursor-pointer ${adminBtnClass}`}
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title={answer.isPinned ? '고정 해제' : '맨 앞에 고정'}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(answer);
            }}
            className={`rounded-md p-1 transition-colors cursor-pointer ${
              answer.isPinned
                ? isDarkTone
                  ? 'text-amber-300 bg-amber-400/15'
                  : 'text-amber-600 bg-amber-500/15'
                : adminBtnClass
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${answer.isPinned ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            title="이 글 삭제 (관리자 전용)"
            aria-label="삭제"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(answer.id);
            }}
            className={`rounded-md p-1 transition-colors cursor-pointer ${
              isDarkTone
                ? 'text-rose-200/80 hover:text-rose-200 hover:bg-rose-500/25'
                : 'text-rose-500/80 hover:text-rose-600 hover:bg-rose-500/12'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
