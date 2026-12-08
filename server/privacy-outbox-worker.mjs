const DEFAULT_MAX_ATTEMPTS = 8;
const DEFAULT_BASE_DELAY_MS = 60_000;
const DEFAULT_MAX_DELAY_MS = 6 * 60 * 60_000;

function errorCode(error) {
  const code = typeof error?.code === 'string' ? error.code : 'delivery_failed';
  return /^[A-Za-z0-9_.-]{1,64}$/.test(code) ? code : 'delivery_failed';
}

export function createPrivacyOutboxWorker({
  pool, send, enabled = false, now = () => new Date(), leaseMs = 60_000,
  maxAttempts = DEFAULT_MAX_ATTEMPTS, baseDelayMs = DEFAULT_BASE_DELAY_MS,
  maxDelayMs = DEFAULT_MAX_DELAY_MS,
} = {}) {
  if (!pool || typeof pool.connect !== 'function') throw new TypeError('pool_required');
  if (typeof send !== 'function') throw new TypeError('send_required');
  if (!Number.isInteger(leaseMs) || leaseMs < 1_000) throw new TypeError('invalid_lease');
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > DEFAULT_MAX_ATTEMPTS) throw new TypeError('invalid_max_attempts');

  return {
    async processOne() {
      if (!enabled) return { status: 'disabled' };
      const claimedAt = now();
      const leaseUntil = new Date(claimedAt.getTime() + leaseMs);
      const client = await pool.connect();
      let item;
      try {
        await client.query('BEGIN');
        const selected = await client.query(
          'SELECT request_id, attempts FROM privacy_outbox WHERE sent_at IS NULL AND retry_at IS NOT NULL AND retry_at <= $1 AND (locked_until IS NULL OR locked_until <= $1) AND attempts < $2 ORDER BY created_at, request_id FOR UPDATE SKIP LOCKED LIMIT 1',
          [claimedAt, maxAttempts],
        );
        if (!selected.rows[0]) { await client.query('COMMIT'); return { status: 'empty' }; }
        const row = selected.rows[0];
        const updated = await client.query(
          'UPDATE privacy_outbox SET attempts = attempts + 1, locked_until = $2 WHERE request_id = $1 AND sent_at IS NULL RETURNING request_id, attempts',
          [row.request_id, leaseUntil],
        );
        item = updated.rows[0];
        await client.query('COMMIT');
      } catch (error) {
        try { await client.query('ROLLBACK'); } catch {}
        throw error;
      } finally { client.release(); }

      try {
        await send({ requestId: item.request_id, idempotencyKey: `sedition-privacy-${item.request_id}` });
      } catch (error) {
        const attempt = Number(item.attempts);
        const delay = Math.min(maxDelayMs, baseDelayMs * (2 ** Math.max(0, attempt - 1)));
        const retryAt = attempt >= maxAttempts ? null : new Date(claimedAt.getTime() + delay);
        await pool.query(
          'UPDATE privacy_outbox SET locked_until = NULL, retry_at = $3, last_error = $4 WHERE request_id = $1 AND locked_until = $2 AND sent_at IS NULL',
          [item.request_id, leaseUntil, retryAt, errorCode(error)],
        );
        return { status: retryAt ? 'retry_scheduled' : 'exhausted', attempts: attempt };
      }

      const delivered = await pool.query(
        'UPDATE privacy_outbox SET sent_at = $3, locked_until = NULL, retry_at = NULL, last_error = NULL WHERE request_id = $1 AND locked_until = $2 AND sent_at IS NULL',
        [item.request_id, leaseUntil, now()],
      );
      return { status: delivered.rowCount === 1 ? 'sent' : 'lease_lost', attempts: Number(item.attempts) };
    },
  };
}
