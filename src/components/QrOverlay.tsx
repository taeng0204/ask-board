import { Maximize2, Minimize2, X } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

interface QrOverlayProps {
  visible: boolean;
  joinUrl: string;
  isAdmin: boolean;
  onClose?: () => void;
}

export function QrOverlay({ visible, joinUrl, isAdmin, onClose }: QrOverlayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!visible || !joinUrl) return;
    let cancelled = false;
    QRCode.toDataURL(joinUrl, {
      width: 420,
      margin: 4, // ISO 18004 standard 4-module quiet zone for instant camera scan
      errorCorrectionLevel: 'M',
      color: { dark: '#000000', light: '#ffffff' },
    })
      .then((res) => {
        if (!cancelled) setDataUrl(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [visible, joinUrl]);

  if (!visible || !dataUrl) return null;

  const displayUrl = joinUrl.replace(/^https?:\/\//, '');

  if (expanded) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/72 p-6 backdrop-blur-md"
        onClick={() => setExpanded(false)}
      >
        <div
          className="animate-closeup-zoom relative flex flex-col items-center rounded-3xl bg-white p-7 sm:p-9 text-slate-900 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-3 flex w-full items-center justify-between gap-4">
            <span className="text-sm font-bold text-slate-800">참여 QR 코드</span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="QR 축소"
              className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              <Minimize2 className="h-4 w-4" />
            </button>
          </div>

          <div className="bg-white p-2 border border-slate-100 rounded-xl">
            <img
              src={dataUrl}
              alt="참여 QR 코드"
              className="h-72 w-72 sm:h-80 sm:w-80"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>

          <p className="mt-4 text-base sm:text-lg font-bold text-slate-900">
            기본 카메라로 QR을 스캔해 참여하세요!
          </p>
          <p className="mt-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-mono text-slate-600">
            {displayUrl}
          </p>
        </div>
      </div>
    );
  }

  return (
    <aside className="fixed bottom-28 sm:bottom-24 left-5 z-30 hidden sm:flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white p-3.5 text-slate-900 shadow-2xl animate-card-rise">
      {/* Clean header row separated from QR quiet zone */}
      <div className="mb-1.5 flex w-full items-center justify-between gap-2 px-0.5">
        <span className="text-[11px] font-bold text-slate-700">QR 스캔 참여</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            title="QR 크게 확대"
            aria-label="QR 크게 확대"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          {isAdmin && onClose && (
            <button
              type="button"
              onClick={onClose}
              title="QR 숨기기"
              aria-label="QR 숨기기"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setExpanded(true)}
        title="클릭해서 QR 크게 보기"
        className="cursor-pointer bg-white"
      >
        <img
          src={dataUrl}
          alt="참여 QR 코드"
          className="h-44 w-44"
          style={{ imageRendering: 'pixelated' }}
        />
      </button>

      <p
        className="mt-1.5 max-w-[176px] truncate text-[10px] font-mono text-slate-500"
        title={joinUrl}
      >
        {displayUrl}
      </p>
    </aside>
  );
}
