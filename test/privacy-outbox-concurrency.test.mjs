import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { createRegistry } from '../server/privacy-registry.mjs';
import { createPrivacyOutboxWorker } from '../server/privacy-outbox-worker.mjs';
// Fictitious data only. Parallel workers must never send the same request twice.
test('parallel outbox workers send each request exactly once', async () => {
  const url = process.env.SEDITION_TEST_DATABASE_URL;
  assert.ok(url, 'Dedicated test database required');
  const parsed = new URL(url);
  assert.equal(parsed.hostname, '127.0.0.1');
  assert.equal(parsed.pathname, '/sedition_test');
  const schema = 'privacy_concurrency_test';
  const setup = new pg.Client({ connectionString: url });
  await setup.connect();
  await setup.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE');
  await setup.query('CREATE SCHEMA ' + schema);
  await setup.query('SET search_path TO ' + schema);
  for (const p of ['001_privacy', '002_privacy_audit', '003_privacy_outbox_retry']) {
    await setup.query(await readFile(new URL('../server/migrations/' + p + '.sql', import.meta.url), 'utf8'));
  }
  await setup.end();
  const pool = new pg.Pool({ connectionString: url, max: 10, options: '-c search_path=' + schema });
  try {
    const registry = createRegistry(pool, { enabled: true });
    const actor = { verified: true, tenant: 'tenant-c', subject: 'subject-c' };
    const ids = [];
    for (const type of ['access', 'correction', 'withdrawal', 'deletion', 'access', 'correction', 'withdrawal', 'deletion', 'access', 'correction']) {
      ids.push((await registry.submit(actor, type)).id);
    }
    const sent = [];
    const mk = () => createPrivacyOutboxWorker({ pool, enabled: true, send: async m => { await new Promise(r => setTimeout(r, 15)); sent.push(m.requestId); } });
    const workers = Array.from({ length: 8 }, mk);
    await Promise.all(workers.map(async w => { for (let i = 0; i < 6; i++) await w.processOne(); }));
    assert.equal(sent.length, ids.length, 'every request sent');
    assert.deepEqual([...new Set(sent)].sort(), [...ids].sort(), 'no duplicates, none missing');
    const left = await pool.query('SELECT count(*)::int AS n FROM privacy_outbox WHERE sent_at IS NULL');
    assert.equal(left.rows[0].n, 0);
  } finally {
    await pool.end();
    const c = new pg.Client({ connectionString: url }); await c.connect();
    await c.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE'); await c.end();
  }
});
