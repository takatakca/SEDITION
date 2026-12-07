CREATE TABLE privacy_audit (
 request_id uuid PRIMARY KEY REFERENCES privacy_requests(id),
 event text NOT NULL CHECK (event = 'privacy_received'),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE privacy_outbox (
 request_id uuid PRIMARY KEY REFERENCES privacy_requests(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 sent_at timestamptz,
 attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0)
);
CREATE FUNCTION privacy_record_received() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 INSERT INTO privacy_audit(request_id,event) VALUES (NEW.id,'privacy_received');
 INSERT INTO privacy_outbox(request_id) VALUES (NEW.id);
 RETURN NEW;
END;
$$;
CREATE TRIGGER privacy_received AFTER INSERT ON privacy_requests
 FOR EACH ROW EXECUTE FUNCTION privacy_record_received();
