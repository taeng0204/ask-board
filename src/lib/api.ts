import type {
  Answer,
  AnswerKind,
  BoardSettings,
  PublicBoardState,
  Question,
  StatePollResponse,
} from './types';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers || {}),
    },
  });

  if (!res.ok) {
    let message = `요청 실패 (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      // ignore
    }
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return (await res.json()) as T;
}

export const api = {
  getState: (clientId?: string) => {
    const params = new URLSearchParams();
    if (clientId) params.set('cid', clientId);
    const qs = params.toString();
    return request<PublicBoardState>(`/api/state${qs ? `?${qs}` : ''}`);
  },

  pollState: (sinceVersion: number, clientId: string) => {
    const params = new URLSearchParams({
      v: String(sinceVersion),
      cid: clientId,
    });
    return request<StatePollResponse>(`/api/state?${params.toString()}`);
  },

  submitAnswer: (input: {
    content: string;
    author?: string;
    kind?: AnswerKind;
    color?: string;
  }) =>
    request<Answer>('/api/answers', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  toggleLike: (answerId: string, delta: 1 | -1) =>
    request<Answer>(`/api/answers/${encodeURIComponent(answerId)}/like`, {
      method: 'POST',
      body: JSON.stringify({ delta }),
    }),

  adminLogin: (password: string) =>
    request<{ ok: boolean }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  adminLogout: () =>
    request<{ ok: boolean }>('/api/admin/logout', {
      method: 'POST',
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>('/api/admin/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  listQuestions: () =>
    request<{ questions: Question[]; activeQuestionId: string }>('/api/admin/questions'),

  createQuestion: (input: {
    title: string;
    subtitle?: string;
    allowQuestionTag?: boolean;
    activate?: boolean;
  }) =>
    request<Question>('/api/admin/questions', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateQuestion: (
    id: string,
    patch: {
      title?: string;
      subtitle?: string;
      isOpen?: boolean;
      allowQuestionTag?: boolean;
    }
  ) =>
    request<Question>(`/api/admin/questions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteQuestion: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/questions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateSettings: (patch: Partial<BoardSettings>) =>
    request<BoardSettings>('/api/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  pinAnswer: (id: string, isPinned: boolean) =>
    request<Answer>(`/api/admin/answers/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ isPinned }),
    }),

  deleteAnswer: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/answers/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  clearAnswers: (questionId: string) =>
    request<{ ok: boolean; removed: number }>(
      `/api/admin/questions/${encodeURIComponent(questionId)}/answers`,
      { method: 'DELETE' }
    ),

  getExportUrl: (questionId: string, format: 'csv' | 'json') =>
    `/api/admin/questions/${encodeURIComponent(questionId)}/export?format=${format}`,
};
