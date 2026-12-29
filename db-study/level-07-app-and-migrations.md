# Level 7 — N+1 batching, keyset pagination, pooling & zero-downtime DDL

## 1. Fix N+1 Queries & `OFFSET` Pagination
- **N+1:** Loading 50 orders then running 50 `SELECT * FROM users WHERE id = $1` -> replace with 1 `JOIN` or `WHERE id = ANY($1)` (`pgx` array param).
- **`OFFSET 100000`:** Scans and discards 100,000 rows every page!
- **Keyset (Cursor) Pagination:** Constant O(log N) seek using `(created_at, id)` composite index:
  ```sql
  SELECT id, created_at FROM orders
  WHERE (created_at, id) < ($1, $2)
  ORDER BY created_at DESC, id DESC
  LIMIT 20;
  ```

## 2. Connection Pooling & PgBouncer Traps
- Each Postgres backend is an OS process (~5–10 MB RAM + context-switch overhead). Never allow 50 Go pods x 50 conns = 2,500 direct DB connections!
- **App pool (`pgxpool`):** Cap `MaxConns` across pods below DB `max_connections` (e.g., 10–20 per pod).
- **PgBouncer Transaction Mode:** Multiplexes thousands of app clients onto ~50–100 DB connections by returning the server conn after every `COMMIT`. **Trap:** Session-level state (`SET`, `LISTEN/NOTIFY`, session advisory locks, `TEMP TABLE`, prepared statements unless protocol-supported) breaks across transactions!

## 3. Zero-Downtime Migrations (DDL Safety)
`ALTER TABLE` or `CREATE INDEX` without care takes `ACCESS EXCLUSIVE` / `SHARE` locks and queues behind slow reads—blocking ALL new reads/writes!
- **Safe Index:** `CREATE INDEX CONCURRENTLY idx_name ON tbl (col);` (does not block writes; cannot run inside a transaction block; verify `indisvalid = true`).
- **Safe Lock Guard:** Always prefix migrations with `SET lock_timeout = '2s'; SET statement_timeout = '10s';` so a blocked DDL fails fast instead of taking down the API!
- **Safe Constraint (`CHECK` / `FK`):**
  1. `ALTER TABLE orders ADD CONSTRAINT chk_pos CHECK (amount > 0) NOT VALID;` (fast metadata lock; validates new writes only)
  2. `ALTER TABLE orders VALIDATE CONSTRAINT chk_pos;` (scans existing rows under `SHARE UPDATE EXCLUSIVE`—reads & writes keep running!)
- **Safe Column Drop:** Expand-and-contract across 2 deploys (stop reading/writing column in app -> drop column later).

## 4. Transactional Outbox (No Dual Writes)
Write the business row (`orders`) AND an `outbox` event row inside **one SQL transaction**, then let async workers relay `outbox` via `SKIP LOCKED` to Kafka/webhooks.

## Exit Checklist
- Write a keyset pagination query with a tie-breaker (`id`).
- List the 4 steps for a zero-downtime `CHECK` constraint or index migration.
