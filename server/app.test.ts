import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import vercelHandler from '../api/index.js';
import { createApiApp } from './app.js';
import { getStorageMode } from './store.js';

test('getStorageMode detects local-file, ephemeral-tmp on Vercel, and redis when KV env vars exist', () => {
  const prevVercel = process.env.VERCEL;
  const prevUrl = process.env.KV_REST_API_URL;
  const prevTok = process.env.KV_REST_API_TOKEN;

  try {
    delete process.env.VERCEL;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    assert.equal(getStorageMode(), 'local-file');

    process.env.VERCEL = '1';
    assert.equal(getStorageMode(), 'ephemeral-tmp');

    process.env.KV_REST_API_URL = 'https://example.upstash.io';
    process.env.KV_REST_API_TOKEN = 'secret-token';
    assert.equal(getStorageMode(), 'redis');
  } finally {
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevUrl === undefined) delete process.env.KV_REST_API_URL;
    else process.env.KV_REST_API_URL = prevUrl;
    if (prevTok === undefined) delete process.env.KV_REST_API_TOKEN;
    else process.env.KV_REST_API_TOKEN = prevTok;
  }
});

test('Vercel api/index handler and createApiApp serve /api/health cleanly', async () => {
  assert.equal(typeof vercelHandler, 'function');

  const app = createApiApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const res = await fetch(`http://127.0.0.1:${addr.port}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { ok: boolean; storageMode: string; aiEnabled: boolean };
    assert.equal(body.ok, true);
    assert.equal(body.storageMode, 'local-file');
    assert.equal(typeof body.aiEnabled, 'boolean');
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
});
