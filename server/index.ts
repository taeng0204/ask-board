import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildPublicState, handleApiRequest } from './handler.js';
import { realtimeHub } from './realtime.js';
import { getActiveQuestion, getBoardSettings, getVersion, listAnswers } from './store.js';

const PORT = Number(process.env.PORT || 3000);
const DIST_DIR = resolve(process.cwd(), 'dist');

async function broadcastFullState(): Promise<void> {
  const [version, settings, question] = await Promise.all([
    getVersion(),
    getBoardSettings(),
    getActiveQuestion(),
  ]);
  const answers = question ? await listAnswers(question.id, settings.sortMode) : [];
  realtimeHub.broadcast('state', {
    version,
    settings,
    question,
    answers,
    viewers: Math.max(1, realtimeHub.viewerCount),
  });
}

const server = Bun.serve({
  port: PORT,
  idleTimeout: 255,
  async fetch(req, srv) {
    const url = new URL(req.url);
    const { pathname } = url;

    // Live SSE endpoint on long-running Bun server
    if (pathname === '/api/events' && req.method === 'GET') {
      const state = await buildPublicState(
        false,
        'sse',
        realtimeHub.viewerCount + 1
      );
      return realtimeHub.createStream(state);
    }

    // Shared API router
    if (pathname.startsWith('/api/')) {
      const apiRes = await handleApiRequest(req, {
        realtimeMode: 'sse',
        getClientIp: (r) => {
          const forwarded = r.headers.get('x-forwarded-for');
          if (forwarded) return forwarded.split(',')[0].trim();
          return srv.requestIP(r)?.address || 'local';
        },
        getViewerCountOverride: () =>
          realtimeHub.viewerCount > 0 ? realtimeHub.viewerCount : null,
        onBroadcast: (event, data) => realtimeHub.broadcast(event, data),
        onBroadcastFullState: broadcastFullState,
      });
      if (apiRes) return apiRes;
    }

    // Production static frontend serving
    if (existsSync(DIST_DIR)) {
      const safePath = pathname === '/' ? '/index.html' : pathname;
      const candidate = resolve(DIST_DIR, '.' + safePath);
      if (candidate.startsWith(DIST_DIR) && existsSync(candidate)) {
        const file = Bun.file(candidate);
        if (await file.exists()) {
          return new Response(file);
        }
      }
      const indexFile = Bun.file(join(DIST_DIR, 'index.html'));
      if (await indexFile.exists()) {
        return new Response(indexFile, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }
    }

    return new Response(
      'Ask Board API server is running. Use `bun run dev` or `bun run build && bun run start`.',
      { status: 200 }
    );
  },
});

console.log(`✨ Ask Board server running at http://localhost:${server.port}`);
