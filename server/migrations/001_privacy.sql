CREATE TABLE privacy_requests (
 id uuid PRIMARY KEY,
 tenant text NOT NULL,
 subject text NOT NULL,
 kind text NOT NULL CHECK (kind IN ('access','correction','withdrawal','deletion')),
 status text NOT NULL DEFAULT 'received' CHECK (status IN ('received','review','closed')),
 received_at timestamptz NOT NULL,
 due_at timestamptz NOT NULL,
 CHECK (due_at >= received_at)
);
CREATE INDEX privacy_requests_owner_idx ON privacy_requests (tenant,subject,id);
-- Apply only to an approved isolated database with restricted service credentials.
