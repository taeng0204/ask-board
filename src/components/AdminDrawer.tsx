import {
  Check,
  Copy,
  Database,
  Download,
  KeyRound,
  Lock,
  Maximize2,
  MessageSquarePlus,
  Monitor,
  Palette,
  Pin,
  QrCode,
  Shield,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type {
  Answer,
  BoardSettings,
  CardScale,
  Question,
  SortMode,
  ThemeId,
} from '../lib/types';
import { THEMES } from '../themes';

interface AdminDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: BoardSettings;
  activeQuestion: Question | null;
  answers: Answer[];
  storageMode: 'redis' | 'postgres' | 'file';
  shareUrl: string;
  onShareUrlChange: (url: string) => void;
  onSettingsUpdated: (next: BoardSettings) => void;
  onDeleteAnswer: (id: string) => void;
  onTogglePinAnswer: (answer: Answer) => void;
  onSpotlightAnswer: (id: string) => void;
  onLoggedOut: () => void;
  onToast: (message: string) => void;
}

type AdminTab = 'questions' | 'themes' | 'share' | 'security';

export function AdminDrawer({
  open,
  onClose,
  settings,
  activeQuestion,
  answers,
  storageMode,
  shareUrl,
  onShareUrlChange,
  onSettingsUpdated,
  onDeleteAnswer,
  onTogglePinAnswer,
  onSpotlightAnswer,
  onLoggedOut,
  onToast,
}: AdminDrawerProps) {
  const answerCount = answers.length;
  const [tab, setTab] = useState<AdminTab>('questions');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [creatingQ, setCreatingQ] = useState(false);

  const [qrPreview, setQrPreview] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const joinUrl = shareUrl
    ? shareUrl.includes('?')
      ? `${shareUrl}&join=1`
      : `${shareUrl}?join=1`
    : '';

  const fetchQuestions = async () => {
    setLoadingQuestions(true);
    try {
      const res = await api.listQuestions();
      setQuestions(res.questions);
    } catch (err) {
      onToast(err instanceof Error ? err.message : '질문 목록을 불러오지 못했어요.');
    } finally {
      setLoadingQuestions(false);
    }
  };

  useEffect(() => {
    if (open) {
      void fetchQuestions();
    }
  }, [open, activeQuestion?.id, answerCount]);

  useEffect(() => {
    setEditTitle(activeQuestion?.title || '');
    setEditSubtitle(activeQuestion?.subtitle || '');
  }, [activeQuestion?.id, activeQuestion?.title, activeQuestion?.subtitle]);

  useEffect(() => {
    if (!open || tab !== 'share' || !joinUrl) return;
    let cancelled = false;
    QRCode.toDataURL(joinUrl, {
      width: 360,
      margin: 4,
      errorCorrectionLevel: 'M',
      color: { dark: '#000000', light: '#ffffff' },
    })
      .then((res) => {
        if (!cancelled) setQrPreview(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, tab, joinUrl]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const patchSettings = async (patch: Partial<BoardSettings>, toastMsg?: string) => {
    try {
      const updated = await api.updateSettings(patch);
      onSettingsUpdated(updated);
      if (toastMsg) onToast(toastMsg);
    } catch (err) {
      onToast(err instanceof Error ? err.message : '설정을 변경하지 못했어요.');
    }
  };

  const handleSaveCurrentQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !editTitle.trim() || savingEdit) return;
    setSavingEdit(true);
    try {
      await api.updateQuestion(activeQuestion.id, {
        title: editTitle.trim(),
        subtitle: editSubtitle.trim(),
      });
      await fetchQuestions();
      onToast('현재 질문이 실시간으로 반영되었어요.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : '질문 수정 실패');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleOpen = async () => {
    if (!activeQuestion) return;
    try {
      await api.updateQuestion(activeQuestion.id, {
        isOpen: !activeQuestion.isOpen,
      });
      await fetchQuestions();
      onToast(
        !activeQuestion.isOpen ? '응답을 다시 받기 시작했어요.' : '응답을 마감했어요.'
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : '상태 변경 실패');
    }
  };

  const handleCreateQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || creatingQ) return;
    setCreatingQ(true);
    try {
      await api.createQuestion({
        title: newTitle.trim(),
        subtitle: newSubtitle.trim(),
        allowQuestionTag: true,
        activate: true,
      });
      setNewTitle('');
      setNewSubtitle('');
      await fetchQuestions();
      onToast('새 질문을 만들고 보드에 바로 띄웠어요!');
    } catch (err) {
      onToast(err instanceof Error ? err.message : '질문 생성 실패');
    } finally {
      setCreatingQ(false);
    }
  };

  const handleDeleteQuestion = async (q: Question) => {
    if (!window.confirm(`"${q.title}" 질문과 모든 답변을 삭제할까요?`)) return;
    try {
      await api.deleteQuestion(q.id);
      await fetchQuestions();
      onToast('질문을 삭제했어요.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : '질문 삭제 실패');
    }
  };

  const handleClearAnswers = async () => {
    if (!activeQuestion) return;
    if (
      !window.confirm(
        `현재 질문의 답변 ${answerCount}개를 모두 비울까요? 되돌릴 수 없어요.`
      )
    ) {
      return;
    }
    try {
      await api.clearAnswers(activeQuestion.id);
      await fetchQuestions();
      onToast('모든 답변을 깨끗이 비웠어요.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : '답변 비우기 실패');
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopiedUrl(true);
      onToast('QR 참여 링크가 복사되었어요!');
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      onToast('링크 복사에 실패했어요.');
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPw.length < 4) {
      onToast('새 비밀번호는 4자 이상이어야 해요.');
      return;
    }
    if (newPw !== confirmPw) {
      onToast('새 비밀번호 확인이 일치하지 않아요.');
      return;
    }
    setChangingPw(true);
    try {
      await api.changePassword(currentPw, newPw);
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      onToast('관리자 비밀번호가 변경되었어요!');
    } catch (err) {
      onToast(err instanceof Error ? err.message : '비밀번호 변경 실패');
    } finally {
      setChangingPw(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.adminLogout();
      onLoggedOut();
    } catch {
      onLoggedOut();
    }
  };

  const tabs: { id: AdminTab; label: string; icon: typeof Palette }[] = [
    { id: 'questions', label: '질문', icon: MessageSquarePlus },
    { id: 'themes', label: '테마', icon: Palette },
    { id: 'share', label: '공유/QR', icon: QrCode },
    { id: 'security', label: '보안', icon: Shield },
  ];

  const storageLabel =
    storageMode === 'redis'
      ? 'Upstash Redis (실시간 클라우드 저장)'
      : storageMode === 'postgres'
        ? 'Neon Postgres (실시간 클라우드 저장)'
        : '로컬 파일 저장';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="flex-1 bg-slate-950/30 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <aside className="relative flex h-full w-full max-w-md flex-col bg-white text-slate-900 shadow-2xl border-l border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">관리자 컨트롤</h2>
              <p className="text-[11px] text-slate-500">
                질문·테마·QR 변경이 모든 화면에 실시간 반영돼요
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="패널 닫기"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-4 gap-1 border-b border-slate-100 bg-slate-50/80 p-1.5">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {tab === 'questions' && (
            <>
              {activeQuestion && (
                <section className="rounded-2xl border border-slate-200/85 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      현재 진행 중인 질문
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleOpen}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        activeQuestion.isOpen
                          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                          : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                      }`}
                    >
                      {activeQuestion.isOpen ? '● 응답 받는 중' : '● 응답 마감됨'}
                    </button>
                  </div>

                  <form onSubmit={handleSaveCurrentQuestion} className="space-y-2.5">
                    <input
                      type="text"
                      value={editTitle}
                      maxLength={160}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="질문 제목"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-slate-900"
                    />
                    <input
                      type="text"
                      value={editSubtitle}
                      maxLength={140}
                      onChange={(e) => setEditSubtitle(e.target.value)}
                      placeholder="보조 안내 문구 (선택)"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-slate-900"
                    />
                    <div className="flex items-center gap-2 pt-0.5">
                      <button
                        type="submit"
                        disabled={savingEdit || !editTitle.trim()}
                        className="flex-1 rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                      >
                        {savingEdit ? '저장 중...' : '질문 수정 반영'}
                      </button>
                      <button
                        type="button"
                        onClick={handleClearAnswers}
                        disabled={answerCount === 0}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>응답 비우기</span>
                      </button>
                    </div>
                  </form>

                  <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
                    <span className="text-[11px] font-medium text-slate-500">
                      답변 {answerCount}개 내보내기
                    </span>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={api.getExportUrl(activeQuestion.id, 'csv')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Download className="h-3 w-3" />
                        CSV
                      </a>
                      <a
                        href={api.getExportUrl(activeQuestion.id, 'json')}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Download className="h-3 w-3" />
                        JSON
                      </a>
                    </div>
                  </div>
                </section>
              )}

              <section className="space-y-2.5">
                <h3 className="text-xs font-bold text-slate-800">새 질문 만들기</h3>
                <form onSubmit={handleCreateQuestion} className="space-y-2">
                  <input
                    type="text"
                    value={newTitle}
                    maxLength={160}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="예: 오늘 모임에서 가장 기대되는 점은?"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-900 focus:bg-white"
                  />
                  <input
                    type="text"
                    value={newSubtitle}
                    maxLength={140}
                    onChange={(e) => setNewSubtitle(e.target.value)}
                    placeholder="보조 안내 문구 (선택)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none focus:border-slate-900 focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={creatingQ || !newTitle.trim()}
                    className="w-full rounded-xl border border-slate-900 bg-white py-2 text-xs font-semibold text-slate-900 hover:bg-slate-900 hover:text-white transition disabled:opacity-40 cursor-pointer"
                  >
                    + 새 질문 만들고 바로 화면에 띄우기
                  </button>
                </form>
              </section>

              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800">
                    질문 목록 ({questions.length})
                  </h3>
                  {loadingQuestions && (
                    <span className="text-[11px] text-slate-400">불러오는 중...</span>
                  )}
                </div>

                <div className="space-y-2">
                  {questions.map((q) => {
                    const isActive = q.id === settings.activeQuestionId;
                    return (
                      <div
                        key={q.id}
                        className={`flex items-start justify-between gap-2 rounded-xl border p-3 transition ${
                          isActive
                            ? 'border-slate-900 bg-slate-900/[0.03] ring-1 ring-slate-900/10'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (!isActive) {
                              void patchSettings(
                                { activeQuestionId: q.id },
                                '화면에 표시할 질문을 전환했어요!'
                              );
                            }
                          }}
                          className="flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5">
                            {isActive && (
                              <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                LIVE
                              </span>
                            )}
                            <span className="text-xs font-semibold text-slate-800 line-clamp-2">
                              {q.title}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-slate-400">
                            응답 {q.answerCount ?? 0}개 ·{' '}
                            {q.isOpen ? '진행 중' : '마감됨'}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q)}
                          title="질문 삭제"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Individual Submitted Answers / Questions Moderation */}
              <section className="space-y-2.5 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800">
                    올라온 답변·질문 개별 관리 ({answers.length})
                  </h3>
                  <span className="text-[11px] text-slate-400">관리자 전용 삭제</span>
                </div>

                {answers.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-400">
                    아직 올라온 글이 없어요.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                    {answers.map((ans) => (
                      <div
                        key={ans.id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                            <span className="font-semibold text-slate-700">
                              {ans.author || '익명'}
                            </span>
                            {ans.kind === 'question' && (
                              <span className="rounded bg-sky-100 px-1.5 py-0.2 text-[10px] font-semibold text-sky-700">
                                질문
                              </span>
                            )}
                            {ans.isPinned && (
                              <span className="rounded bg-amber-100 px-1.5 py-0.2 text-[10px] font-semibold text-amber-800">
                                고정
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-800 break-words line-clamp-2">
                            {ans.content}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              onSpotlightAnswer(ans.id);
                              onClose();
                            }}
                            title="크게 확대 공유"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800 cursor-pointer"
                          >
                            <Maximize2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onTogglePinAnswer(ans)}
                            title={ans.isPinned ? '고정 해제' : '고정'}
                            className={`rounded-lg p-1.5 cursor-pointer ${
                              ans.isPinned
                                ? 'text-amber-600 bg-amber-100/70'
                                : 'text-slate-400 hover:bg-slate-200/70 hover:text-slate-800'
                            }`}
                          >
                            <Pin className={`h-3.5 w-3.5 ${ans.isPinned ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAnswer(ans.id)}
                            title="개별 삭제"
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-100 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {tab === 'themes' && (
            <>
              <section className="space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-800">
                    감성 보드 테마 ({THEMES.length}종)
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    선택하는 즉시 접속한 모든 화면과 도착 이펙트가 전환돼요
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {THEMES.map((t) => {
                    const selected = settings.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          void patchSettings(
                            { theme: t.id as ThemeId },
                            `"${t.name}" 테마로 바꿨어요!`
                          )
                        }
                        className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition cursor-pointer ${
                          selected
                            ? 'border-slate-900 ring-2 ring-slate-900/15 shadow-sm'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className="relative h-20 w-full p-3 flex flex-col justify-between"
                          style={{ background: t.previewBg }}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className="h-2 w-12 rounded-full opacity-90"
                              style={{ backgroundColor: t.previewAccent }}
                            />
                            {selected && (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white shadow">
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <div className="flex gap-1.5">
                            {t.swatches.slice(0, 4).map((s) => (
                              <span
                                key={s.token}
                                className="h-3.5 w-6 rounded-sm shadow-2xs border border-black/10"
                                style={{ backgroundColor: s.dotColor }}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="p-2.5 bg-white">
                          <p className="text-xs font-bold text-slate-900">{t.name}</p>
                          <p className="mt-0.5 text-[10px] leading-snug text-slate-500">
                            {t.shortDesc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-4 border-t border-slate-100 pt-5">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    답변 정렬 순서
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'newest', label: '최신순' },
                        { id: 'oldest', label: '오래된순' },
                        { id: 'popular', label: '공감순' },
                      ] as { id: SortMode; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => void patchSettings({ sortMode: opt.id })}
                        className={`rounded-xl border py-2 text-xs font-semibold transition cursor-pointer ${
                          settings.sortMode === opt.id
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    글자 / 카드 크기
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'normal', label: '기본 보기' },
                        { id: 'large', label: '크게 (발표/스크린용)' },
                      ] as { id: CardScale; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => void patchSettings({ cardScale: opt.id })}
                        className={`rounded-xl border py-2 text-xs font-semibold transition cursor-pointer ${
                          settings.cardScale === opt.id
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-3.5">
                  <div className="flex items-center gap-2.5">
                    <Volume2 className="h-4 w-4 text-slate-600" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">도착 차임 효과음</p>
                      <p className="text-[11px] text-slate-500">
                        새 글이 올라올 때 은은한 테마 알림음을 울려요
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.soundEnabled}
                    onClick={() =>
                      void patchSettings({ soundEnabled: !settings.soundEnabled })
                    }
                    className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                      settings.soundEnabled ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        settings.soundEnabled ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-3.5">
                  <div className="flex items-center gap-2.5">
                    <Monitor className="h-4 w-4 text-slate-600" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">발표 화면 모드</p>
                      <p className="text-[11px] text-slate-500">
                        하단 입력창을 숨겨 대형 스크린을 깔끔하게 유지해요
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.presentationMode}
                    onClick={() =>
                      void patchSettings({
                        presentationMode: !settings.presentationMode,
                      })
                    }
                    className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                      settings.presentationMode ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        settings.presentationMode ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>
              </section>
            </>
          )}

          {tab === 'share' && (
            <section className="space-y-5">
              <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-center">
                {qrPreview ? (
                  <img
                    src={qrPreview}
                    alt="참여 QR 코드"
                    className="h-52 w-52 rounded-xl bg-white p-1.5 shadow-sm"
                    style={{ imageRendering: 'pixelated' }}
                  />
                ) : (
                  <div className="h-52 w-52 animate-pulse rounded-xl bg-slate-200" />
                )}
                <p className="mt-3 text-xs font-bold text-slate-800">
                  스캔하면 모바일 전용 참여 화면으로 바로 열려요
                </p>
                <p className="mt-1.5 max-w-full break-all rounded-lg bg-white px-2.5 py-1 text-[11px] font-mono text-slate-600 border border-slate-200/80">
                  {joinUrl}
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  보드 기본 URL 주소
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={shareUrl}
                    onChange={(e) => onShareUrlChange(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-slate-900 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    {copiedUrl ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedUrl ? '복사됨' : 'QR링크 복사'}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-3.5">
                <div className="flex items-center gap-2.5">
                  <QrCode className="h-4 w-4 text-slate-600" />
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      보드 화면에 QR 띄우기
                    </p>
                    <p className="text-[11px] text-slate-500">
                      왼쪽 아래에 고정 표시되며 클릭 시 전체 확대돼요
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.showQr}
                  onClick={() => void patchSettings({ showQr: !settings.showQr })}
                  className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                    settings.showQr ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      settings.showQr ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>
            </section>
          )}

          {tab === 'security' && (
            <section className="space-y-6">
              <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
                <Database className="h-4 w-4 text-slate-600 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800">저장소 상태</p>
                  <p className="text-[11px] text-slate-500">{storageLabel}</p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-3">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-slate-700" />
                  <h3 className="text-xs font-bold text-slate-800">
                    관리자 비밀번호 변경
                  </h3>
                </div>

                <input
                  type="password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  placeholder="현재 비밀번호"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-slate-900 focus:bg-white"
                />
                <input
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="새 비밀번호 (4자 이상)"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-slate-900 focus:bg-white"
                />
                <input
                  type="password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder="새 비밀번호 다시 입력"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-slate-900 focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={changingPw || !currentPw || !newPw || !confirmPw}
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-45 cursor-pointer"
                >
                  {changingPw ? '변경 중...' : '비밀번호 변경하기'}
                </button>
              </form>

              <div className="border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>관리자 잠그기 (로그아웃)</span>
                </button>
              </div>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
