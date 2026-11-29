import type { Answer, SortMode } from './types';

export function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function getDeterministicTilt(id: string, maxDeg = 3.2): number {
  const h = hashString(id);
  const normalized = (h % 1000) / 1000;
  return Number(((normalized * 2 - 1) * maxDeg).toFixed(2));
}

export function resolveColorIndex(answer: Pick<Answer, 'id' | 'color'>, count: number): number {
  if (answer.color !== '' && /^[0-5]$/.test(answer.color)) {
    return Number(answer.color) % count;
  }
  return hashString(answer.id) % count;
}

export function getFloatTiming(id: string): { duration: string; delay: string } {
  const h = hashString(id);
  const dur = 4.6 + (h % 26) / 10;
  const delay = -(((h >> 4) % 50) / 10);
  return {
    duration: `${dur.toFixed(1)}s`,
    delay: `${delay.toFixed(1)}s`,
  };
}

export function sortAnswers(answers: Answer[], mode: SortMode): Answer[] {
  return [...answers].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    if (mode === 'oldest') return a.createdAt - b.createdAt;
    if (mode === 'popular') {
      if (b.likes !== a.likes) return b.likes - a.likes;
      return b.createdAt - a.createdAt;
    }
    return b.createdAt - a.createdAt;
  });
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 15) return '방금';
  if (diffSec < 60) return `${diffSec}초 전`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}시간 전`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}일 전`;
  return new Date(timestamp).toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  });
}

const LIKED_STORAGE_KEY = 'ask_board_liked_ids_v1';
const NICKNAME_STORAGE_KEY = 'ask_board_nickname_v1';
const CLIENT_ID_STORAGE_KEY = 'ask_board_client_id_v1';

export function loadLikedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(LIKED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((x): x is string => typeof x === 'string'));
    }
  } catch {
    // ignore
  }
  return new Set();
}

export function saveLikedIds(ids: Set<string>): void {
  try {
    localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(Array.from(ids).slice(-500)));
  } catch {
    // ignore
  }
}

export function loadSavedNickname(): string {
  try {
    return localStorage.getItem(NICKNAME_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveNickname(name: string): void {
  try {
    localStorage.setItem(NICKNAME_STORAGE_KEY, name.trim().slice(0, 20));
  } catch {
    // ignore
  }
}

export function getOrCreateClientId(): string {
  try {
    const existing = sessionStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing) return existing;
    const next =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `c_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(CLIENT_ID_STORAGE_KEY, next);
    return next;
  } catch {
    return `c_${Date.now()}`;
  }
}
