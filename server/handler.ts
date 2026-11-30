import {
  clearSessionCookieHeader,
  createSessionCookieHeader,
  isAdminRequest,
  RateLimiter,
  updateAdminPassword,
  verifyAdminPassword,
} from './auth.js';
import {
  adjustAnswerLikes,
  clearAnswersForQuestion,
  createAnswer,
  createQuestion,
  deleteAnswer,
  deleteQuestion,
  getActiveQuestion,
  getAnswerById,
  getBoardSettings,
  getQuestionById,
  getStorageMode,
  getVersion,
  listAnswers,
  listQuestions,
  touchViewerAndCount,
  updateAnswerPin,
  updateBoardSettings,
  updateQuestion,
} from './store.js';
import type { AnswerKind, BoardSettings, PublicBoardState } from './types.js';

export interface HandlerOptions {
  realtimeMode: 'sse' | 'poll';
  getClientIp?: (req: Request) => string;
  getViewerCountOverride?: () => number | null;
  onBroadcast?: (event: string, data: unknown) => void;
  onBroadcastFullState?: () => Promise<void>;
}

const loginLimiter = new RateLimiter(10, 5 * 60_000);
const answerLimiter = new RateLimiter(25, 60_000);

function json(data: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  return new Response(JSON.stringify(data), { ...init, headers });
}

function errorJson(message: string, status = 400): Response {
  return json({ error: message }, { status });
}

function defaultGetClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'local';
}

async function readJsonBody<T>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

