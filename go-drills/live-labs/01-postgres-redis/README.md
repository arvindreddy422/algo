# Live Lab 01 · Docker Postgres (`pgxpool` + `SKIP LOCKED`) & Redis Lua

## Step-by-Step Run Commands

```bash
cd go-drills/live-labs/01-postgres-redis

# 1. Start live Postgres 17 + Redis 7
docker compose up -d
docker compose ps

# 2. Download pgx/v5 & go-redis/v9 and run live -race integration tests
go mod tidy
go test -race -v ./...

# 3. Inspect the real query plan inside Postgres (watch Partial Index + SKIP LOCKED)
docker compose exec postgres psql -U app -d appdb -c "
EXPLAIN (ANALYZE, BUFFERS)
SELECT id FROM outbox WHERE status = 'ready' AND run_at <= now() ORDER BY run_at, id FOR UPDATE SKIP LOCKED LIMIT 1;
"

# 4. Inspect Redis Lua SHA caching + TTL key
docker compose exec redis redis-cli MONITOR

# 5. Tear down containers and volumes
docker compose down -v
```

## What to Observe & Learn
- Notice `idx_outbox_ready` is a **partial index** (`WHERE status = 'ready'`): sent rows drop out of the index automatically, keeping it tiny.
- Notice `redis.NewScript` runs `EVALSHA` first and auto-falls back to `EVAL` once on `NOSCRIPT`.
