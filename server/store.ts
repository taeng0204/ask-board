import { neon } from '@neondatabase/serverless';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { hashPassword } from './auth.js';
import type {
  Answer,
  AnswerKind,
  BoardSettings,
  CardScale,
  Question,
  SortMode,
  ThemeId,
} from './types.js';
import { VALID_CARD_SCALES, VALID_SORT_MODES, VALID_THEMES } from './types.js';

// --- Storage mode detection ---
const REDIS_URL =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const REDIS_TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const POSTGRES_URL =
  process.env.POSTGRES_URL || process.env.DATABASE_URL || '';

export type StorageMode = 'redis' | 'postgres' | 'file';

export function getStorageMode(): StorageMode {
  if (REDIS_URL && REDIS_TOKEN) return 'redis';
  if (POSTGRES_URL) return 'postgres';
  return 'file';
}

const DEFAULT_BOARD_SETTINGS: Omit<BoardSettings, 'activeQuestionId'> = {
  theme: 'chalkboard',
  sortMode: 'newest',
  presentationMode: false,
  showQr: false,
  cardScale: 'normal',
  soundEnabled: true,
  spotlightAnswerId: null,
};

function buildSeedData(): {
  meta: Record<string, string>;
  questions: Question[];
  answers: Answer[];
} {
  const now = Date.now();
  const q1Id = randomUUID();
  const q2Id = randomUUID();
  const initialPassword = process.env.ADMIN_PASSWORD || 'admin1234';

  const questions: Question[] = [
    {
      id: q1Id,
      title: '오늘 하루, 가장 기분 좋았던 순간은 무엇인가요?',
      subtitle: '익명이나 닉네임으로 자유롭게 답변하거나 질문을 남겨보세요 ✨',
      isOpen: true,
      allowQuestionTag: true,
      createdAt: now,
      sortOrder: 1,
    },
    {
      id: q2Id,
      title: '무엇이든 편하게 물어보세요! (실시간 Q&A)',
      subtitle: '궁금한 점이나 나누고 싶은 이야기를 자유롭게 올려주세요 🙋',
      isOpen: true,
      allowQuestionTag: true,
      createdAt: now + 1,
      sortOrder: 2,
    },
  ];

  const answers: Answer[] = [
    {
      id: randomUUID(),
      questionId: q1Id,
      content: '아침에 창문 열었을 때 바람이 딱 기분 좋게 선선했어요 🍃',
      author: '',
      kind: 'answer',
      color: '0',
      likes: 4,
      isPinned: false,
      createdAt: now - 240_000,
    },
    {
      id: randomUUID(),
      questionId: q1Id,
      content: '점심으로 먹은 바삭한 돈까스가 진짜 최고였어요! 다들 점심 뭐 드셨나요?',
      author: '바삭돈까스',
      kind: 'answer',
      color: '1',
      likes: 3,
      isPinned: false,
      createdAt: now - 180_000,
    },
    {
      id: randomUUID(),
      questionId: q1Id,
      content: '오랜만에 친구한테 먼저 안부 연락이 왔을 때 괜히 하루 종일 웃음 났어요 😊',
      author: '',
      kind: 'answer',
      color: '2',
      likes: 6,
      isPinned: false,
      createdAt: now - 120_000,
    },
    {
      id: randomUUID(),
      questionId: q1Id,
      content: '다음 모임이나 세미나 테마는 어떤 걸로 준비 중이신가요?',
      author: '궁금한 고양이',
      kind: 'question',
      color: '4',
      likes: 5,
      isPinned: false,
      createdAt: now - 60_000,
    },
  ];

  const meta: Record<string, string> = {
    session_secret: randomBytes(32).toString('hex'),
    session_version: '1',
    admin_password_hash: hashPassword(initialPassword),
    theme: DEFAULT_BOARD_SETTINGS.theme,
    active_question_id: q1Id,
    sort_mode: DEFAULT_BOARD_SETTINGS.sortMode,
    presentation_mode: '0',
    show_qr: '0',
    card_scale: DEFAULT_BOARD_SETTINGS.cardScale,
    sound_enabled: '1',
    spotlight_answer_id: '',
    seeded: '1',
  };

  return { meta, questions, answers };
}

