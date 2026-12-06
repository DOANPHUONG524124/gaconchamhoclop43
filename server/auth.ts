import crypto from 'node:crypto';
import type { AuthRole, AuthUser } from '../src/shared/types.js';

function resolveSessionSecret(): { secret: string; stable: boolean } {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 16) {
    return { secret: explicit, stable: true };
  }

  // Vercel chạy nhiều instance serverless: nếu mỗi instance tự sinh khóa ngẫu nhiên
  // thì token đăng nhập ở instance này sẽ bị instance khác từ chối (lỗi 401).
  // Vì vậy khi thiếu SESSION_SECRET, ta dẫn xuất một khóa ỔN ĐỊNH từ một bí mật
  // khác đã được cấu hình sẵn (token Redis hoặc mật khẩu giáo viên).
  const anchor = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.TEACHER_PASSCODE ||
    ''
  ).trim();
  if (anchor.length >= 8) {
    const derived = crypto
      .createHmac('sha256', 'ga-con-cham-chi:session:v1')
      .update(anchor)
      .digest('hex');
    return { secret: derived, stable: true };
  }

  return { secret: crypto.randomBytes(32).toString('hex'), stable: false };
}

const resolvedSecret = resolveSessionSecret();
const SESSION_SECRET = resolvedSecret.secret;

/** true nếu khóa ký token giống nhau giữa các lần khởi động / các instance. */
export function isSessionSecretStable(): boolean {
  return resolvedSecret.stable;
}

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function constantTimeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer to avoid timing leak on length mismatch
    const dummy = Buffer.alloc(bufA.length);
    crypto.timingSafeEqual(bufA, dummy);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

interface TokenPayload {
  id: string;
  role: AuthRole;
  displayName: string;
  studentCode?: string;
  className?: string;
  exp: number;
}

export function createSessionToken(user: AuthUser): string {
  const payload: TokenPayload = {
    ...user,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string): AuthUser | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  if (!constantTimeStringEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    if (parsed.role !== 'student' && parsed.role !== 'teacher') {
      return null;
    }
    return {
      id: parsed.id,
      role: parsed.role,
      displayName: parsed.displayName,
      studentCode: parsed.studentCode,
      className: parsed.className,
    };
  } catch {
    return null;
  }
}

export function getEnvTeacherPasscode(): string | null {
  const raw = process.env.TEACHER_PASSCODE;
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  return null;
}
