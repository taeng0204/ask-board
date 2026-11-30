import {
  Lock,
  LockOpen,
  MessageSquare,
  Monitor,
  QrCode,
  SlidersHorizontal,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ThemeId } from '../lib/types';
import { getThemeMeta } from '../themes';

interface TopRightControlsProps {
  theme: ThemeId;
  answerCount: number;
  viewers: number;
  connected: boolean;
  isAdmin: boolean;
  presentationMode: boolean;
  showQr: boolean;
  soundEnabled: boolean;
  onClickLock: () => void;
  onTogglePresentation: () => void;
  onToggleQr: () => void;
  onToggleSound: () => void;
}

export function TopRightControls({
  theme,
  answerCount,
  viewers,
  connected,
  isAdmin,
  presentationMode,
  showQr,
  soundEnabled,
  onClickLock,
  onTogglePresentation,
  onToggleQr,
  onToggleSound,
}: TopRightControlsProps) {
  const { isDark } = getThemeMeta(theme);

  const pillSurface = isDark
    ? 'bg-black/30 text-white/80 border-white/15 backdrop-blur-md'
    : 'bg-white/78 text-slate-700 border-slate-900/10 backdrop-blur-md shadow-xs';

  const subtleLockSurface = isDark
    ? 'bg-black/25 text-white/50 hover:text-white hover:bg-black/45 border-white/12'
    : 'bg-white/62 text-slate-500/75 hover:text-slate-900 hover:bg-white/95 border-slate-900/10 shadow-2xs';

  const unlockedSurface = isDark
    ? 'bg-amber-400/20 text-amber-200 hover:bg-amber-400/30 border-amber-300/35'
    : 'bg-slate-900 text-white hover:bg-slate-800 border-slate-900 shadow-sm';

  return (
    <header
      className="absolute top-3 right-3 sm:fixed sm:top-5 sm:right-5 z-40 flex items-center gap-1.5 sm:gap-2"
      style={{ top: 'max(0.75rem, env(safe-area-inset-top))' }}
    >
      {/* Subtle live status & response count */}
      <div
        className={`flex items-center gap-2 sm:gap-2.5 rounded-full border px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors ${pillSurface}`}
        title={connected ? '실시간 연결됨' : '연결 재시도 중...'}
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${
              connected
                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]'
                : 'bg-amber-400 animate-pulse'
            }`}
          />
          <Users className="h-3.5 w-3.5 opacity-70" />
          <span>{Math.max(1, viewers)}</span>
        </span>
        <span className="h-3 w-px bg-current opacity-20" />
        <span className="inline-flex items-center gap-1">
          <MessageSquare className="h-3.5 w-3.5 opacity-70" />
          <span>{answerCount}</span>
        </span>
      </div>

      {/* Quick admin controls only shown after unlocking */}
      {isAdmin && (
        <>
          <button
            type="button"
            onClick={onToggleQr}
            title={showQr ? '화면 QR 숨기기' : '화면에 QR 코드 띄우기'}
            className={`hidden sm:flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all cursor-pointer ${
              showQr
                ? 'bg-sky-500 text-white border-sky-400 shadow-sm'
                : pillSurface + ' hover:scale-105'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? '도착 효과음 끄기' : '도착 효과음 켜기'}
            className={`hidden sm:flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all cursor-pointer ${
              pillSurface + ' hover:scale-105'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 opacity-55" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePresentation}
            title={
              presentationMode
                ? '발표 모드 끄기 (입력창 표시)'
                : '발표 화면 모드 (입력창 숨김)'
            }
            className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all cursor-pointer ${
              presentationMode
                ? 'bg-emerald-500 text-white border-emerald-400 shadow-sm'
                : pillSurface + ' hover:scale-105'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
          </button>
        </>
      )}

      {/* Small top-right lock icon */}
      <button
        type="button"
        onClick={onClickLock}
        aria-label={isAdmin ? '관리자 패널 열기' : '관리자 잠금 해제'}
        title={isAdmin ? '관리자 설정 열기' : '관리자 잠금 해제'}
        className={`flex items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 cursor-pointer active:scale-95 ${
          isAdmin
            ? `h-8 gap-1.5 px-2.5 text-xs font-medium ${unlockedSurface}`
            : `h-8 w-8 opacity-65 hover:opacity-100 ${subtleLockSurface}`
        }`}
      >
        {isAdmin ? (
          <>
            <LockOpen className="h-3.5 w-3.5" />
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </>
        ) : (
          <Lock className="h-3.5 w-3.5" />
        )}
      </button>
    </header>
  );
}
