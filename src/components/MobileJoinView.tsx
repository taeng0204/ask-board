import { ArrowRight, CheckCircle2, SendHorizontal, Sparkles, UserRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { AnswerKind, Question, ThemeId } from '../lib/types';
import { loadSavedNickname, saveNickname } from '../lib/utils';
import { getThemeMeta } from '../themes';

interface MobileJoinViewProps {
  theme: ThemeId;
  question: Question | null;
  answerCount: number;
  onSubmit: (payload: {
    content: string;
    author: string;
    kind: AnswerKind;
    color: string;
  }) => Promise<boolean>;
  onSwitchToBoard: () => void;
}

const MAX_LENGTH = 280;

export function MobileJoinView({
  theme,
  question,
  answerCount,
  onSubmit,
  onSwitchToBoard,
}: MobileJoinViewProps) {
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState(() => loadSavedNickname());
  const [kind, setKind] = useState<AnswerKind>('answer');
  const [selectedColor, setSelectedColor] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [justSentCount, setJustSentCount] = useState(0);

  const meta = getThemeMeta(theme);

  const handleAuthorChange = (val: string) => {
    const next = val.slice(0, 20);
    setAuthor(next);
    saveNickname(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || submitting || !question?.isOpen) return;
    setSubmitting(true);
    try {
      const ok = await onSubmit({
        content: trimmed,
        author: author.trim(),
        kind: question.allowQuestionTag ? kind : 'answer',
        color: selectedColor,
      });
      if (ok) {
        setContent('');
        setJustSentCount((n) => n + 1);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-dvh w-full flex flex-col items-center justify-center px-4 py-6 sm:p-6"
      style={{
        background: meta.previewBg,
        paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
      }}
    >
      <div className="w-full max-w-md space-y-4">
        {/* Top Question Card */}
        <div className="rounded-3xl bg-white/94 p-6 text-slate-900 shadow-2xl backdrop-blur-xl border border-white/60">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              <span>{meta.arrivalEmoji}</span>
              <span>실시간 참여 중</span>
            </span>
            <span className="text-xs font-medium text-slate-400">
              현재 {answerCount}개 등록됨
            </span>
          </div>

          <h1 className="mt-4 font-soft text-xl sm:text-2xl font-bold leading-snug text-slate-900 break-keep">
            {question?.title || '질문을 불러오는 중...'}
          </h1>

          {question?.subtitle && (
            <p className="mt-2 text-sm text-slate-500">{question.subtitle}</p>
          )}
        </div>

        {/* Submission Form Card */}
        <div className="rounded-3xl bg-white/96 p-5 sm:p-6 text-slate-900 shadow-2xl backdrop-blur-xl border border-white/60">
          {!question?.isOpen ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-2xl">🔒</p>
              <p className="text-base font-bold text-slate-800">
                응답이 잠시 마감되었어요
              </p>
              <p className="text-xs text-slate-500">
                실시간 보드에서 다른 분들의 이야기를 구경해보세요.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Kind Toggle (Answer vs Question) */}
              {question.allowQuestionTag && (
                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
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
                  placeholder="닉네임 (비워두면 익명으로 올라가요)"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                />
              </div>

              {/* Message Textarea */}
              <div>
                <textarea
                  rows={4}
                  value={content}
                  maxLength={MAX_LENGTH}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={
                    kind === 'question'
                      ? '궁금한 점을 편하게 질문해보세요!'
                      : meta.placeholder
                  }
                  className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-[15px] leading-relaxed text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedColor('')}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 cursor-pointer ${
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
                        className={`h-4.5 w-4.5 rounded-full border transition cursor-pointer ${
                          selectedColor === sw.token
                            ? 'scale-125 ring-2 ring-sky-400 border-white'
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
                <span>{submitting ? '보드에 올리는 중...' : '화면에 바로 올리기'}</span>
                <SendHorizontal className="h-4 w-4" />
              </button>

              {justSentCount > 0 && (
                <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 animate-card-rise">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    방금 보드에 올라갔어요! ({justSentCount}개 등록 완료) 또 적으셔도 돼요 ✨
                  </span>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Switch to Full Live Board */}
        <button
          type="button"
          onClick={onSwitchToBoard}
          className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-white/85 py-3 text-xs font-bold text-slate-800 shadow-lg backdrop-blur-md hover:bg-white transition cursor-pointer"
        >
          <span>실시간 전체 보드 구경하기</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
