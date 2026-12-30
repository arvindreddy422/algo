CREATE TABLE IF NOT EXISTS orders (
    id           TEXT PRIMARY KEY,
    amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
    idem_key     TEXT NOT NULL UNIQUE,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS outbox (
    id          BIGSERIAL PRIMARY KEY,
    order_id    TEXT NOT NULL,
    payload     JSONB NOT NULL,
    status      TEXT NOT NULL DEFAULT 'ready', -- ready | leased | sent | dead
    lease_until TIMESTAMPTZ,
    attempts    INT NOT NULL DEFAULT 0,
    run_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Partial index matching WHERE + ORDER BY for FOR UPDATE SKIP LOCKED
CREATE INDEX IF NOT EXISTS idx_outbox_ready
ON outbox (run_at, id)
WHERE status = 'ready';
