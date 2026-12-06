import test from 'node:test';
import assert from 'node:assert/strict';
import type { AttemptRecord } from '../src/shared/types.js';
import { appendAttempt, getAllAttempts, getStudentAttempts, loadDatabase } from './store.js';

/**
 * Redis giả trong bộ nhớ, đủ lệnh để chạy lớp lưu trữ: GET, SET, LPUSH, LTRIM, LRANGE, DEL.
 * Mỗi lệnh được thực thi sau một độ trễ ngẫu nhiên để mô phỏng nhiều request đến cùng lúc.
 */
function installFakeRedis() {
  const strings = new Map<string, string>();
  const lists = new Map<string, string[]>();

  function run(cmd: string[]): unknown {
    const [name, key, ...args] = cmd;
    switch (name.toUpperCase()) {
      case 'SET':
        strings.set(key, args[0]);
        return 'OK';
      case 'DEL':
        lists.delete(key);
        strings.delete(key);
        return 1;
      case 'LPUSH': {
        const list = lists.get(key) ?? [];
        list.unshift(args[0]);
        lists.set(key, list);
        return list.length;
      }
      case 'LTRIM': {
        const list = lists.get(key) ?? [];
        lists.set(key, list.slice(Number(args[0]), Number(args[1]) + 1));
        return 'OK';
      }
      case 'LRANGE': {
        const list = lists.get(key) ?? [];
        const end = Number(args[1]);
        return list.slice(Number(args[0]), end === -1 ? undefined : end + 1);
      }
      default:
        throw new Error(`Lệnh Redis giả chưa hỗ trợ: ${name}`);
    }
  }

  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    await new Promise((r) => setTimeout(r, Math.floor(Math.random() * 15)));
    const url = String(input);
    const base = 'https://fake.upstash.io';
    const json = (data: unknown) =>
      new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });

    if (url.startsWith(`${base}/get/`)) {
      const key = decodeURIComponent(url.slice(`${base}/get/`.length));
      return json({ result: strings.get(key) ?? null });
    }
    if (url === `${base}/pipeline`) {
      const commands = JSON.parse(String(init?.body)) as string[][];
      return json(commands.map((c) => ({ result: run(c) })));
    }
    if (url === base) {
      return json({ result: run(JSON.parse(String(init?.body)) as string[]) });
    }
    throw new Error(`URL Redis giả không nhận ra: ${url}`);
  }) as typeof fetch;

  return {
    lists,
    restore() {
      globalThis.fetch = realFetch;
    },
  };
}

function makeAttempt(studentId: string, n: number): AttemptRecord {
  return {
    id: `att-${studentId}-${n}`,
    studentId,
    studentCode: studentId.replace('stu-', '').toUpperCase(),
    studentName: studentId,
    className: '4A',
    lessonId: 'lesson-01',
    lessonTitle: 'Bài 1',
    level: 1,
    attemptNumber: n,
    correctCount: 5,
    firstTryCorrectCount: 4,
    secondTryCorrectCount: 1,
    totalQuestions: 6,
    earnedPoints: 3,
    maxPoints: 3.5,
    rating: 'Hoàn thành tốt',
    stars: 3,
    responses: [],
    submittedAt: new Date(Date.UTC(2026, 11, 6, 7, 0, n)).toISOString(),
  };
}

test('38 học sinh nộp bài cùng lúc: không bài nào bị mất', async () => {
  const prevUrl = process.env.KV_REST_API_URL;
  const prevTok = process.env.KV_REST_API_TOKEN;
  process.env.KV_REST_API_URL = 'https://fake.upstash.io';
  process.env.KV_REST_API_TOKEN = 'token-gia';
  const fake = installFakeRedis();

  try {
    const db = await loadDatabase();
    assert.equal(db.students.length, 38);

    // Mỗi em nộp 3 bài, tất cả 114 bài gửi đồng thời.
    const submissions: Promise<void>[] = [];
    for (const stu of db.students) {
      for (let n = 1; n <= 3; n++) {
        submissions.push(appendAttempt(db, makeAttempt(stu.id, n)));
      }
    }
    await Promise.all(submissions);

    const all = await getAllAttempts(db);
    assert.equal(all.length, 38 * 3, 'Phải còn đủ 114 bài làm');
    assert.equal(new Set(all.map((a) => a.id)).size, 38 * 3, 'Không được trùng bài');

    for (const stu of db.students) {
      const mine = await getStudentAttempts(db, stu.id);
      assert.equal(mine.length, 3, `Em ${stu.studentCode} phải có đủ 3 bài`);
      // mới nhất đứng đầu
      assert.equal(mine[0].attemptNumber, 3);
    }
  } finally {
    fake.restore();
    if (prevUrl === undefined) delete process.env.KV_REST_API_URL;
    else process.env.KV_REST_API_URL = prevUrl;
    if (prevTok === undefined) delete process.env.KV_REST_API_TOKEN;
    else process.env.KV_REST_API_TOKEN = prevTok;
  }
});

test('Bài làm cũ nằm trong cơ sở dữ liệu chính vẫn được đọc cùng bài mới', async () => {
  const prevUrl = process.env.KV_REST_API_URL;
  const prevTok = process.env.KV_REST_API_TOKEN;
  process.env.KV_REST_API_URL = 'https://fake.upstash.io';
  process.env.KV_REST_API_TOKEN = 'token-gia';
  const fake = installFakeRedis();

  try {
    const db = await loadDatabase();
    const stuId = db.students[0].id;
    db.attempts = [makeAttempt(stuId, 1)]; // bài từ phiên bản cũ

    await appendAttempt(db, makeAttempt(stuId, 2));

    const mine = await getStudentAttempts(db, stuId);
    assert.deepEqual(
      mine.map((a) => a.attemptNumber),
      [2, 1]
    );
  } finally {
    fake.restore();
    if (prevUrl === undefined) delete process.env.KV_REST_API_URL;
    else process.env.KV_REST_API_URL = prevUrl;
    if (prevTok === undefined) delete process.env.KV_REST_API_TOKEN;
    else process.env.KV_REST_API_TOKEN = prevTok;
  }
});
