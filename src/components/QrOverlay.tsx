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
      width: 340,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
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

  if (expanded) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-6 backdrop-blur-md"
        onClick={() => setExpanded(false)}
      >
        <div
          className="animate-closeup-zoom relative flex flex-col items-center rounded-3xl bg-white p-8 text-slate-900 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setExpanded(false)}
            aria-label="QR 축소"
            className="absolute top-4 right-4 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <Minimize2 className="h-4 w-4" />
          </button>
          <img
            src={dataUrl}
            alt="참여 QR 코드"
            className="h-72 w-72 sm:h-80 sm:w-80 rounded-2xl"
          />
          <p className="mt-4 text-lg font-bold text-slate-900">
            카메라로 QR을 스캔해 바로 참여하세요!
          </p>
          <p className="mt-1 text-xs text-slate-500">
            익명이나 닉네임으로 질문·답변을 남기면 화면에 실시간으로 올라가요
          </p>
        </div>
      </div>
    );
  }

  return (
    <aside className="fixed bottom-28 sm:bottom-24 left-5 z-30 hidden sm:flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 text-slate-900 shadow-2xl backdrop-blur-md animate-card-rise">
      {isAdmin && onClose && (
        <button
          type="button"
          onClick={onClose}
          title="QR 숨기기"
          className="absolute -top-2.5 -right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white shadow hover:bg-slate-700 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      <button
        type="button"
        onClick={() => setExpanded(true)}
        title="클릭해서 QR 크게 보기"
        className="group relative cursor-pointer"
      >
        <img
          src={dataUrl}
          alt="참여 QR 코드"
          className="h-36 w-36 rounded-lg transition group-hover:opacity-90"
        />
        <span className="absolute right-1.5 bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/80 text-white opacity-0 group-hover:opacity-100 transition">
          <Maximize2 className="h-3 w-3" />
        </span>
      </button>
      <p className="mt-2 text-xs font-bold text-slate-800">QR 스캔해서 바로 참여</p>
      <p className="mt-0.5 max-w-[148px] truncate text-[10px] text-slate-400">
        클릭하면 크게 확대돼요
      </p>
    </aside>
  );
}