function sortAnswerList(answers: Answer[], mode: SortMode): Answer[] {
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

function parseSettingsFromMeta(meta: Record<string, string>): BoardSettings {
  const rawTheme = meta.theme || 'chalkboard';
  const theme: ThemeId = VALID_THEMES.includes(rawTheme as ThemeId)
    ? (rawTheme as ThemeId)
    : 'chalkboard';

  const rawSort = meta.sort_mode || 'newest';
  const sortMode: SortMode = VALID_SORT_MODES.includes(rawSort as SortMode)
    ? (rawSort as SortMode)
    : 'newest';

  const rawScale = meta.card_scale || 'normal';
  const cardScale: CardScale = VALID_CARD_SCALES.includes(rawScale as CardScale)
    ? (rawScale as CardScale)
    : 'normal';

  const spotlight = meta.spotlight_answer_id || '';

  return {
    theme,
    activeQuestionId: meta.active_question_id || '',
    sortMode,
    presentationMode: meta.presentation_mode === '1',
    showQr: meta.show_qr === '1',
    cardScale,
    soundEnabled: meta.sound_enabled !== '0',
    spotlightAnswerId: spotlight.length > 0 ? spotlight : null,
  };
}

// =========================================================================
// DRIVER 1: UPSTASH REDIS / VERCEL KV (REST API - Zero Cold Start, Atomic!)
// =========================================================================
async function redisCmd<T = unknown>(...args: (string | number)[]): Promise<T> {
  const res = await fetch(`${REDIS_URL}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([args]),
  });
  if (!res.ok) {
    throw new Error(`Redis error ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as [{ result: T; error?: string }];
  if (data[0]?.error) throw new Error(data[0].error);
  return data[0].result;
}

async function redisPipeline(commands: (string | number)[][]): Promise<unknown[]> {
  const res = await fetch(`${REDIS_URL}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });
  if (!res.ok) {
    throw new Error(`Redis pipeline error ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as { result: unknown; error?: string }[];
  return data.map((item) => {
    if (item.error) throw new Error(item.error);
    return item.result;
  });
}

function pairsToObject(arr: string[] | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!Array.isArray(arr)) return out;
  for (let i = 0; i < arr.length; i += 2) {
    out[arr[i]] = arr[i + 1];
  }
  return out;
}

// =========================================================================
// DRIVER 2: NEON / VERCEL POSTGRES (@neondatabase/serverless HTTP SQL)
// =========================================================================
let pgSql: ReturnType<typeof neon> | null = null;
function getPg() {
  if (!pgSql) pgSql = neon(POSTGRES_URL);
  return pgSql;
}

// =========================================================================
// DRIVER 3: LOCAL FILE STORE (Zero native deps, works on Bun & Node)
// =========================================================================
interface FileState {
  version: number;
  meta: Record<string, string>;
  questions: Question[];
  answers: Answer[];
  viewers: Record<string, number>;
}

const FILE_STORE_PATH = process.env.VERCEL
  ? '/tmp/ask-board-state.json'
  : resolve(process.cwd(), process.env.DATA_PATH || './data/board-state.json');

let fileCache: FileState | null = null;

function loadFileState(): FileState {
  if (fileCache) return fileCache;
  if (existsSync(FILE_STORE_PATH)) {
    try {
      const parsed = JSON.parse(readFileSync(FILE_STORE_PATH, 'utf8')) as FileState;
      if (parsed && parsed.meta && Array.isArray(parsed.questions)) {
        fileCache = parsed;
        return fileCache;
      }
    } catch {
      // fall through to seed
    }
  }
  const seed = buildSeedData();
  fileCache = {
    version: 1,
    meta: seed.meta,
    questions: seed.questions,
    answers: seed.answers,
    viewers: {},
  };
  saveFileState(fileCache);
  return fileCache;
}

function saveFileState(state: FileState): void {
  try {
    mkdirSync(dirname(FILE_STORE_PATH), { recursive: true });
    writeFileSync(FILE_STORE_PATH, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // ignore read-only fs errors gracefully
  }
}

// =========================================================================
// INITIALIZATION GUARD
// =========================================================================
let initPromise: Promise<void> | null = null;

export async function ensureStoreReady(): Promise<void> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const mode = getStorageMode();
    if (mode === 'file') {
      loadFileState();
      return;
    }

    if (mode === 'redis') {
      const seeded = await redisCmd<string | null>('HGET', 'ask:meta', 'seeded');
      if (!seeded) {
        const seed = buildSeedData();
        const cmds: (string | number)[][] = [];
        for (const [k, v] of Object.entries(seed.meta)) {
          cmds.push(['HSET', 'ask:meta', k, v]);
        }
        for (const q of seed.questions) {
          cmds.push(['HSET', 'ask:questions', q.id, JSON.stringify(q)]);
        }
        for (const a of seed.answers) {
          cmds.push(['HSET', `ask:answers:${a.questionId}`, a.id, JSON.stringify(a)]);
          cmds.push(['HSET', 'ask:answer_qmap', a.id, a.questionId]);
        }
        cmds.push(['SET', 'ask:version', 1]);
        await redisPipeline(cmds);
      }
      return;
    }

    if (mode === 'postgres') {
      const sql = getPg();
      await sql`
        CREATE TABLE IF NOT EXISTS ask_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS ask_questions (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          subtitle TEXT NOT NULL DEFAULT '',
          is_open BOOLEAN NOT NULL DEFAULT TRUE,
          allow_question_tag BOOLEAN NOT NULL DEFAULT TRUE,
          created_at BIGINT NOT NULL,
          sort_order INT NOT NULL DEFAULT 0
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS ask_answers (
          id TEXT PRIMARY KEY,
          question_id TEXT NOT NULL REFERENCES ask_questions(id) ON DELETE CASCADE,
          content TEXT NOT NULL,
          author TEXT NOT NULL DEFAULT '',
          kind TEXT NOT NULL DEFAULT 'answer',
          color TEXT NOT NULL DEFAULT '',
          likes INT NOT NULL DEFAULT 0,
          is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
          created_at BIGINT NOT NULL
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS ask_viewers (
          cid TEXT PRIMARY KEY,
          seen_at BIGINT NOT NULL
        )
      `;

      const existing = (await sql`
        SELECT value FROM ask_meta WHERE key = 'seeded'
      `) as { value: string }[];

      if (existing.length === 0) {
        const seed = buildSeedData();
        for (const [k, v] of Object.entries(seed.meta)) {
          await sql`
            INSERT INTO ask_meta (key, value) VALUES (${k}, ${v})
            ON CONFLICT (key) DO NOTHING
          `;
        }
        await sql`
          INSERT INTO ask_meta (key, value) VALUES ('version', '1')
          ON CONFLICT (key) DO NOTHING
        `;
        for (const q of seed.questions) {
          await sql`
            INSERT INTO ask_questions (id, title, subtitle, is_open, allow_question_tag, created_at, sort_order)
            VALUES (${q.id}, ${q.title}, ${q.subtitle}, ${q.isOpen}, ${q.allowQuestionTag}, ${q.createdAt}, ${q.sortOrder})
            ON CONFLICT (id) DO NOTHING
          `;
        }
        for (const a of seed.answers) {
          await sql`
            INSERT INTO ask_answers (id, question_id, content, author, kind, color, likes, is_pinned, created_at)
            VALUES (${a.id}, ${a.questionId}, ${a.content}, ${a.author}, ${a.kind}, ${a.color}, ${a.likes}, ${a.isPinned}, ${a.createdAt})
            ON CONFLICT (id) DO NOTHING
          `;
        }
      }
    }
  })().catch((err) => {
    initPromise = null;
    throw err;
  });
  return initPromise;
}

