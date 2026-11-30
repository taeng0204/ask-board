import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminDrawer } from './components/AdminDrawer';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AnswerInputBar } from './components/AnswerInputBar';
import {
  ArrivalEffectsLayer,
  type ArrivalBurst,
} from './components/ArrivalEffectsLayer';
import { BoardCanvas } from './components/BoardCanvas';
import { CloseUpModal } from './components/CloseUpModal';
import { TopRightControls } from './components/LockButton';
import { MobileComposerSheet } from './components/MobileComposerSheet';
import { MobileJoinView } from './components/MobileJoinView';
import { QrOverlay } from './components/QrOverlay';
import { api } from './lib/api';
import { playArrivalChime } from './lib/sound';
import type { Answer, AnswerKind, BoardSettings, Question } from './lib/types';
import {
  getOrCreateClientId,
  loadLikedIds,
  saveLikedIds,
  sortAnswers,
} from './lib/utils';

const DEFAULT_SETTINGS: BoardSettings = {
  theme: 'chalkboard',
  activeQuestionId: '',
  sortMode: 'newest',
  presentationMode: false,
  showQr: false,
  cardScale: 'normal',
  soundEnabled: true,
  spotlightAnswerId: null,
};

export function App() {
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [realtimeMode, setRealtimeMode] = useState<'sse' | 'poll'>('poll');
  const [storageMode, setStorageMode] = useState<'redis' | 'postgres' | 'file'>('file');

  const [settings, setSettings] = useState<BoardSettings>(DEFAULT_SETTINGS);
  const [question, setQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [viewers, setViewers] = useState(1);
  const [isAdmin, setIsAdmin] = useState(false);

  const [joinMode, setJoinMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('join') === '1';
  });

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [localCloseUpId, setLocalCloseUpId] = useState<string | null>(null);

  const [shareUrl, setShareUrl] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin + window.location.pathname : ''
  );

  const [likedIds, setLikedIds] = useState<Set<string>>(() => loadLikedIds());
  const [freshIds, setFreshIds] = useState<Set<string>>(() => new Set());
  const [arrivalBurst, setArrivalBurst] = useState<ArrivalBurst | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const clientIdRef = useRef<string>(getOrCreateClientId());
  const versionRef = useRef<number>(0);
  const knownAnswerIdsRef = useRef<Set<string>>(new Set());
  const activeQuestionIdRef = useRef<string>('');
  const settingsRef = useRef<BoardSettings>(DEFAULT_SETTINGS);
  const toastTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  settingsRef.current = settings;

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const triggerArrivalCelebration = useCallback((newAns: Answer) => {
    setFreshIds((prev) => {
      const next = new Set(prev);
      next.add(newAns.id);
      return next;
    });
    window.setTimeout(() => {
      setFreshIds((prev) => {
        if (!prev.has(newAns.id)) return prev;
        const next = new Set(prev);
        next.delete(newAns.id);
        return next;
      });
    }, 6000);

    setArrivalBurst({
      id: Date.now() + Math.random(),
      author: newAns.author,
      kind: newAns.kind,
      preview: newAns.content,
    });
    if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
    burstTimerRef.current = window.setTimeout(() => setArrivalBurst(null), 3200);

    if (settingsRef.current.soundEnabled) {
      playArrivalChime(settingsRef.current.theme);
    }
  }, []);

  const applyFullState = useCallback(
    (
      data: {
        version?: number;
        settings: BoardSettings;
        question: Question | null;
        answers: Answer[];
        viewers?: number;
        isAdmin?: boolean;
        realtimeMode?: 'sse' | 'poll';
        storageMode?: 'redis' | 'postgres' | 'file';
      },
      detectArrivals: boolean
    ) => {
      const prevQuestionId = activeQuestionIdRef.current;
      const nextQuestionId = data.question?.id || '';

      if (detectArrivals && prevQuestionId && prevQuestionId === nextQuestionId) {
        const brandNew = data.answers.filter(
          (a) => !knownAnswerIdsRef.current.has(a.id)
        );
        if (brandNew.length > 0) {
          // Celebrate the newest arrived answer
          const latest = [...brandNew].sort((a, b) => b.createdAt - a.createdAt)[0];
          triggerArrivalCelebration(latest);
        }
      }

      activeQuestionIdRef.current = nextQuestionId;
      knownAnswerIdsRef.current = new Set(data.answers.map((a) => a.id));
      if (typeof data.version === 'number') versionRef.current = data.version;

      setSettings(data.settings);
      setQuestion(data.question);
      setAnswers(data.answers);
      if (typeof data.viewers === 'number') setViewers(data.viewers);
      if (typeof data.isAdmin === 'boolean') setIsAdmin(data.isAdmin);
      if (data.realtimeMode) setRealtimeMode(data.realtimeMode);
      if (data.storageMode) setStorageMode(data.storageMode);
      setConnected(true);
    },
    [triggerArrivalCelebration]
  );

  // Initial state load
  useEffect(() => {
    let active = true;
    api
      .getState(clientIdRef.current)
      .then((state) => {
        if (!active) return;
        applyFullState(state, false);
      })
      .catch(() => {
        if (active) showToast('서버에 연결하지 못했어요. 잠시 후 다시 시도해주세요.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyFullState, showToast]);

  // Realtime sync: SSE on long-lived Bun server, smart fast version-polling on Vercel
  useEffect(() => {
    if (loading) return;

    if (realtimeMode === 'sse') {
      const es = new EventSource('/api/events');

      es.onopen = () => setConnected(true);
      es.onerror = () => setConnected(false);

      es.addEventListener('state', (evt) => {
        try {
          const data = JSON.parse((evt as MessageEvent).data);
          applyFullState(data, false);
        } catch {
          // ignore
        }
      });

      es.addEventListener('answer:created', (evt) => {
        try {
          const ans = JSON.parse((evt as MessageEvent).data) as Answer;
          const isNew = !knownAnswerIdsRef.current.has(ans.id);
          knownAnswerIdsRef.current.add(ans.id);
          setAnswers((prev) =>
            prev.some((item) => item.id === ans.id) ? prev : [ans, ...prev]
          );
          if (isNew) triggerArrivalCelebration(ans);
        } catch {
          // ignore
        }
      });

      es.addEventListener('answer:updated', (evt) => {
        try {
          const updated = JSON.parse((evt as MessageEvent).data) as Answer;
          setAnswers((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
        } catch {
          // ignore
        }
      });

      es.addEventListener('answer:deleted', (evt) => {
        try {
          const { id } = JSON.parse((evt as MessageEvent).data) as { id: string };
          knownAnswerIdsRef.current.delete(id);
          setAnswers((prev) => prev.filter((item) => item.id !== id));
        } catch {
          // ignore
        }
      });

      es.addEventListener('answers:cleared', (evt) => {
        try {
          const { questionId } = JSON.parse((evt as MessageEvent).data) as {
            questionId: string;
          };
          knownAnswerIdsRef.current.clear();
          setAnswers((prev) => prev.filter((item) => item.questionId !== questionId));
        } catch {
          // ignore
        }
      });

      es.addEventListener('settings:updated', (evt) => {
        try {
          const next = JSON.parse((evt as MessageEvent).data) as BoardSettings;
          setSettings(next);
        } catch {
          // ignore
        }
      });

      es.addEventListener('question:updated', (evt) => {
        try {
          const updated = JSON.parse((evt as MessageEvent).data) as Question;
          setQuestion((prev) => (prev && prev.id === updated.id ? updated : prev));
        } catch {
          // ignore
        }
      });

      es.addEventListener('viewers', (evt) => {
        try {
          const { count } = JSON.parse((evt as MessageEvent).data) as {
            count: number;
          };
          setViewers(count);
        } catch {
          // ignore
        }
      });

      return () => es.close();
    }

    // Serverless-safe fast version polling (1.5s interval, tiny unchanged payload)
    let cancelled = false;
    let inFlight = false;

    const tick = async () => {
      if (cancelled || inFlight || document.hidden) return;
      inFlight = true;
      try {
        const res = await api.pollState(versionRef.current, clientIdRef.current);
        if (cancelled) return;
        setConnected(true);
        if (typeof res.viewers === 'number') setViewers(res.viewers);
        if (!res.unchanged && res.settings && res.answers) {
          applyFullState(
            {
              version: res.version,
              settings: res.settings,
              question: res.question ?? null,
              answers: res.answers,
              viewers: res.viewers,
              isAdmin: res.isAdmin,
            },
            true
          );
        }
      } catch {
        if (!cancelled) setConnected(false);
      } finally {
        inFlight = false;
      }
    };

    const interval = window.setInterval(() => void tick(), 1600);
    const onVisibility = () => {
      if (!document.hidden) void tick();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [loading, realtimeMode, applyFullState, triggerArrivalCelebration]);

  // Dynamic browser tab title
  useEffect(() => {
    if (question?.title) {
      document.title = `${question.title} — Ask Board`;
    } else {
      document.title = 'Ask Board — 익명 실시간 질문 보드';
    }
  }, [question?.title]);

  const sortedAnswers = useMemo(
    () => sortAnswers(answers, settings.sortMode),
    [answers, settings.sortMode]
  );

  // Active close-up card: synced spotlight takes precedence, else locally clicked card
  const activeCloseUpId = settings.spotlightAnswerId || localCloseUpId;
  const activeCloseUpAnswer = useMemo(() => {
    if (!activeCloseUpId) return null;
    return sortedAnswers.find((a) => a.id === activeCloseUpId) || null;
  }, [sortedAnswers, activeCloseUpId]);

  const isSpotlightSynced = Boolean(
    settings.spotlightAnswerId &&
      activeCloseUpAnswer &&
      settings.spotlightAnswerId === activeCloseUpAnswer.id
  );

  const handleSubmitAnswer = useCallback(
    async (payload: {
      content: string;
      author: string;
      kind: AnswerKind;
      color: string;
    }): Promise<boolean> => {
      try {
        const created = await api.submitAnswer(payload);
        const isNew = !knownAnswerIdsRef.current.has(created.id);
        knownAnswerIdsRef.current.add(created.id);
        setAnswers((prev) =>
          prev.some((a) => a.id === created.id) ? prev : [created, ...prev]
        );
        if (isNew && !joinMode) {
          triggerArrivalCelebration(created);
        }
        return true;
      } catch (err) {
        showToast(err instanceof Error ? err.message : '등록에 실패했어요.');
        return false;
      }
    },
    [joinMode, showToast, triggerArrivalCelebration]
  );

  const handleToggleLike = useCallback(
    async (answerId: string) => {
      const alreadyLiked = likedIds.has(answerId);
      const delta: 1 | -1 = alreadyLiked ? -1 : 1;

      const nextSet = new Set(likedIds);
      if (alreadyLiked) nextSet.delete(answerId);
      else nextSet.add(answerId);
      setLikedIds(nextSet);
      saveLikedIds(nextSet);

      setAnswers((prev) =>
        prev.map((a) =>
          a.id === answerId ? { ...a, likes: Math.max(0, a.likes + delta) } : a
        )
      );

      try {
        await api.toggleLike(answerId, delta);
      } catch {
        const revert = new Set(nextSet);
        if (alreadyLiked) revert.add(answerId);
        else revert.delete(answerId);
        setLikedIds(revert);
        saveLikedIds(revert);
      }
    },
    [likedIds]
  );

  const handleAdminError = useCallback(
    (err: unknown, fallbackMsg: string) => {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        setIsAdmin(false);
        setDrawerOpen(false);
        setLoginModalOpen(true);
        showToast('관리자 인증이 만료되었어요. 다시 잠금을 해제해주세요.');
        return;
      }
      showToast(err instanceof Error ? err.message : fallbackMsg);
    },
    [showToast]
  );

  const handleSpotlightSync = useCallback(
    async (answerId: string | null) => {
      try {
        const updated = await api.updateSettings({ spotlightAnswerId: answerId });
        setSettings(updated);
        if (answerId) {
          setLocalCloseUpId(answerId);
          showToast('모든 화면에 이 카드를 크게 띄웠어요!');
        }
      } catch (err) {
        handleAdminError(err, '스포트라이트를 전환하지 못했어요.');
      }
    },
    [handleAdminError, showToast]
  );

  const handleCloseCloseUp = useCallback(() => {
    setLocalCloseUpId(null);
    if (settings.spotlightAnswerId && isAdmin) {
      void api
        .updateSettings({ spotlightAnswerId: null })
        .then(setSettings)
        .catch(() => {});
    }
  }, [settings.spotlightAnswerId, isAdmin]);

  const handleNavigateCloseUp = useCallback(
    (nextId: string) => {
      setLocalCloseUpId(nextId);
      if (settings.spotlightAnswerId && isAdmin) {
        void api
          .updateSettings({ spotlightAnswerId: nextId })
          .then(setSettings)
          .catch(() => {});
      }
    },
    [settings.spotlightAnswerId, isAdmin]
  );

  const handleTogglePin = useCallback(
    async (answer: Answer) => {
      try {
        const updated = await api.pinAnswer(answer.id, !answer.isPinned);
        setAnswers((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        showToast(updated.isPinned ? '답변을 맨 앞에 고정했어요.' : '고정을 해제했어요.');
      } catch (err) {
        handleAdminError(err, '고정 상태를 변경하지 못했어요.');
      }
    },
    [handleAdminError, showToast]
  );

  const handleDeleteAnswer = useCallback(
    async (answerId: string) => {
      try {
        await api.deleteAnswer(answerId);
        knownAnswerIdsRef.current.delete(answerId);
        setAnswers((prev) => prev.filter((item) => item.id !== answerId));
        showToast('답변을 삭제했어요.');
      } catch (err) {
        handleAdminError(err, '답변을 삭제하지 못했어요.');
      }
    },
    [handleAdminError, showToast]
  );

  const handleQuickSettingToggle = useCallback(
    async (patch: Partial<BoardSettings>, msg: string) => {
      try {
        const updated = await api.updateSettings(patch);
        setSettings(updated);
        showToast(msg);
      } catch (err) {
        handleAdminError(err, '설정을 변경하지 못했어요.');
      }
    },
    [handleAdminError, showToast]
  );

  const joinUrl = shareUrl
    ? shareUrl.includes('?')
      ? `${shareUrl}&join=1`
      : `${shareUrl}?join=1`
    : '';

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center chalkboard-surface text-white/80">
        <div className="text-center space-y-2">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-white/25 border-t-amber-200" />
          <p className="font-hand text-xl">보드를 준비하는 중...</p>
        </div>
      </div>
    );
  }

  // Mobile QR-scan focused join screen (`/?join=1`)
  if (joinMode) {
    return (
      <MobileJoinView
        theme={settings.theme}
        question={question}
        answerCount={answers.length}
        onSubmit={handleSubmitAnswer}
        onSwitchToBoard={() => {
          setJoinMode(false);
          const url = new URL(window.location.href);
          url.searchParams.delete('join');
          window.history.replaceState({}, '', url.toString());
        }}
      />
    );
  }

  return (
    <div className="relative min-h-screen w-full">
      {/* Subtle Top-Right Status + Small Lock Icon */}
      <TopRightControls
        theme={settings.theme}
        answerCount={answers.length}
        viewers={viewers}
        connected={connected}
        isAdmin={isAdmin}
        presentationMode={settings.presentationMode}
        showQr={settings.showQr}
        soundEnabled={settings.soundEnabled}
        onClickLock={() => (isAdmin ? setDrawerOpen(true) : setLoginModalOpen(true))}
        onTogglePresentation={() =>
          void handleQuickSettingToggle(
            { presentationMode: !settings.presentationMode },
            !settings.presentationMode
              ? '발표 화면 모드가 켜졌어요.'
              : '발표 화면 모드를 껐어요.'
          )
        }
        onToggleQr={() =>
          void handleQuickSettingToggle(
            { showQr: !settings.showQr },
            !settings.showQr
              ? '화면에 참여 QR 코드를 띄웠어요!'
              : '화면 QR 코드를 숨겼어요.'
          )
        }
        onToggleSound={() =>
          void handleQuickSettingToggle(
            { soundEnabled: !settings.soundEnabled },
            !settings.soundEnabled
              ? '도착 차임 효과음이 켜졌어요 🔔'
              : '도착 차임 효과음을 껐어요 🔇'
          )
        }
      />

      {/* Celebratory Theme-Matched Arrival Effects */}
      <ArrivalEffectsLayer theme={settings.theme} burst={arrivalBurst} />

      {/* Full-Screen Themed Live Board */}
      <BoardCanvas
        question={question}
        answers={sortedAnswers}
        settings={settings}
        isAdmin={isAdmin}
        likedIds={likedIds}
        freshIds={freshIds}
        onOpenCloseUp={(id) => setLocalCloseUpId(id)}
        onToggleLike={handleToggleLike}
        onSpotlight={(id) => void handleSpotlightSync(id)}
        onTogglePin={(ans) => void handleTogglePin(ans)}
        onDeleteAnswer={(id) => void handleDeleteAnswer(id)}
      />

      {/* On-Screen QR Badge for Live Audience */}
      <QrOverlay
        visible={settings.showQr}
        joinUrl={joinUrl}
        isAdmin={isAdmin}
        onClose={() => {
          void api
            .updateSettings({ showQr: false })
            .then(setSettings)
            .catch(() => {});
        }}
      />

      {/* Floating Bottom Composer (Desktop when not in presentation mode) */}
      {!settings.presentationMode && (
        <AnswerInputBar
          theme={settings.theme}
          isOpen={Boolean(question?.isOpen)}
          allowQuestionTag={question?.allowQuestionTag ?? true}
          onSubmit={handleSubmitAnswer}
        />
      )}

      {/* Mobile Floating Pill + Slide-Up Composer (Always accessible on mobile, and for non-admin desktop in presentation mode) */}
      <MobileComposerSheet
        theme={settings.theme}
        isOpen={Boolean(question?.isOpen)}
        allowQuestionTag={question?.allowQuestionTag ?? true}
        questionTitle={question?.title}
        showOnDesktop={settings.presentationMode && !isAdmin}
        onSubmit={handleSubmitAnswer}
      />

      {/* Click-to-Zoom Close-Up & Spotlight Modal */}
      <CloseUpModal
        answer={activeCloseUpAnswer}
        allAnswers={sortedAnswers}
        theme={settings.theme}
        isAdmin={isAdmin}
        isSpotlightSynced={isSpotlightSynced}
        isLiked={
          activeCloseUpAnswer ? likedIds.has(activeCloseUpAnswer.id) : false
        }
        onClose={handleCloseCloseUp}
        onNavigate={handleNavigateCloseUp}
        onToggleLike={handleToggleLike}
        onToggleSpotlightSync={(id) => void handleSpotlightSync(id)}
        onTogglePin={(ans) => void handleTogglePin(ans)}
        onDelete={(id) => void handleDeleteAnswer(id)}
      />

      {/* Password Unlock Modal */}
      <AdminLoginModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSuccess={() => {
          setIsAdmin(true);
          setLoginModalOpen(false);
          setDrawerOpen(true);
          showToast('관리자 잠금이 해제되었어요 🔓');
        }}
      />

      {/* Slide-over Admin Control Drawer */}
      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        settings={settings}
        activeQuestion={question}
        answers={sortedAnswers}
        storageMode={storageMode}
        shareUrl={shareUrl}
        onShareUrlChange={setShareUrl}
        onSettingsUpdated={setSettings}
        onDeleteAnswer={(id) => void handleDeleteAnswer(id)}
        onTogglePinAnswer={(ans) => void handleTogglePin(ans)}
        onSpotlightAnswer={(id) => void handleSpotlightSync(id)}
        onLoggedOut={() => {
          setIsAdmin(false);
          setDrawerOpen(false);
          showToast('관리자 모드를 잠갔어요 🔒');
        }}
        onToast={showToast}
      />

      {/* Subtle Floating Toast */}
      {toast && (
        <div className="pointer-events-none fixed top-16 sm:top-5 left-1/2 z-[60] -translate-x-1/2 max-w-[90vw] animate-card-rise">
          <div className="rounded-full bg-slate-900/92 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md border border-white/10 text-center">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
