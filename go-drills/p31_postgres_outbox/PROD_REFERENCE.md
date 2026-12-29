# Production `pgxpool` + `SKIP LOCKED` + `testcontainers-go`

```go
// 1) Pool sizing on startup:
cfg, _ := pgxpool.ParseConfig(os.Getenv("DATABASE_URL"))
cfg.MaxConns = 25
cfg.MinConns = 5
cfg.MaxConnLifetime = 30 * time.Minute
cfg.HealthCheckPeriod = 30 * time.Second
pool, err := pgxpool.NewWithConfig(ctx, cfg)

// 2) Atomic order + outbox insert in 1 tx:
tx, err := pool.Begin(ctx)
defer tx.Rollback(ctx)
_, err = tx.Exec(ctx, `INSERT INTO orders (id, cents, idem_key) VALUES ($1,$2,$3) ON CONFLICT (idem_key) DO NOTHING`, id, cents, key)
_, err = tx.Exec(ctx, `INSERT INTO outbox (id, payload) VALUES ($1,$2)`, evID, payload)
err = tx.Commit(ctx)

// 3) Lease next ready job without blocking other workers (requires partial index on (status, run_at)):
const leaseSQL = `
UPDATE outbox
SET status = 'leased', lease_until = now() + interval '30 seconds', attempts = attempts + 1
WHERE id = (
    SELECT id FROM outbox
    WHERE status = 'ready' AND run_at <= now()
    ORDER BY run_at
    FOR UPDATE SKIP LOCKED
    LIMIT 1
)
RETURNING id, payload;`
```