// =========================================================================
// UNIFIED STORE OPERATIONS
// =========================================================================

export async function getMetaValue(key: string): Promise<string | null> {
  await ensureStoreReady();
  const mode = getStorageMode();
  if (mode === 'file') {
    return loadFileState().meta[key] ?? null;
  }
  if (mode === 'redis') {
    return await redisCmd<string | null>('HGET', 'ask:meta', key);
  }
  const sql = getPg();
  const rows = (await sql`SELECT value FROM ask_meta WHERE key = ${key}`) as {
    value: string;
  }[];
  return rows[0]?.value ?? null;
}

export async function setMetaValue(key: string, value: string): Promise<void> {
  await ensureStoreReady();
  const mode = getStorageMode();
  if (mode === 'file') {
    const st = loadFileState();
    st.meta[key] = value;
    saveFileState(st);
    return;
  }
  if (mode === 'redis') {
    await redisCmd('HSET', 'ask:meta', key, value);
    return;
  }
  const sql = getPg();
  await sql`
    INSERT INTO ask_meta (key, value) VALUES (${key}, ${value})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
  `;
}

export async function bumpVersion(): Promise<number> {
  await ensureStoreReady();
  const mode = getStorageMode();
  if (mode === 'file') {
    const st = loadFileState();
    st.version += 1;
    saveFileState(st);
    return st.version;
  }
  if (mode === 'redis') {
    return await redisCmd<number>('INCR', 'ask:version');
  }
  const sql = getPg();
  const rows = (await sql`
    INSERT INTO ask_meta (key, value) VALUES ('version', '2')
    ON CONFLICT (key) DO UPDATE SET value = ((ask_meta.value)::BIGINT + 1)::TEXT
    RETURNING value
  `) as { value: string }[];
  return Number(rows[0]?.value || 1);
}

