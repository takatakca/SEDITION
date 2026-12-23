import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { createRegistry } from '../server/privacy-registry.mjs';
// Fictitious data only. One tenant or subject must never read another's request.
test('registry get is isolated by tenant and subject and rejects hostile ids', async () => {
  const url = process.env.SEDITION_TEST_DATABASE_URL;
  assert.ok(url, 'Dedicated test database required');
  const parsed = new URL(url);
  assert.equal(parsed.hostname, '127.0.0.1');
  assert.equal(parsed.pathname, '/sedition_test');
  const schema = 'privacy_isolation_test';
  const setup = new pg.Client({ connectionString: url });
  await setup.connect();
  await setup.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE');
  await setup.query('CREATE SCHEMA ' + schema);
  await setup.query('SET search_path TO ' + schema);
  for (const p of ['001_privacy', '002_privacy_audit', '003_privacy_outbox_retry']) {
    await setup.query(await readFile(new URL('../server/migrations/' + p + '.sql', import.meta.url), 'utf8'));
  }
  await setup.end();
  const pool = new pg.Pool({ connectionString: url, max: 4, options: '-c search_path=' + schema });
  try {
    const registry = createRegistry(pool, { enabled: true });
    const a = { verified: true, tenant: 'tenant-a', subject: 'subject-a' };
    const sameTenantOther = { verified: true, tenant: 'tenant-a', subject: 'subject-b' };
    const otherTenantSameSubject = { verified: true, tenant: 'tenant-b', subject: 'subject-a' };
    const mine = await registry.submit(a, 'deletion');
    assert.equal((await registry.get(a, mine.id)).id, mine.id);
    assert.equal(await registry.get(sameTenantOther, mine.id), null);
    assert.equal(await registry.get(otherTenantSameSubject, mine.id), null);
    for (const bad of ["' OR 1=1 --", mine.id + "'; DROP TABLE privacy_requests;--", '', null, undefined, 42, {}, [mine.id], mine.id.toUpperCase() + 'x']) {
      assert.equal(await registry.get(a, bad), null, String(bad));
    }
    assert.equal((await registry.get(a, mine.id.toUpperCase()))?.id ?? null, mine.id, 'uuid case-insensitive lookup still returns own row');
    for (const bad of [null, {}, { verified: false, tenant: 't', subject: 's' }, { verified: true, tenant: '', subject: 's' }, { verified: true, tenant: 't', subject: 5 }]) {
      await assert.rejects(() => registry.submit(bad, 'access'));
    }
    await assert.rejects(() => registry.submit(a, 'erase_everything'));
    await assert.rejects(() => createRegistry(pool, { enabled: false }).submit(a, 'access'));
    const n = await pool.query('SELECT count(*)::int AS n FROM privacy_requests');
    assert.equal(n.rows[0].n, 1, 'rejected submissions stored nothing');
  } finally {
    await pool.end();
    const c = new pg.Client({ connectionString: url }); await c.connect();
    await c.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE'); await c.end();
  }
});
