import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleApiRequest } from '../server/handler.js';

function reconstructUrl(req: VercelRequest): string {
  const proto =
    (req.headers['x-forwarded-proto'] as string) || 'https';
  const host =
    (req.headers['x-forwarded-host'] as string) ||
    req.headers.host ||
    'localhost';

  const rawUrl = req.url || '/api/state';
  const parsed = new URL(rawUrl, `${proto}://${host}`);

  // Support vercel.json rewrite `/api/:path*` -> `/api/index?__path=:path*`
  const rewrittenPath = parsed.searchParams.get('__path');
  if (rewrittenPath !== null) {
    parsed.searchParams.delete('__path');
    parsed.pathname = '/api/' + rewrittenPath.replace(/^\/+/, '');
  }

  return parsed.toString();
}

async function toWebRequest(req: VercelRequest): Promise<Request> {
  const fullUrl = reconstructUrl(req);
  const method = req.method || 'GET';

  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) {
      v.forEach((item) => headers.append(k, item));
    } else {
      headers.set(k, v);
    }
  }

  let body: BodyInit | undefined;
  if (method !== 'GET' && method !== 'HEAD') {
    if (req.body !== undefined && req.body !== null) {
      if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) {
        body = req.body as BodyInit;
      } else {
        body = JSON.stringify(req.body);
        if (!headers.has('content-type')) {
          headers.set('content-type', 'application/json; charset=utf-8');
        }
      }
    }
  }

  return new Request(fullUrl, { method, headers, body });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const webReq = await toWebRequest(req);
  const webRes = await handleApiRequest(webReq, {
    realtimeMode: 'poll',
  });

  if (!webRes) {
    res.status(404).json({ error: 'Not Found' });
    return;
  }

  res.status(webRes.status);

  // Forward all headers (including Set-Cookie safely)
  const setCookie = webRes.headers.get('set-cookie');
  webRes.headers.forEach((value, key) => {
    if (key.toLowerCase() === 'set-cookie') return;
    res.setHeader(key, value);
  });
  if (setCookie) {
    res.setHeader('Set-Cookie', setCookie);
  }

  const buf = Buffer.from(await webRes.arrayBuffer());
  res.send(buf);
}
