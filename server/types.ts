export type ThemeId =
  | 'chalkboard'
  | 'whiteboard'
  | 'sky'
  | 'starlight'
  | 'sakura'
  | 'corkboard'
  | 'minimal';

export type SortMode = 'newest' | 'oldest' | 'popular';
export type CardScale = 'normal' | 'large';
export type AnswerKind = 'answer' | 'question';

export const VALID_THEMES: readonly ThemeId[] = [
  'chalkboard',
  'whiteboard',
  'sky',
  'starlight',
  'sakura',
  'corkboard',
  'minimal',
] as const;

export const VALID_SORT_MODES: readonly SortMode[] = [
  'newest',
  'oldest',
  'popular',
] as const;

export const VALID_CARD_SCALES: readonly CardScale[] = [
  'normal',
  'large',
] as const;

export interface Question {
  id: string;
  title: string;
  subtitle: string;
  isOpen: boolean;
  allowQuestionTag: boolean;
  createdAt: number;
  sortOrder: number;
  answerCount?: number;
}

export interface Answer {
  id: string;
  questionId: string;
  content: string;
  author: string;
  kind: AnswerKind;
  color: string;
  likes: number;
  isPinned: boolean;
  createdAt: number;
}

export interface BoardSettings {
  theme: ThemeId;
  activeQuestionId: string;
  sortMode: SortMode;
  presentationMode: boolean;
  showQr: boolean;
  cardScale: CardScale;
  soundEnabled: boolean;
  spotlightAnswerId: string | null;
}

export interface PublicBoardState {
  version: number;
  settings: BoardSettings;
  question: Question | null;
  answers: Answer[];
  viewers: number;
  isAdmin: boolean;
  realtimeMode: 'sse' | 'poll';
  storageMode: 'redis' | 'postgres' | 'file';
}
