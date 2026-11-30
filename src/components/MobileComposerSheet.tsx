import { PenLine, SendHorizontal, Sparkles, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { AnswerKind, ThemeId } from '../lib/types';
import { loadSavedNickname, saveNickname } from '../lib/utils';
import { getThemeMeta } from '../themes';

interface MobileComposerSheetProps {
  theme: ThemeId;
  isOpen: boolean;
  allowQuestionTag: boolean;
  questionTitle?: string;
  /** When true, also show the floating button on desktop (e.g. non-admin viewer while host is in presentation mode). */
  showOnDesktop?: boolean;
  onSubmit: (payload: {
    content: string;
    author: string;
    kind: AnswerKind;
    color: string;
  }) => Promise<boolean>;
}

const MAX_LENGTH = 280;

export function MobileComposerSheet({
  theme,
  isOpen,
  allowQuestionTag,
  questionTitle,
  showOnDesktop = false,
  onSubmit,
}: MobileComposerSheetProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState(() => loadSavedNickname());
  const [kind, setKind] = useState<AnswerKind>('answer');
  const [selectedColor, setSelectedColor] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const meta = getThemeMeta(theme);

  useEffect(() => {
    if (!sheetOpen) return;
    const timer = window.setTimeout(() => textareaRef.current?.focus(), 120);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [sheetOpen]);

  const handleAuthorChange = (val: string) => {
    const next = val.slice(0, 20);
    setAuthor(next);
    saveNickname(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || submitting || !isOpen) return;
    setSubmitting(true);
    try {
      const ok = await onSubmit({
        content: trimmed,
        author: author.trim(),
        kind: allowQuestionTag ? kind : 'answer',
        color: selectedColor,
      });
      if (ok) {
        setContent('');
        setSheetOpen(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const visibilityClass = showOnDesktop ? 'flex' : 'flex sm:hidden';

  if (!isOpen) {
    return (
      <div
        className={`${visibilityClass} fixed inset-x-0 bottom-5 z-30 justify-center px-4 pointer-events-none`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div
          className={`pointer-events-auto rounded-full border px-4 py-2 text-xs font-semibold backdrop-blur-xl shadow-lg ${
            meta.isDark
              ? 'border-white/15 bg-slate-950/80 text-white/80'
              : 'border-slate-900/10 bg-white/92 text-slate-600'
          }`}
        >
          🔒 지금은 응답이 마감되었어요
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Sleek Floating Action Button */}
      <div
        className={`${visibilityClass} fixed inset-x-0 bottom-5 z-30 justify-center px-4 pointer-events-none ${
          showOnDesktop ? 'sm:justify-end sm:right-6 sm:left-auto' : ''
        }`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className={`pointer-events-auto inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold shadow-[0_12px_32px_-6px_rgba(15,23,42,0.38)] transition-all active:scale-95 cursor-pointer ${
            meta.isDark
              ? 'bg-amber-300 text-slate-950 hover:bg-amber-200 ring-2 ring-amber-200/40'
              : 'bg-slate-900 text-white hover:bg-slate-800 ring-2 ring-white/80'
          }`}
        >
          <PenLine className="h-4 w-4" />
          <span>질문 · 답변 남기기</span>
        </button>
      </div>

      {/* Slide-Up Bottom Sheet Composer */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="animate-card-rise w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 text-slate-900 shadow-2xl"
            style={{
              paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile grab handle */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-400">
                  {meta.arrivalEmoji} 보드에 바로 올라가요
                </p>
                {questionTitle && (
                  <h2 className="mt-0.5 text-sm font-bold text-slate-800 line-clamp-2">
                    {questionTitle}
                  </h2>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="입력창 닫기"
                className="rounded-full bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              {/* Answer vs Question Toggle */}
              {allowQuestionTag && (
                <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setKind('answer')}
                    className={`rounded-xl py-2 text-xs font-bold transition cursor-pointer ${
                      kind === 'answer'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    💬 질문에 답하기
                  </button>
                  <button
                    type="button"
                    onClick={() => setKind('question')}
                    className={`rounded-xl py-2 text-xs font-bold transition cursor-pointer ${
                      kind === 'question'
                        ? 'bg-white text-sky-700 shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    🙋 새 질문 남기기
                  </button>
                </div>
              )}

              {/* Optional Nickname */}
              <div className="relative">
                <UserRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={author}
                  maxLength={20}
                  onChange={(e) => handleAuthorChange(e.target.value)}
                  placeholder="닉네임 (비우면 익명으로 올라가요)"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                />
              </div>

              {/* Message Input */}
              <div>
                <textarea
                  ref={textareaRef}
                  rows={3}
                  value={content}
                  maxLength={MAX_LENGTH}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={
                    kind === 'question'
                      ? '궁금한 질문을 자유롭게 적어보세요!'
                      : meta.placeholder
                  }
                  className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-[15px] leading-relaxed text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                />
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedColor('')}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 cursor-pointer ${
                        selectedColor === ''
                          ? 'bg-slate-900 text-white font-semibold'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      자동
                    </button>
                    {meta.swatches.map((sw) => (
                      <button
                        key={sw.token}
                        type="button"
                        aria-label={sw.label}
                        onClick={() =>
                          setSelectedColor(selectedColor === sw.token ? '' : sw.token)
                        }
                        className={`h-5 w-5 rounded-full border transition cursor-pointer ${
                          selectedColor === sw.token
                            ? 'scale-120 ring-2 ring-sky-400 border-white'
                            : 'border-black/15'
                        }`}
                        style={{ backgroundColor: sw.dotColor }}
                      />
                    ))}
                  </div>
                  <span>
                    {content.length}/{MAX_LENGTH}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-slate-800 active:scale-[0.99] disabled:opacity-45 cursor-pointer"
              >
                <span>{submitting ? '올리는 중...' : '보드에 바로 올리기'}</span>
                <SendHorizontal className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
