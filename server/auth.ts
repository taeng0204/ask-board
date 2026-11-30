import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { getMetaValue, setMetaValue } from './store.js';

const COOKIE_NAME = 'ask_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexHash] = parts;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(hexHash, 'hex');
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

async function getSessionSecret(): Promise<string> {
  let secret = await getMetaValue('session_secret');
  if (!secret) {
    secret = randomBytes(32).toString('hex');
    await setMetaValue('session_secret', secret);
  }
  return secret;
}

function signPayload(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export async function createSessionCookieHeader(req: Request): Promise<string> {
  const secret = await getSessionSecret();
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const version = (await getMetaValue('session_version')) || '1';
  const payload = Buffer.from(JSON.stringify({ exp, v: version })).toString(
    'base64url'
  );
  const sig = signPayload(payload, secret);
  const token = `${payload}.${sig}`;

  const isSecure =
    req.url.startsWith('https://') ||
    req.headers.get('x-forwarded-proto') === 'https';

  const parts = [
    `${COOKIE_NAME}=${token}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

export function clearSessionCookieHeader(): string {
  return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`;
}

function parseCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return pair.slice(idx + 1).trim();
    }
  }
  return null;
}

export async function isAdminRequest(req: Request): Promise<boolean> {
  const token = parseCookie(req.headers.get('cookie'), COOKIE_NAME);
  if (!token) return false;

  const dotIdx = token.indexOf('.');
  if (dotIdx === -1) return false;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload || !sig) return false;

  const secret = await getSessionSecret();
  const expectedSig = signPayload(payload, secret);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { exp?: number; v?: string };

    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }

    const currentVersion = (await getMetaValue('session_version')) || '1';
    if (parsed.v !== currentVersion) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const hash = await getMetaValue('admin_password_hash');
  if (!hash) return false;
  return verifyPasswordHash(password, hash);
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  const hash = hashPassword(newPassword);
  await setMetaValue('admin_password_hash', hash);
  await setMetaValue('session_version', String(Date.now()));
}

interface RateEntry {
  timestamps: number[];
}

export class RateLimiter {
  private store = new Map<string, RateEntry>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number
  ) {}

  check(key: string): { allowed: boolean; retryAfterSec: number } {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    const entry = this.store.get(key) || { timestamps: [] };
    entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

    if (entry.timestamps.length >= this.maxRequests) {
      const oldest = entry.timestamps[0] ?? now;
      const retryAfterSec = Math.max(
        1,
        Math.ceil((oldest + this.windowMs - now) / 1000)
      );
      this.store.set(key, entry);
      return { allowed: false, retryAfterSec };
    }

    entry.timestamps.push(now);
    this.store.set(key, entry);
    return { allowed: true, retryAfterSec: 0 };
  }
}
