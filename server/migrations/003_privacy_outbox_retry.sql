-- Durable, bounded retry state for the privacy notification outbox.
-- This migration does not enable sending or configure SMTP.
ALTER TABLE privacy_outbox
  ADD COLUMN retry_at timestamptz DEFAULT now(),
  ADD COLUMN locked_until timestamptz,
  ADD COLUMN last_error text;

UPDATE privacy_outbox
SET retry_at = now()
WHERE sent_at IS NULL AND retry_at IS NULL;

ALTER TABLE privacy_outbox
  ADD CONSTRAINT privacy_outbox_attempts_cap CHECK (attempts <= 8),
  ADD CONSTRAINT privacy_outbox_error_safe CHECK (last_error IS NULL OR last_error ~ '^[A-Za-z0-9_.-]{1,64}$');

CREATE INDEX privacy_outbox_ready_idx
  ON privacy_outbox (retry_at, created_at)
  WHERE sent_at IS NULL AND retry_at IS NOT NULL;