export async function getVersion(): Promise<number> {
  await ensureStoreReady();
  const mode = getStorageMode();
  if (mode === 'file') {
    return loadFileState().version;
  }
  if (mode === 'redis') {
    const v = await redisCmd<string | number | null>('GET', 'ask:version');
    return Number(v || 1);
  }
  const v = await getMetaValue('version');
  return Number(v || 1);
}

export async function touchViewerAndCount(clientId: string): Promise<number> {
  await ensureStoreReady();
  const now = Date.now();
  const cutoff = now - 25_000;
  const safeCid = (clientId || 'anon').slice(0, 64);
  const mode = getStorageMode();

  if (mode === 'file') {
    const st = loadFileState();
    st.viewers[safeCid] = now;
    for (const [k, ts] of Object.entries(st.viewers)) {
      if (ts < cutoff) delete st.viewers[k];
    }
    return Math.max(1, Object.keys(st.viewers).length);
  }

  if (mode === 'redis') {
    const [, , count] = await redisPipeline([
      ['ZADD', 'ask:viewers', now, safeCid],
      ['ZREMRANGEBYSCORE', 'ask:viewers', '-inf', cutoff],
      ['ZCARD', 'ask:viewers'],
    ]);
    return Math.max(1, Number(count || 1));
  }

  const sql = getPg();
  await sql`
    INSERT INTO ask_viewers (cid, seen_at) VALUES (${safeCid}, ${now})
    ON CONFLICT (cid) DO UPDATE SET seen_at = EXCLUDED.seen_at
  `;
  await sql`DELETE FROM ask_viewers WHERE seen_at < ${cutoff}`;
  const rows = (await sql`SELECT COUNT(*)::INT AS cnt FROM ask_viewers`) as {
    cnt: number;
  }[];
  return Math.max(1, rows[0]?.cnt || 1);
}

export async function getBoardSettings(): Promise<BoardSettings> {
  await ensureStoreReady();
  const mode = getStorageMode();
  if (mode === 'file') {
    return parseSettingsFromMeta(loadFileState().meta);
  }
  if (mode === 'redis') {
    const raw = await redisCmd<string[] | null>('HGETALL', 'ask:meta');
    return parseSettingsFromMeta(pairsToObject(raw));
  }
  const sql = getPg();
  const rows = (await sql`SELECT key, value FROM ask_meta`) as {
    key: string;
    value: string;
  }[];
  const meta: Record<string, string> = {};
  for (const r of rows) meta[r.key] = r.value;
  return parseSettingsFromMeta(meta);
}

export async function updateBoardSettings(
  patch: Partial<BoardSettings>
): Promise<BoardSettings> {
  await ensureStoreReady();
  const updates: [string, string][] = [];

  if (patch.theme !== undefined && VALID_THEMES.includes(patch.theme)) {
    updates.push(['theme', patch.theme]);
  }
  if (patch.activeQuestionId !== undefined) {
    const exists = await getQuestionById(patch.activeQuestionId);
    if (exists) {
      updates.push(['active_question_id', patch.activeQuestionId]);
      updates.push(['spotlight_answer_id', '']);
    }
  }
  if (patch.sortMode !== undefined && VALID_SORT_MODES.includes(patch.sortMode)) {
    updates.push(['sort_mode', patch.sortMode]);
  }
  if (patch.presentationMode !== undefined) {
    updates.push(['presentation_mode', patch.presentationMode ? '1' : '0']);
  }
  if (patch.showQr !== undefined) {
    updates.push(['show_qr', patch.showQr ? '1' : '0']);
  }
  if (patch.cardScale !== undefined && VALID_CARD_SCALES.includes(patch.cardScale)) {
    updates.push(['card_scale', patch.cardScale]);
  }
  if (patch.soundEnabled !== undefined) {
    updates.push(['sound_enabled', patch.soundEnabled ? '1' : '0']);
  }
  if (patch.spotlightAnswerId !== undefined) {
    updates.push(['spotlight_answer_id', patch.spotlightAnswerId ?? '']);
  }

  for (const [k, v] of updates) {
    await setMetaValue(k, v);
  }
  await bumpVersion();
  return getBoardSettings();
}

