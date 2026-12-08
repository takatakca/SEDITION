import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { createRegistry } from '../server/privacy-registry.mjs';
import { createPrivacyOutboxWorker } from '../server/privacy-outbox-worker.mjs';

test('privacy outbox uses leases, bounded retries and opaque idempotency keys', async () => {
  const url = process.env.SEDITION_TEST_DATABASE_URL;
  assert.ok(url, 'Dedicated test database required');
  const parsed = new URL(url);
  assert.equal(parsed.hostname, '127.0.0.1');
  assert.equal(parsed.pathname, '/sedition_test');

  const schema = 'privacy_worker_test';
  const setup = new pg.Client({ connectionString: url });
  await setup.connect();
  await setup.query('CREATE SCHEMA ' + schema);
  await setup.query('SET search_path TO ' + schema);
  const migrations = [
    '../server/migrations/001_privacy.sql',
    '../server/migrations/002_privacy_audit.sql',
    '../server/migrations/003_privacy_outbox_retry.sql',
  ];
  for (const path of migrations) {
    await setup.query(await readFile(new URL(path, import.meta.url), 'utf8'));
  }
  await setup.end();

  const pool = new pg.Pool({ connectionString: url, max: 4, options: '-c search_path=' + schema });
  try {
    const registry = createRegistry(pool, { enabled: true });
    const actor = { verified: true, tenant: 'tenant-a', subject: 'subject-a' };
    const first = await registry.submit(actor, 'access');
    const sent = [];
    const worker = createPrivacyOutboxWorker({
      pool,
      enabled: true,
      send: async message => { sent.push(message); },
    });
    assert.deepEqual(await createPrivacyOutboxWorker({ pool, enabled: false, send: async () => {} }).processOne(), { status: 'disabled' });
    assert.deepEqual(await worker.processOne(), { status: 'sent', attempts: 1 });
    assert.equal(sent.length, 1);
    assert.equal(sent[0].requestId, first.id);
    assert.equal(sent[0].idempotencyKey, 'sedition-privacy-' + first.id);
    const state = await pool.query('SELECT sent_at, attempts, retry_at, locked_until, last_error FROM privacy_outbox WHERE request_id=$1', [first.id]);
    assert.ok(state.rows[0].sent_at);
    assert.equal(Number(state.rows[0].attempts), 1);
    assert.equal(state.rows[0].retry_at, null);
    assert.equal(state.rows[0].locked_until, null);
    assert.equal(state.rows[0].last_error, null);
    assert.deepEqual(await worker.processOne(), { status: 'empty' });

    const retryRequest = await registry.submit(actor, 'correction');
    const t0 = new Date(Date.now() + 2_000);
    await pool.query('UPDATE privacy_outbox SET retry_at=$2 WHERE request_id=$1', [retryRequest.id, t0]);
    let retryNow = t0;
    let calls = 0;
    const retryWorker = createPrivacyOutboxWorker({
      pool, enabled: true, now: () => retryNow, baseDelayMs: 1_000, maxDelayMs: 4_000,
      send: async () => { calls += 1; if (calls === 1) { const error = new Error('private recipient omitted'); error.code = 'ECONNRESET'; throw error; } },
    });
    assert.deepEqual(await retryWorker.processOne(), { status: 'retry_scheduled', attempts: 1 });
    const failedState = await pool.query('SELECT attempts, retry_at, locked_until, last_error FROM privacy_outbox WHERE request_id=$1', [retryRequest.id]);
    assert.equal(Number(failedState.rows[0].attempts), 1);
    assert.equal(new Date(failedState.rows[0].retry_at).getTime(), t0.getTime() + 1_000);
    assert.equal(failedState.rows[0].locked_until, null);
    assert.equal(failedState.rows[0].last_error, 'ECONNRESET');
    retryNow = new Date(t0.getTime() + 1_000);
    assert.deepEqual(await retryWorker.processOne(), { status: 'sent', attempts: 2 });
    assert.equal(calls, 2);

    const exhaustedRequest = await registry.submit(actor, 'deletion');
    const exhaustedWorker = createPrivacyOutboxWorker({
      pool, enabled: true, now: () => new Date(Date.now() + 5_000), maxAttempts: 1, baseDelayMs: 1_000,
      send: async () => { const error = new Error('do not persist this text'); error.code = 'SMTP_TEMP'; throw error; },
    });
    assert.deepEqual(await exhaustedWorker.processOne(), { status: 'exhausted', attempts: 1 });
    const exhaustedState = await pool.query('SELECT attempts, retry_at, last_error FROM privacy_outbox WHERE request_id=$1', [exhaustedRequest.id]);
    assert.equal(Number(exhaustedState.rows[0].attempts), 1);
    assert.equal(exhaustedState.rows[0].retry_at, null);
    assert.equal(exhaustedState.rows[0].last_error, 'SMTP_TEMP');

    const concurrentRequest = await registry.submit(actor, 'withdrawal');
    let releaseSend;
    let enteredSend;
    const entered = new Promise(resolve => { enteredSend = resolve; });
    const gate = new Promise(resolve => { releaseSend = resolve; });
    let concurrentCalls = 0;
    const concurrentWorker = createPrivacyOutboxWorker({
      pool, enabled: true, now: () => new Date(Date.now() + 5_000),
      send: async () => { concurrentCalls += 1; enteredSend(); await gate; },
    });
    const firstAttempt = concurrentWorker.processOne();
    await entered;
    assert.deepEqual(await concurrentWorker.processOne(), { status: 'empty' });
    releaseSend();
    assert.deepEqual(await firstAttempt, { status: 'sent', attempts: 1 });
    assert.equal(concurrentCalls, 1);
    const concurrentState = await pool.query('SELECT sent_at FROM privacy_outbox WHERE request_id=$1', [concurrentRequest.id]);
    assert.ok(concurrentState.rows[0].sent_at);
  } finally {
    await pool.end();
    const cleanup = new pg.Client({ connectionString: url });
    await cleanup.connect();
    await cleanup.query('DROP SCHEMA ' + schema + ' CASCADE');
    await cleanup.end();
  }
});
