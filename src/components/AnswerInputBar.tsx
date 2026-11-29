import { SendHorizontal, Sparkles, UserRound } from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';
import type { AnswerKind, ThemeId } from '../lib/types';
import { loadSavedNickname, saveNickname } from '../lib/utils';
import { getThemeMeta } from '../themes';

interface AnswerInputBarProps {
  theme: ThemeId;
  isOpen: boolean;
  allowQuestionTag: boolean;
  onSubmit: (payload: {
    content: string;
    author: string;
    kind: AnswerKind;
    color: string;
  }) => Promise<boolean>;
}

const MAX_LENGTH = 280;

export function AnswerInputBar({
  theme,
  isOpen,
  allowQuestionTag,
  onSubmit,
}: AnswerInputBarProps) {
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState(() => loadSavedNickname());
  const [kind, setKind] = useState<AnswerKind>('answer');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const meta = getThemeMeta(theme);

  const handleAuthorChange = (val: string) => {
    const next = val.slice(0, 20);
    setAuthor(next);
    saveNickname(next);
  };

  const handleSend = async () => {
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
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    void handleSend();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const dockClass = meta.isDark
    ? 'bg-[#101824]/86 border-white/15 text-white shadow-[0_14px_40px_-8px_rgba(0,0,0,0.55)]'
    : 'bg-white/92 border-slate-900/10 text-slate-900 shadow-[0_14px_40px_-8px_rgba(15,23,42,0.18)]';

  const sendBtnClass = meta.isDark
    ? 'bg-amber-300 text-slate-950 hover:bg-amber-200 disabled:bg-white/15 disabled:text-white/35'
    : 'bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400';

  if (!isOpen) {
    return (
      <div className="fixed inset-x-0 bottom-6 z-30 flex justify-center px-4 pointer-events-none">
        <div
          className={`pointer-events-auto rounded-full border px-5 py-2.5 text-sm font-medium backdrop-blur-xl ${dockClass}`}
        >
          🔒 지금은 이 질문의 응답이 마감되었어요
        </div>
      </div>
    );
  }

  const remaining = MAX_LENGTH - content.length;

  return (
    <div className="fixed inset-x-0 bottom-4 sm:bottom-6 z-30 flex justify-center px-3 sm:px-6 pointer-events-none">
      <form
        onSubmit={handleSubmitForm}
        className={`pointer-events-auto w-full max-w-2xl rounded-2xl border backdrop-blur-xl transition-all ${dockClass}`}
      >
        {/* Top Row: Optional Nickname + Answer/Question Mode Pill */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2 text-xs ${
            meta.isDark
              ? 'border-white/10 text-white/75'
              : 'border-slate-900/6 text-slate-600'
          }`}
        >
          <div className="flex items-center gap-1.5">
            {allowQuestionTag && (
              <div
                className={`inline-flex rounded-lg p-0.5 ${
                  meta.isDark ? 'bg-white/8' : 'bg-slate-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setKind('answer')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    kind === 'answer'
                      ? meta.isDark
                        ? 'bg-amber-300 text-slate-950'
                        : 'bg-white text-slate-900 shadow-2xs'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  💬 답변
                </button>
                <button
                  type="button"
                  onClick={() => setKind('question')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    kind === 'question'
                      ? meta.isDark
                        ? 'bg-sky-300 text-slate-950'
                        : 'bg-white text-sky-700 shadow-2xs'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  🙋 질문
                </button>
              </div>
            )}
          </div>

          <label className="flex items-center gap-1.5">
            <UserRound className="h-3.5 w-3.5 opacity-60" />
            <input
              type="text"
              value={author}
              maxLength={20}
              onChange={(e) => handleAuthorChange(e.target.value)}
              placeholder="닉네임 (비우면 익명)"
              aria-label="닉네임 (비우면 익명)"
              className={`w-32 sm:w-40 rounded-lg px-2 py-1 text-[11px] font-medium outline-none transition ${
                meta.isDark
                  ? 'bg-white/8 text-white placeholder:text-white/40 focus:bg-white/14'
                  : 'bg-slate-100 text-slate-800 placeholder:text-slate-400 focus:bg-slate-200/70'
              }`}
            />
          </label>
        </div>

        {/* Main Input Row */}
        <div className="flex items-end gap-2 px-3.5 py-2.5">
          <textarea
            rows={1}
            value={content}
            maxLength={MAX_LENGTH}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              kind === 'question'
                ? '궁금한 질문을 자유롭게 적어보세요...'
                : meta.placeholder
            }
            aria-label="내용 입력"
            className={`max-h-28 min-h-[38px] flex-1 resize-none bg-transparent py-1.5 text-sm sm:text-[15px] leading-relaxed focus:outline-none ${
              meta.isDark
                ? 'placeholder:text-white/45 text-white'
                : 'placeholder:text-slate-400 text-slate-800'
            }`}
          />

          <button
            type="submit"
            disabled={submitting || content.trim().length === 0}
            aria-label="등록하기"
            className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed ${sendBtnClass}`}
          >
            <span>{submitting ? '전송...' : '등록'}</span>
            <SendHorizontal className="h-4 w-4" />
          </button>
        </div>

        {/* Bottom Micro-Bar: Optional Theme Color Swatches & Char Count */}
        <div
          className={`flex items-center justify-between gap-3 border-t px-3.5 py-1.5 text-[11px] ${
            meta.isDark
              ? 'border-white/10 text-white/50'
              : 'border-slate-900/6 text-slate-400'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedColor('')}
              title="색상 자동 배정"
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 transition-colors cursor-pointer ${
                selectedColor === ''
                  ? meta.isDark
                    ? 'bg-white/15 text-white'
                    : 'bg-slate-900/10 text-slate-800 font-medium'
                  : 'hover:opacity-90'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>자동</span>
            </button>

            <div className="flex items-center gap-1 pl-0.5">
              {meta.swatches.map((sw) => {
                const active = selectedColor === sw.token;
                return (
                  <button
                    key={sw.token}
                    type="button"
                    title={sw.label}
                    aria-label={sw.label}
                    onClick={() => setSelectedColor(active ? '' : sw.token)}
                    className={`h-4 w-4 rounded-full border transition-transform cursor-pointer ${
                      active
                        ? 'scale-125 ring-2 ring-offset-1 ring-sky-400 border-white'
                        : 'border-black/15 hover:scale-110'
                    }`}
                    style={{ backgroundColor: sw.dotColor }}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">
              {author.trim() ? `"${author.trim()}" 이름으로 올라가요` : '익명으로 바로 올라가요'}
            </span>
            {content.length > 0 && (
              <span
                className={remaining <= 30 ? 'font-semibold text-amber-500' : ''}
              >
                {content.length}/{MAX_LENGTH}
              </span>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