export async function listQuestions(): Promise<Question[]> {
  await ensureStoreReady();
  const mode = getStorageMode();

  if (mode === 'file') {
    const st = loadFileState();
    return [...st.questions]
      .map((q) => ({
        ...q,
        answerCount: st.answers.filter((a) => a.questionId === q.id).length,
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt - a.createdAt);
  }

  if (mode === 'redis') {
    const raw = await redisCmd<string[] | null>('HGETALL', 'ask:questions');
    const map = pairsToObject(raw);
    const list: Question[] = Object.values(map).map((s) => JSON.parse(s) as Question);
    if (list.length > 0) {
      const counts = await redisPipeline(
        list.map((q) => ['HLEN', `ask:answers:${q.id}`])
      );
      list.forEach((q, idx) => {
        q.answerCount = Number(counts[idx] || 0);
      });
    }
    return list.sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt - a.createdAt);
  }

  const sql = getPg();
  const rows = (await sql`
    SELECT q.*, COUNT(a.id)::INT AS answer_count
    FROM ask_questions q
    LEFT JOIN ask_answers a ON a.question_id = q.id
    GROUP BY q.id
    ORDER BY q.sort_order ASC, q.created_at DESC
  `) as {
    id: string;
    title: string;
    subtitle: string;
    is_open: boolean;
    allow_question_tag: boolean;
    created_at: string | number;
    sort_order: number;
    answer_count: number;
  }[];

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    subtitle: r.subtitle,
    isOpen: Boolean(r.is_open),
    allowQuestionTag: Boolean(r.allow_question_tag),
    createdAt: Number(r.created_at),
    sortOrder: Number(r.sort_order),
    answerCount: Number(r.answer_count || 0),
  }));
}

export async function getQuestionById(id: string): Promise<Question | null> {
  await ensureStoreReady();
  const mode = getStorageMode();
  if (mode === 'file') {
    return loadFileState().questions.find((q) => q.id === id) ?? null;
  }
  if (mode === 'redis') {
    const raw = await redisCmd<string | null>('HGET', 'ask:questions', id);
    return raw ? (JSON.parse(raw) as Question) : null;
  }
  const sql = getPg();
  const rows = (await sql`
    SELECT * FROM ask_questions WHERE id = ${id} LIMIT 1
  `) as {
    id: string;
    title: string;
    subtitle: string;
    is_open: boolean;
    allow_question_tag: boolean;
    created_at: string | number;
    sort_order: number;
  }[];
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle,
    isOpen: Boolean(r.is_open),
    allowQuestionTag: Boolean(r.allow_question_tag),
    createdAt: Number(r.created_at),
    sortOrder: Number(r.sort_order),
  };
}

export async function getActiveQuestion(): Promise<Question | null> {
  const activeId = await getMetaValue('active_question_id');
  if (activeId) {
    const q = await getQuestionById(activeId);
    if (q) return q;
  }
  const all = await listQuestions();
  if (all[0]) {
    await setMetaValue('active_question_id', all[0].id);
    return all[0];
  }
  return null;
}