function escapeCsvCell(val: string | number | boolean): string {
  const str = String(val);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function buildPublicState(
  isAdmin: boolean,
  realtimeMode: 'sse' | 'poll',
  viewers: number
): Promise<PublicBoardState> {
  const [version, settings, question] = await Promise.all([
    getVersion(),
    getBoardSettings(),
    getActiveQuestion(),
  ]);
  const answers = question ? await listAnswers(question.id, settings.sortMode) : [];
  return {
    version,
    settings,
    question,
    answers,
    viewers: Math.max(1, viewers),
    isAdmin,
    realtimeMode,
    storageMode: getStorageMode(),
  };
}

export async function handleApiRequest(
  req: Request,
  options: HandlerOptions
): Promise<Response | null> {
  const url = new URL(req.url);
  const { pathname } = url;
  const method = req.method;

  if (!pathname.startsWith('/api/')) return null;

  const getIp = options.getClientIp ?? defaultGetClientIp;
  const emit = options.onBroadcast ?? (() => {});
  const emitFull = options.onBroadcastFullState ?? (async () => {});

  try {
    // --- Public State & Lightweight Version Sync ---
    if (pathname === '/api/state' && method === 'GET') {
      const clientId = url.searchParams.get('cid') || getIp(req);
      const sinceParam = url.searchParams.get('v');

      const sseCount = options.getViewerCountOverride?.();
      const viewers =
        sseCount !== null && sseCount !== undefined
          ? Math.max(1, sseCount)
          : await touchViewerAndCount(clientId);

      if (sinceParam !== null) {
        const sinceVersion = Number(sinceParam);
        const currentVersion = await getVersion();
        if (Number.isFinite(sinceVersion) && sinceVersion === currentVersion) {
          return json({
            unchanged: true,
            version: currentVersion,
            viewers,
          });
        }
      }

      const isAdmin = await isAdminRequest(req);
      const state = await buildPublicState(isAdmin, options.realtimeMode, viewers);
      return json(state);
    }

    // --- Submit Anonymous / Nickname Answer or Question ---
    if (pathname === '/api/answers' && method === 'POST') {
      const ip = getIp(req);
      const limit = answerLimiter.check(ip);
      if (!limit.allowed) {
        return errorJson(
          `너무 빠르게 작성하고 있어요. ${limit.retryAfterSec}초 후에 다시 시도해주세요.`,
          429
        );
      }

      const body = await readJsonBody<{
        content?: string;
        author?: string;
        kind?: AnswerKind;
        color?: string;
      }>(req);

      if (!body || typeof body.content !== 'string') {
        return errorJson('내용을 입력해주세요.');
      }

      const trimmed = body.content.trim();
      if (trimmed.length === 0) {
        return errorJson('빈 내용은 보낼 수 없어요.');
      }
      if (trimmed.length > 280) {
        return errorJson('내용은 최대 280자까지 작성할 수 있어요.');
      }

      const question = await getActiveQuestion();
      if (!question) {
        return errorJson('현재 활성화된 질문이 없어요.', 404);
      }
      if (!question.isOpen) {
        return errorJson('지금은 이 질문의 응답이 마감되었어요.', 403);
      }

      const author =
        typeof body.author === 'string' ? body.author.trim().slice(0, 20) : '';
      const kind: AnswerKind =
        body.kind === 'question' && question.allowQuestionTag ? 'question' : 'answer';

      const answer = await createAnswer({
        questionId: question.id,
        content: trimmed,
        author,
        kind,
        color: typeof body.color === 'string' ? body.color : '',
      });

      emit('answer:created', answer);
      return json(answer, { status: 201 });
    }

    // --- Public Like Toggle ---
    const likeMatch = pathname.match(/^\/api\/answers\/([^/]+)\/like$/);
    if (likeMatch && method === 'POST') {
      const answerId = decodeURIComponent(likeMatch[1]);
      const body = await readJsonBody<{ delta?: number }>(req);
      const delta: 1 | -1 = body?.delta === -1 ? -1 : 1;
      const updated = await adjustAnswerLikes(answerId, delta);
      if (!updated) return errorJson('답변을 찾을 수 없어요.', 404);
      emit('answer:updated', updated);
      return json(updated);
    }

    // --- Admin Login / Logout ---
    if (pathname === '/api/admin/login' && method === 'POST') {
      const ip = getIp(req);
      const limit = loginLimiter.check(ip);
      if (!limit.allowed) {
        return errorJson(
          `로그인 시도가 너무 많아요. ${limit.retryAfterSec}초 후 다시 시도해주세요.`,
          429
        );
      }

      const body = await readJsonBody<{ password?: string }>(req);
      if (!body || typeof body.password !== 'string' || !body.password) {
        return errorJson('비밀번호를 입력해주세요.', 400);
      }

      const valid = await verifyAdminPassword(body.password);
      if (!valid) {
        return errorJson('비밀번호가 일치하지 않습니다.', 401);
      }

      const cookie = await createSessionCookieHeader(req);
      return json(
        { ok: true },
        {
          headers: {
            'Set-Cookie': cookie,
          },
        }
      );
    }

    if (pathname === '/api/admin/logout' && method === 'POST') {
      return json(
        { ok: true },
        {
          headers: {
            'Set-Cookie': clearSessionCookieHeader(),
          },
        }
      );
    }

    // --- Protected Admin Routes ---
    if (pathname.startsWith('/api/admin/')) {
      if (!(await isAdminRequest(req))) {
        return errorJson('관리자 인증이 필요합니다.', 401);
      }

      if (pathname === '/api/admin/password' && method === 'POST') {
        const body = await readJsonBody<{
          currentPassword?: string;
          newPassword?: string;
        }>(req);

        if (
          !body ||
          typeof body.currentPassword !== 'string' ||
          typeof body.newPassword !== 'string'
        ) {
          return errorJson('현재 비밀번호와 새 비밀번호를 모두 입력해주세요.');
        }
        if (body.newPassword.length < 4) {
          return errorJson('새 비밀번호는 최소 4자 이상이어야 합니다.');
        }

        const valid = await verifyAdminPassword(body.currentPassword);
        if (!valid) {
          return errorJson('현재 비밀번호가 올바르지 않습니다.', 401);
        }

        await updateAdminPassword(body.newPassword);
        const cookie = await createSessionCookieHeader(req);
        return json(
          { ok: true },
          {
            headers: {
              'Set-Cookie': cookie,
            },
          }
        );
      }

      if (pathname === '/api/admin/questions' && method === 'GET') {
        const [questions, settings] = await Promise.all([
          listQuestions(),
          getBoardSettings(),
        ]);
        return json({
          questions,
          activeQuestionId: settings.activeQuestionId,
        });
      }

      if (pathname === '/api/admin/questions' && method === 'POST') {
        const body = await readJsonBody<{
          title?: string;
          subtitle?: string;
          allowQuestionTag?: boolean;
          activate?: boolean;
        }>(req);

        if (!body || typeof body.title !== 'string' || !body.title.trim()) {
          return errorJson('질문 내용을 입력해주세요.');
        }
        if (body.title.trim().length > 160) {
          return errorJson('질문은 최대 160자까지 입력할 수 있어요.');
        }

        const q = await createQuestion({
          title: body.title,
          subtitle: typeof body.subtitle === 'string' ? body.subtitle : '',
          allowQuestionTag:
            typeof body.allowQuestionTag === 'boolean'
              ? body.allowQuestionTag
              : true,
          activate: Boolean(body.activate),
        });

        if (body.activate) {
          await emitFull();
        }
        return json(q, { status: 201 });
      }

      const qExportMatch = pathname.match(/^\/api\/admin\/questions\/([^/]+)\/export$/);
      if (qExportMatch && method === 'GET') {
        const qId = decodeURIComponent(qExportMatch[1]);
        const question = await getQuestionById(qId);
        if (!question) return errorJson('질문을 찾을 수 없어요.', 404);

        const answers = await listAnswers(qId, 'oldest');
        const format = url.searchParams.get('format') || 'csv';

        if (format === 'json') {
          return new Response(JSON.stringify({ question, answers }, null, 2), {
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Content-Disposition': `attachment; filename="ask-export-${qId.slice(0, 8)}.json"`,
            },
          });
        }

        const lines = [
          ['순번', '구분', '작성자', '내용', '공감수', '고정여부', '작성시각'].join(','),
          ...answers.map((a, idx) =>
            [
              idx + 1,
              a.kind === 'question' ? '질문' : '답변',
              escapeCsvCell(a.author || '익명'),
              escapeCsvCell(a.content),
              a.likes,
              a.isPinned ? 'Y' : 'N',
              escapeCsvCell(new Date(a.createdAt).toLocaleString('ko-KR')),
            ].join(',')
          ),
        ];
        return new Response('\uFEFF' + lines.join('\r\n'), {
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="ask-export-${qId.slice(0, 8)}.csv"`,
          },
        });
      }

      const qAnswersMatch = pathname.match(/^\/api\/admin\/questions\/([^/]+)\/answers$/);
      if (qAnswersMatch && method === 'DELETE') {
        const qId = decodeURIComponent(qAnswersMatch[1]);
        const question = await getQuestionById(qId);
        if (!question) return errorJson('질문을 찾을 수 없어요.', 404);

        const removed = await clearAnswersForQuestion(qId);
        const settings = await getBoardSettings();
        if (settings.activeQuestionId === qId) {
          emit('answers:cleared', { questionId: qId });
          emit('settings:updated', settings);
        }
        return json({ ok: true, removed });
      }

      const qMatch = pathname.match(/^\/api\/admin\/questions\/([^/]+)$/);
      if (qMatch && method === 'PATCH') {
        const qId = decodeURIComponent(qMatch[1]);
        const body = await readJsonBody<{
          title?: string;
          subtitle?: string;
          isOpen?: boolean;
          allowQuestionTag?: boolean;
        }>(req);
        if (!body) return errorJson('잘못된 요청입니다.');

        if (body.title !== undefined && !body.title.trim()) {
          return errorJson('질문 제목은 비워둘 수 없어요.');
        }

        const updated = await updateQuestion(qId, body);
        if (!updated) return errorJson('질문을 찾을 수 없어요.', 404);

        const settings = await getBoardSettings();
        if (settings.activeQuestionId === qId) {
          emit('question:updated', updated);
        }
        return json(updated);
      }

      if (qMatch && method === 'DELETE') {
        const qId = decodeURIComponent(qMatch[1]);
        const res = await deleteQuestion(qId);
        if (!res.deleted) return errorJson('질문을 찾을 수 없어요.', 404);
        if (res.activeChanged) {
          await emitFull();
        }
        return json({ ok: true });
      }

      if (pathname === '/api/admin/settings' && method === 'PATCH') {
        const body = await readJsonBody<Partial<BoardSettings>>(req);
        if (!body) return errorJson('잘못된 요청입니다.');

        const prev = await getBoardSettings();
        const nextSettings = await updateBoardSettings(body);

        if (
          body.activeQuestionId !== undefined &&
          nextSettings.activeQuestionId !== prev.activeQuestionId
        ) {
          await emitFull();
        } else {
          emit('settings:updated', nextSettings);
        }
        return json(nextSettings);
      }

      const ansMatch = pathname.match(/^\/api\/admin\/answers\/([^/]+)$/);
      if (ansMatch && method === 'PATCH') {
        const ansId = decodeURIComponent(ansMatch[1]);
        const body = await readJsonBody<{ isPinned?: boolean }>(req);
        if (!body || typeof body.isPinned !== 'boolean') {
          return errorJson('잘못된 요청입니다.');
        }
        const updated = await updateAnswerPin(ansId, body.isPinned);
        if (!updated) return errorJson('답변을 찾을 수 없어요.', 404);
        emit('answer:updated', updated);
        return json(updated);
      }

      if (ansMatch && method === 'DELETE') {
        const ansId = decodeURIComponent(ansMatch[1]);
        const existing = await getAnswerById(ansId);
        if (!existing) return errorJson('답변을 찾을 수 없어요.', 404);
        const res = await deleteAnswer(ansId);
        emit('answer:deleted', { id: ansId });
        if (res.spotlightCleared) {
          emit('settings:updated', await getBoardSettings());
        }
        return json({ ok: true });
      }

      return errorJson('지원하지 않는 API 경로입니다.', 404);
    }

    return errorJson('API 경로를 찾을 수 없어요.', 404);
  } catch (err) {
    console.error('[AskBoard API Error]', err);
    return errorJson('서버 처리 중 오류가 발생했어요.', 500);
  }
}
