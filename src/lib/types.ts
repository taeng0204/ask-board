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

export interface StatePollResponse {
  unchanged?: boolean;
  version: number;
  viewers: number;
  settings?: BoardSettings;
  question?: Question | null;
  answers?: Answer[];
  isAdmin?: boolean;
  realtimeMode?: 'sse' | 'poll';
  storageMode?: 'redis' | 'postgres' | 'file';
}

export interface ThemeBoardProps {
  question: Question | null;
  answers: Answer[];
  settings: BoardSettings;
  isAdmin: boolean;
  likedIds: Set<string>;
  freshIds: Set<string>;
  onOpenCloseUp: (answerId: string) => void;
  onToggleLike: (answerId: string) => void;
  onSpotlight: (answerId: string) => void;
  onTogglePin: (answer: Answer) => void;
  onDeleteAnswer: (answerId: string) => void;
}