export async function createQuestion(input: {
  title: string;
  subtitle?: string;
  allowQuestionTag?: boolean;
  activate?: boolean;
}): Promise<Question> {
  await ensureStoreReady();
  const existing = await listQuestions();
  const maxOrder = existing.reduce((acc, q) => Math.max(acc, q.sortOrder), 0);
  const q: Question = {
    id: randomUUID(),
    title: input.title.trim(),
    subtitle: (input.subtitle ?? '').trim(),
    isOpen: true,
    allowQuestionTag: input.allowQuestionTag ?? true,
    createdAt: Date.now(),
    sortOrder: maxOrder + 1,
  };

  const mode = getStorageMode();
  if (mode === 'file') {
    const st = loadFileState();
    st.questions.push(q);
    if (input.activate) {
      st.meta.active_question_id = q.id;
      st.meta.spotlight_answer_id = '';
    }
    st.version += 1;
    saveFileState(st);
    return q;
  }

  if (mode === 'redis') {
    const cmds: (string | number)[][] = [
      ['HSET', 'ask:questions', q.id, JSON.stringify(q)],
      ['INCR', 'ask:version'],
    ];
    if (input.activate) {
      cmds.push(['HSET', 'ask:meta', 'active_question_id', q.id]);
      cmds.push(['HSET', 'ask:meta', 'spotlight_answer_id', '']);
    }
    await redisPipeline(cmds);
    return q;
  }

  const sql = getPg();
  await sql`
    INSERT INTO ask_questions (id, title, subtitle, is_open, allow_question_tag, created_at, sort_order)
    VALUES (${q.id}, ${q.title}, ${q.subtitle}, ${q.isOpen}, ${q.allowQuestionTag}, ${q.createdAt}, ${q.sortOrder})
  `;
  if (input.activate) {
    await setMetaValue('active_question_id', q.id);
    await setMetaValue('spotlight_answer_id', '');
  }
  await bumpVersion();
  return q;
}

export async function updateQuestion(
  id: string,
  patch: {
    title?: string;
    subtitle?: string;
    isOpen?: boolean;
    allowQuestionTag?: boolean;
  }
): Promise<Question | null> {
  await ensureStoreReady();
  const existing = await getQuestionById(id);
  if (!existing) return null;

  const updated: Question = {
    ...existing,
    title: patch.title !== undefined ? patch.title.trim() : existing.title,
    subtitle:
      patch.subtitle !== undefined ? patch.subtitle.trim() : existing.subtitle,
    isOpen: patch.isOpen !== undefined ? patch.isOpen : existing.isOpen,
    allowQuestionTag:
      patch.allowQuestionTag !== undefined
        ? patch.allowQuestionTag
        : existing.allowQuestionTag,
  };

  const mode = getStorageMode();
  if (mode === 'file') {
    const st = loadFileState();
    st.questions = st.questions.map((q) => (q.id === id ? updated : q));
    st.version += 1;
    saveFileState(st);
    return updated;
  }

  if (mode === 'redis') {
    await redisPipeline([
      ['HSET', 'ask:questions', id, JSON.stringify(updated)],
      ['INCR', 'ask:version'],
    ]);
    return updated;
  }

  const sql = getPg();
  await sql`
    UPDATE ask_questions
    SET title = ${updated.title},
        subtitle = ${updated.subtitle},
        is_open = ${updated.isOpen},
        allow_question_tag = ${updated.allowQuestionTag}
    WHERE id = ${id}
  `;
  await bumpVersion();
  return updated;
}

export async function deleteQuestion(
  id: string
): Promise<{ deleted: boolean; activeChanged: boolean }> {
  await ensureStoreReady();
  const existing = await getQuestionById(id);
  if (!existing) return { deleted: false, activeChanged: false };

  const wasActive = (await getMetaValue('active_question_id')) === id;
  const mode = getStorageMode();

  if (mode === 'file') {
    const st = loadFileState();
    st.questions = st.questions.filter((q) => q.id !== id);
    st.answers = st.answers.filter((a) => a.questionId !== id);
    saveFileState(st);
  } else if (mode === 'redis') {
    const rawAns = await redisCmd<string[] | null>('HGETALL', `ask:answers:${id}`);
    const ansIds = Object.keys(pairsToObject(rawAns));
    const cmds: (string | number)[][] = [
      ['HDEL', 'ask:questions', id],
      ['DEL', `ask:answers:${id}`],
    ];
    if (ansIds.length > 0) {
      cmds.push(['HDEL', 'ask:answer_qmap', ...ansIds]);
    }
    await redisPipeline(cmds);
  } else {
    const sql = getPg();
    await sql`DELETE FROM ask_questions WHERE id = ${id}`;
  }

  if (wasActive) {
    const remaining = await listQuestions();
    if (remaining[0]) {
      await setMetaValue('active_question_id', remaining[0].id);
      await setMetaValue('spotlight_answer_id', '');
    } else {
      await createQuestion({
        title: '자유롭게 질문이나 이야기를 남겨주세요',
        subtitle: '오른쪽 위 자물쇠에서 질문을 수정할 수 있어요',
        activate: true,
      });
    }
  }

  await bumpVersion();
  return { deleted: true, activeChanged: wasActive };
}

