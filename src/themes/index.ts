import type { ThemeId } from '../lib/types';

export interface ThemeSwatch {
  token: string;
  label: string;
  dotColor: string;
}

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  shortDesc: string;
  isDark: boolean;
  previewBg: string;
  previewAccent: string;
  placeholder: string;
  arrivalNoun: string;
  arrivalEmoji: string;
  swatches: ThemeSwatch[];
}

export const THEMES: ThemeMeta[] = [
  {
    id: 'chalkboard',
    name: '아기자기 초록 칠판',
    shortDesc: '분필 글씨로 차곡차곡 적히는 교실 칠판',
    isDark: true,
    previewBg: 'linear-gradient(135deg, #1b4332 0%, #2d6a4f 100%)',
    previewAccent: '#fff3b0',
    placeholder: '칠판에 분필로 답이나 질문을 적어보세요...',
    arrivalNoun: '분필 글씨가 칠판에 적혔어요',
    arrivalEmoji: '✨',
    swatches: [
      { token: '0', label: '하얀 분필', dotColor: '#F8FAF5' },
      { token: '1', label: '노란 분필', dotColor: '#FFF3B0' },
      { token: '2', label: '분홍 분필', dotColor: '#FFD6E0' },
      { token: '3', label: '민트 분필', dotColor: '#C8F7DC' },
      { token: '4', label: '하늘 분필', dotColor: '#BDE0FE' },
      { token: '5', label: '살구 분필', dotColor: '#FFE1C6' },
    ],
  },
  {
    id: 'whiteboard',
    name: '화이트보드 & 포스트잇',
    shortDesc: '형형색색 포스트잇 쪽지가 붙는 화이트보드',
    isDark: false,
    previewBg: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)',
    previewAccent: '#FFF3A1',
    placeholder: '포스트잇에 적어 보드에 붙여보세요...',
    arrivalNoun: '포스트잇이 보드에 붙었어요',
    arrivalEmoji: '📝',
    swatches: [
      { token: '0', label: '레몬 노랑', dotColor: '#FFF3A1' },
      { token: '1', label: '피치 핑크', dotColor: '#FFD3DC' },
      { token: '2', label: '민트 그린', dotColor: '#C6F6E2' },
      { token: '3', label: '스카이 블루', dotColor: '#CEE8FF' },
      { token: '4', label: '살구 오렌지', dotColor: '#FFE2B8' },
      { token: '5', label: '라벤더', dotColor: '#E7D9FF' },
    ],
  },
  {
    id: 'sky',
    name: '뭉게구름 하늘',
    shortDesc: '푸른 하늘 위로 몽글몽글 구름이 모이는 보드',
    isDark: false,
    previewBg: 'linear-gradient(180deg, #49A6F2 0%, #98D7FF 62%, #E8F6FF 100%)',
    previewAccent: '#ffffff',
    placeholder: '하늘에 띄울 작은 구름 한 조각을 적어보세요...',
    arrivalNoun: '구름 한 조각이 떠올랐어요',
    arrivalEmoji: '☁️',
    swatches: [
      { token: '0', label: '순백 구름', dotColor: '#FFFFFF' },
      { token: '1', label: '노을빛 핑크', dotColor: '#FFF0F5' },
      { token: '2', label: '햇살 크림', dotColor: '#FFFBEB' },
      { token: '3', label: '맑은 하늘', dotColor: '#EFF8FF' },
      { token: '4', label: '연보라 구름', dotColor: '#F5F3FF' },
      { token: '5', label: '산들 민트', dotColor: '#ECFDF5' },
    ],
  },
  {
    id: 'starlight',
    name: '별빛 풍등 밤하늘',
    shortDesc: '은하수와 반짝이는 풍등이 떠오르는 밤하늘',
    isDark: true,
    previewBg: 'linear-gradient(180deg, #070B1E 0%, #15204A 65%, #232A5C 100%)',
    previewAccent: '#FDE68A',
    placeholder: '밤하늘에 띄울 풍등에 마음을 적어보세요...',
    arrivalNoun: '풍등이 밤하늘로 떠올랐어요',
    arrivalEmoji: '🏮',
    swatches: [
      { token: '0', label: '따뜻한 호박빛', dotColor: '#FCD34D' },
      { token: '1', label: '로즈 골드', dotColor: '#FDA4AF' },
      { token: '2', label: '달빛 라벤더', dotColor: '#C4B5FD' },
      { token: '3', label: '오로라 민트', dotColor: '#6EE7B7' },
      { token: '4', label: '은하수 블루', dotColor: '#93C5FD' },
      { token: '5', label: '복숭아 등불', dotColor: '#FDBA74' },
    ],
  },
  {
    id: 'sakura',
    name: '벚꽃 흩날리는 봄날',
    shortDesc: '분홍 꽃잎이 살랑이는 감성 엽서 보드',
    isDark: false,
    previewBg: 'linear-gradient(135deg, #FFE4EC 0%, #FFF5F7 55%, #FFF2E2 100%)',
    previewAccent: '#F472B6',
    placeholder: '봄바람에 실어 보낼 한 줄을 적어보세요...',
    arrivalNoun: '봄바람 쪽지가 날아왔어요',
    arrivalEmoji: '🌸',
    swatches: [
      { token: '0', label: '벚꽃 핑크', dotColor: '#FFE8F0' },
      { token: '1', label: '크림 엽서', dotColor: '#FFFDF8' },
      { token: '2', label: '복숭아빛', dotColor: '#FFEDE2' },
      { token: '3', label: '라일락', dotColor: '#F3EBFF' },
      { token: '4', label: '새싹 민트', dotColor: '#EBFAF2' },
      { token: '5', label: '햇살 버터', dotColor: '#FFF9DF' },
    ],
  },
  {
    id: 'corkboard',
    name: '코르크 보드 메모',
    shortDesc: '압정과 전구, 마스킹 테이프의 아늑한 게시판',
    isDark: false,
    previewBg: 'linear-gradient(135deg, #c9945d 0%, #a9703c 100%)',
    previewAccent: '#FEF7E7',
    placeholder: '메모지에 적어 코르크 보드에 꽂아보세요...',
    arrivalNoun: '메모가 보드에 꽂혔어요',
    arrivalEmoji: '📌',
    swatches: [
      { token: '0', label: '크림 메모지', dotColor: '#FFFDF5' },
      { token: '1', label: '크라프트지', dotColor: '#F5E4C8' },
      { token: '2', label: '하늘 격자지', dotColor: '#EEF6FF' },
      { token: '3', label: '로즈 노트', dotColor: '#FFF1F3' },
      { token: '4', label: '세이지 메모', dotColor: '#EFFAF3' },
      { token: '5', label: '레몬 카드', dotColor: '#FFFBE0' },
    ],
  },
  {
    id: 'minimal',
    name: '모던 슬라이도',
    shortDesc: '발표와 세미나에 어울리는 깔끔한 미니멀 보드',
    isDark: false,
    previewBg: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)',
    previewAccent: '#0F172A',
    placeholder: '익명 또는 닉네임으로 의견이나 질문을 남겨주세요...',
    arrivalNoun: '이야기가 도착했어요',
    arrivalEmoji: '✨',
    swatches: [
      { token: '0', label: '슬레이트', dotColor: '#64748B' },
      { token: '1', label: '에메랄드', dotColor: '#10B981' },
      { token: '2', label: '블루', dotColor: '#3B82F6' },
      { token: '3', label: '바이올렛', dotColor: '#8B5CF6' },
      { token: '4', label: '로즈', dotColor: '#F43F5E' },
      { token: '5', label: '앰버', dotColor: '#F59E0B' },
    ],
  },
];

export function getThemeMeta(id: ThemeId): ThemeMeta {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}
