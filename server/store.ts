import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { INITIAL_LESSONS, INITIAL_QUESTIONS } from '../src/shared/curriculum.js';
import type { AttemptRecord, Lesson, Question } from '../src/shared/types.js';
import { hashPassword } from './auth.js';
import { OFFICIAL_ROSTER_VERSION, OFFICIAL_STUDENTS_ROSTER } from './officialRoster.js';

export interface StoredStudent {
  id: string;
  studentCode: string;
  fullName: string;
  className: string;
  passwordHash: string | null;
  createdAt: string;
}

export interface DatabaseState {
  rosterVersion?: string;
  teacherName: string;
  teacherPasswordHash: string | null;
  lessons: Lesson[];
  questions: Question[];
  students: StoredStudent[];
  attempts: AttemptRecord[];
}

export type StorageMode = 'redis' | 'ephemeral-tmp' | 'local-file';

const REDIS_DB_KEY = 'ga-con-cham-chi:db:v1';

function getRedisCredentials(): { url: string; token: string } | null {
  const url = (
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    ''
  ).trim();
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ''
  ).trim();

  if (url && token) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

function isVercelRuntime(): boolean {
  return process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
}

export function getStorageMode(): StorageMode {
  if (getRedisCredentials()) return 'redis';
  if (isVercelRuntime()) return 'ephemeral-tmp';
  return 'local-file';
}

function getFileStorageDir(): string {
  if (isVercelRuntime()) {
    return path.resolve(os.tmpdir(), 'ga-con-cham-chi-data');
  }
  return path.resolve(process.cwd(), 'data');
}

function assertConfinedPath(baseDir: string, targetPath: string): void {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Unsafe storage path detected');
  }
}

function buildOfficialStudents(createdAt: string): StoredStudent[] {
  return OFFICIAL_STUDENTS_ROSTER.map((entry) => ({
    id: `stu-${entry.studentCode.toLowerCase()}`,
    studentCode: entry.studentCode,
    fullName: entry.fullName,
    className: entry.className,
    passwordHash: hashPassword(String(entry.password)),
    createdAt,
  }));
}

function createInitialSeed(): DatabaseState {
  const createdAt = new Date().toISOString();

  return {
    rosterVersion: OFFICIAL_ROSTER_VERSION,
    teacherName: 'Giáo viên Khoa học 4',
    teacherPasswordHash: null,
    lessons: structuredClone(INITIAL_LESSONS),
    questions: structuredClone(INITIAL_QUESTIONS),
    students: buildOfficialStudents(createdAt),
    attempts: [],
  };
}

function migrateIfNeeded(parsed: DatabaseState): { state: DatabaseState; changed: boolean } {
  if (parsed.rosterVersion !== OFFICIAL_ROSTER_VERSION) {
    parsed.rosterVersion = OFFICIAL_ROSTER_VERSION;
    parsed.students = buildOfficialStudents(new Date().toISOString());
    parsed.attempts = [];
    return { state: parsed, changed: true };
  }
  return { state: parsed, changed: false };
}

async function redisGetState(creds: { url: string; token: string }): Promise<DatabaseState | null> {
  const res = await fetch(`${creds.url}/get/${encodeURIComponent(REDIS_DB_KEY)}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${creds.token}`,
    },
  });
  if (!res.ok) {
    throw new Error(`Redis GET failed with status ${res.status}`);
  }
  const body = (await res.json()) as { result?: string | null };
  if (!body.result || typeof body.result !== 'string') {
    return null;
  }
  const parsed = JSON.parse(body.result) as DatabaseState;
  if (!parsed || !Array.isArray(parsed.lessons) || !Array.isArray(parsed.questions)) {
    return null;
  }
  return parsed;
}

async function redisSetState(
  creds: { url: string; token: string },
  state: DatabaseState
): Promise<void> {
  const res = await fetch(creds.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${creds.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['SET', REDIS_DB_KEY, JSON.stringify(state)]),
  });
  if (!res.ok) {
    throw new Error(`Redis SET failed with status ${res.status}`);
  }
}

let cachedLocalState: DatabaseState | null = null;

export async function loadDatabase(): Promise<DatabaseState> {
  const redisCreds = getRedisCredentials();
  if (redisCreds) {
    const existing = await redisGetState(redisCreds);
    if (existing) {
      const migrated = migrateIfNeeded(existing);
      if (migrated.changed) {
        await redisSetState(redisCreds, migrated.state);
      }
      return migrated.state;
    }
    const seed = createInitialSeed();
    await redisSetState(redisCreds, seed);
    return seed;
  }

  // Local disk (or Vercel /tmp ephemeral fallback when KV/Redis isn't linked yet)
  if (cachedLocalState) return cachedLocalState;

  const dataDir = getFileStorageDir();
  const dbFile = path.resolve(dataDir, 'ga-con-db.json');
  assertConfinedPath(dataDir, dbFile);

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (fs.existsSync(dbFile)) {
    try {
      const raw = fs.readFileSync(dbFile, 'utf8');
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed && Array.isArray(parsed.lessons) && Array.isArray(parsed.questions)) {
        const migrated = migrateIfNeeded(parsed);
        if (migrated.changed) {
          await saveDatabase(migrated.state);
        }
        cachedLocalState = migrated.state;
        return cachedLocalState;
      }
    } catch {
      // Fall back to fresh seed if file is corrupted
    }
  }

  cachedLocalState = createInitialSeed();
  await saveDatabase(cachedLocalState);
  return cachedLocalState;
}

export async function saveDatabase(state: DatabaseState): Promise<void> {
  const redisCreds = getRedisCredentials();
  if (redisCreds) {
    await redisSetState(redisCreds, state);
    return;
  }

  const dataDir = getFileStorageDir();
  const dbFile = path.resolve(dataDir, 'ga-con-db.json');
  assertConfinedPath(dataDir, dbFile);

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const tmpFile = path.resolve(dataDir, `ga-con-db.${process.pid}.tmp.json`);
  assertConfinedPath(dataDir, tmpFile);
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpFile, dbFile);
  cachedLocalState = state;
}