export async function listAnswers(
  questionId: string,
  sortMode: SortMode = 'newest'
): Promise<Answer[]> {
  await ensureStoreReady();
  const mode = getStorageMode();

  if (mode === 'file') {
    const st = loadFileState();
    return sortAnswerList(
      st.answers.filter((a) => a.questionId === questionId),
      sortMode
    );
  }

  if (mode === 'redis') {
    const raw = await redisCmd<string[] | null>('HGETALL', `ask:answers:${questionId}`);
    const map = pairsToObject(raw);
    const list = Object.values(map).map((s) => JSON.parse(s) as Answer);
    return sortAnswerList(list, sortMode);
  }

  const sql = getPg();
  const rows = (await sql`
    SELECT * FROM ask_answers WHERE question_id = ${questionId}
  `) as {
    id: string;
    question_id: string;
    content: string;
    author: string;
    kind: string;
    color: string;
    likes: number;
    is_pinned: boolean;
    created_at: string | number;
  }[];

  const list: Answer[] = rows.map((r) => ({
    id: r.id,
    questionId: r.question_id,
    content: r.content,
    author: r.author || '',
    kind: r.kind === 'question' ? 'question' : 'answer',
    color: r.color || '',
    likes: Number(r.likes || 0),
    isPinned: Boolean(r.is_pinned),
    createdAt: Number(r.created_at),
  }));
  return sortAnswerList(list, sortMode);
}

export async function getAnswerById(id: string): Promise<Answer | null> {
  await ensureStoreReady();
  const mode = getStorageMode();
  if (mode === 'file') {
    return loadFileState().answers.find((a) => a.id === id) ?? null;
  }
  if (mode === 'redis') {
    const qId = await redisCmd<string | null>('HGET', 'ask:answer_qmap', id);
    if (!qId) return null;
    const raw = await redisCmd<string | null>('HGET', `ask:answers:${qId}`, id);
    return raw ? (JSON.parse(raw) as Answer) : null;
  }
  const sql = getPg();
  const rows = (await sql`
    SELECT * FROM ask_answers WHERE id = ${id} LIMIT 1
  `) as {
    id: string;
    question_id: string;
    content: string;
    author: string;
    kind: string;
    color: string;
    likes: number;
    is_pinned: boolean;
    created_at: string | number;
  }[];
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id,
    questionId: r.question_id,
    content: r.content,
    author: r.author || '',
    kind: r.kind === 'question' ? 'question' : 'answer',
    color: r.color || '',
    likes: Number(r.likes || 0),
    isPinned: Boolean(r.is_pinned),
    createdAt: Number(r.created_at),
  };
}

export async function createAnswer(input: {
  questionId: string;
  content: string;
  author?: string;
  kind?: AnswerKind;
  color?: string;
}): Promise<Answer> {
  await ensureStoreReady();
  const ans: Answer = {
    id: randomUUID(),
    questionId: input.questionId,
    content: input.content.trim(),
    author: (input.author ?? '').trim().slice(0, 20),
    kind: input.kind === 'question' ? 'question' : 'answer',
    color: input.color && /^[0-5]$/.test(input.color) ? input.color : '',
    likes: 0,
    isPinned: false,
    createdAt: Date.now(),
  };

  const mode = getStorageMode();
  if (mode === 'file') {
    const st = loadFileState();
    st.answers.unshift(ans);
    st.version += 1;
    saveFileState(st);
    return ans;
  }

  if (mode === 'redis') {
    await redisPipeline([
      ['HSET', `ask:answers:${ans.questionId}`, ans.id, JSON.stringify(ans)],
      ['HSET', 'ask:answer_qmap', ans.id, ans.questionId],
      ['INCR', 'ask:version'],
    ]);
    return ans;
  }

  const sql = getPg();
  await sql`
    INSERT INTO ask_answers (id, question_id, content, author, kind, color, likes, is_pinned, created_at)
    VALUES (${ans.id}, ${ans.questionId}, ${ans.content}, ${ans.author}, ${ans.kind}, ${ans.color}, 0, FALSE, ${ans.createdAt})
  `;
  await bumpVersion();
  return ans;
}

