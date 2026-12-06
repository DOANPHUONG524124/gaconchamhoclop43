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
  seededDefaultLessonIds?: string[];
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

const DEFAULT_QUESTION_LESSON_IDS = Array.from(
  new Set(INITIAL_QUESTIONS.map((q) => q.lessonId))
);

function createInitialSeed(): DatabaseState {
  const createdAt = new Date().toISOString();

  return {
    rosterVersion: OFFICIAL_ROSTER_VERSION,
    seededDefaultLessonIds: [...DEFAULT_QUESTION_LESSON_IDS],
    teacherName: 'Giáo viên Khoa học 4',
    teacherPasswordHash: null,
    lessons: structuredClone(INITIAL_LESSONS),
    questions: structuredClone(INITIAL_QUESTIONS),
    students: buildOfficialStudents(createdAt),
    attempts: [],
  };
}

function migrateIfNeeded(parsed: DatabaseState): {
  state: DatabaseState;
  changed: boolean;
  rosterReset: boolean;
} {
  let changed = false;
  let rosterReset = false;

  if (parsed.rosterVersion !== OFFICIAL_ROSTER_VERSION) {
    parsed.rosterVersion = OFFICIAL_ROSTER_VERSION;
    parsed.students = buildOfficialStudents(new Date().toISOString());
    parsed.attempts = [];
    changed = true;
    rosterReset = true;
  }

  const seededSet = new Set(parsed.seededDefaultLessonIds ?? []);
  for (const lessonId of DEFAULT_QUESTION_LESSON_IDS) {
    if (seededSet.has(lessonId)) continue;
    const alreadyHasQuestions = parsed.questions.some((q) => q.lessonId === lessonId);
    if (!alreadyHasQuestions) {
      parsed.questions.push(
        ...structuredClone(INITIAL_QUESTIONS.filter((q) => q.lessonId === lessonId))
      );
    }
    seededSet.add(lessonId);
    changed = true;
  }

  if (changed) {
    parsed.seededDefaultLessonIds = Array.from(seededSet);
  }

  return { state: parsed, changed, rosterReset };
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

// ---------------------------------------------------------------------------
// BÀI LÀM CỦA HỌC SINH: mỗi học sinh có một danh sách (Redis list) riêng.
// Bài mới được thêm bằng LPUSH (một lệnh nguyên tử) nên nhiều học sinh nộp bài
// cùng lúc sẽ KHÔNG ghi đè lẫn nhau như khi ghi lại cả cơ sở dữ liệu.
// ---------------------------------------------------------------------------

const MAX_ATTEMPTS_PER_STUDENT = 1000;

function attemptsKey(studentId: string): string {
  return `ga-con-cham-chi:attempts:v2:${studentId}`;
}

interface RedisPipelineItem {
  result?: unknown;
  error?: string;
}

async function redisPipeline(
  creds: { url: string; token: string },
  commands: string[][]
): Promise<RedisPipelineItem[]> {
  const res = await fetch(`${creds.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${creds.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });
  if (!res.ok) {
    throw new Error(`Redis pipeline failed with status ${res.status}`);
  }
  const body = (await res.json()) as RedisPipelineItem[];
  const failed = Array.isArray(body) ? body.find((item) => item.error) : undefined;
  if (failed) {
    throw new Error(`Redis command error: ${failed.error}`);
  }
  return Array.isArray(body) ? body : [];
}

function parseAttemptList(result: unknown): AttemptRecord[] {
  if (!Array.isArray(result)) return [];
  const parsed: AttemptRecord[] = [];
  for (const raw of result) {
    if (typeof raw !== 'string') continue;
    try {
      const item = JSON.parse(raw) as AttemptRecord;
      if (item && typeof item.id === 'string' && typeof item.studentId === 'string') {
        parsed.push(item);
      }
    } catch {
      // bỏ qua mục hỏng, không làm hỏng cả danh sách
    }
  }
  return parsed;
}

/** Gộp bài làm cũ (nằm trong cơ sở dữ liệu chính) với bài làm mới, bỏ trùng, mới nhất trước. */
function mergeAttempts(legacy: AttemptRecord[], fresh: AttemptRecord[]): AttemptRecord[] {
  const byId = new Map<string, AttemptRecord>();
  for (const item of [...legacy, ...fresh]) {
    if (!byId.has(item.id)) byId.set(item.id, item);
  }
  return Array.from(byId.values()).sort((a, b) =>
    a.submittedAt < b.submittedAt ? 1 : a.submittedAt > b.submittedAt ? -1 : 0
  );
}

/** Lưu MỘT bài làm. Với Redis chỉ thêm đúng bài này, không ghi đè dữ liệu của em khác. */
export async function appendAttempt(db: DatabaseState, attempt: AttemptRecord): Promise<void> {
  const creds = getRedisCredentials();
  if (creds) {
    const key = attemptsKey(attempt.studentId);
    await redisPipeline(creds, [
      ['LPUSH', key, JSON.stringify(attempt)],
      ['LTRIM', key, '0', String(MAX_ATTEMPTS_PER_STUDENT - 1)],
    ]);
    return;
  }
  db.attempts.unshift(attempt);
  await saveDatabase(db);
}

/** Bài làm của một học sinh (mới nhất trước). */
export async function getStudentAttempts(
  db: DatabaseState,
  studentId: string
): Promise<AttemptRecord[]> {
  const legacy = (db.attempts ?? []).filter((a) => a.studentId === studentId);
  const creds = getRedisCredentials();
  if (!creds) return mergeAttempts(legacy, []);

  const [item] = await redisPipeline(creds, [['LRANGE', attemptsKey(studentId), '0', '-1']]);
  return mergeAttempts(legacy, parseAttemptList(item?.result));
}

/** Bài làm của cả lớp (mới nhất trước), dùng cho báo cáo giáo viên. */
export async function getAllAttempts(db: DatabaseState): Promise<AttemptRecord[]> {
  const legacy = db.attempts ?? [];
  const creds = getRedisCredentials();
  if (!creds || db.students.length === 0) return mergeAttempts(legacy, []);

  const items = await redisPipeline(
    creds,
    db.students.map((stu) => ['LRANGE', attemptsKey(stu.id), '0', '-1'])
  );
  const fresh = items.flatMap((item) => parseAttemptList(item.result));
  return mergeAttempts(legacy, fresh);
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
        if (migrated.rosterReset && migrated.state.students.length > 0) {
          await redisPipeline(
            redisCreds,
            migrated.state.students.map((stu) => ['DEL', attemptsKey(stu.id)])
          );
        }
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