export async function adjustAnswerLikes(
  id: string,
  delta: 1 | -1
): Promise<Answer | null> {
  await ensureStoreReady();
  const existing = await getAnswerById(id);
  if (!existing) return null;

  const updated: Answer = {
    ...existing,
    likes: Math.max(0, existing.likes + delta),
  };

  const mode = getStorageMode();
  if (mode === 'file') {
    const st = loadFileState();
    st.answers = st.answers.map((a) => (a.id === id ? updated : a));
    st.version += 1;
    saveFileState(st);
    return updated;
  }

  if (mode === 'redis') {
    await redisPipeline([
      ['HSET', `ask:answers:${updated.questionId}`, updated.id, JSON.stringify(updated)],
      ['INCR', 'ask:version'],
    ]);
    return updated;
  }

  const sql = getPg();
  const rows = (await sql`
    UPDATE ask_answers
    SET likes = GREATEST(0, likes + ${delta})
    WHERE id = ${id}
    RETURNING likes
  `) as { likes: number }[];
  updated.likes = Number(rows[0]?.likes ?? updated.likes);
  await bumpVersion();
  return updated;
}

export async function updateAnswerPin(
  id: string,
  isPinned: boolean
): Promise<Answer | null> {
  await ensureStoreReady();
  const existing = await getAnswerById(id);
  if (!existing) return null;

  const updated: Answer = { ...existing, isPinned };
  const mode = getStorageMode();

  if (mode === 'file') {
    const st = loadFileState();
    st.answers = st.answers.map((a) => (a.id === id ? updated : a));
    st.version += 1;
    saveFileState(st);
    return updated;
  }

  if (mode === 'redis') {
    await redisPipeline([
      ['HSET', `ask:answers:${updated.questionId}`, updated.id, JSON.stringify(updated)],
      ['INCR', 'ask:version'],
    ]);
    return updated;
  }

  const sql = getPg();
  await sql`UPDATE ask_answers SET is_pinned = ${isPinned} WHERE id = ${id}`;
  await bumpVersion();
  return updated;
}

export async function deleteAnswer(
  id: string
): Promise<{ deleted: boolean; spotlightCleared: boolean }> {
  await ensureStoreReady();
  const existing = await getAnswerById(id);
  if (!existing) return { deleted: false, spotlightCleared: false };

  const mode = getStorageMode();
  if (mode === 'file') {
    const st = loadFileState();
    st.answers = st.answers.filter((a) => a.id !== id);
    saveFileState(st);
  } else if (mode === 'redis') {
    await redisPipeline([
      ['HDEL', `ask:answers:${existing.questionId}`, id],
      ['HDEL', 'ask:answer_qmap', id],
    ]);
  } else {
    const sql = getPg();
    await sql`DELETE FROM ask_answers WHERE id = ${id}`;
  }

  let spotlightCleared = false;
  if ((await getMetaValue('spotlight_answer_id')) === id) {
    await setMetaValue('spotlight_answer_id', '');
    spotlightCleared = true;
  }
  await bumpVersion();
  return { deleted: true, spotlightCleared };
}

export async function clearAnswersForQuestion(questionId: string): Promise<number> {
  await ensureStoreReady();
  const existing = await listAnswers(questionId);
  const mode = getStorageMode();

  if (mode === 'file') {
    const st = loadFileState();
    st.answers = st.answers.filter((a) => a.questionId !== questionId);
    saveFileState(st);
  } else if (mode === 'redis') {
    const cmds: (string | number)[][] = [['DEL', `ask:answers:${questionId}`]];
    if (existing.length > 0) {
      cmds.push(['HDEL', 'ask:answer_qmap', ...existing.map((a) => a.id)]);
    }
    await redisPipeline(cmds);
  } else {
    const sql = getPg();
    await sql`DELETE FROM ask_answers WHERE question_id = ${questionId}`;
  }

  const spotlightId = await getMetaValue('spotlight_answer_id');
  if (spotlightId && !(await getAnswerById(spotlightId))) {
    await setMetaValue('spotlight_answer_id', '');
  }
  await bumpVersion();
  return existing.length;
}
