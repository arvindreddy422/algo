# Level 6 — Transactions, isolation levels, locks & SKIP LOCKED

## 1. Isolation Levels in PostgreSQL
| Level | Dirty Read | Non-Repeatable Read | Phantom Read | Serialization Anomaly |
| --- | --- | --- | --- | --- |
| **Read Committed** (PG default) | Never | Possible (each statement gets fresh snapshot) | Possible | Possible |
| **Repeatable Read** | Never | Never (tx-level snapshot; PG also prevents phantoms!) | Never | Possible (write skew -> raises `40001` on concurrent update) |
| **Serializable** (SSI) | Never | Never | Never | Prevented (retries needed on `40001`) |

## 2. The Classic Bug: Lost Update
Two concurrent requests read `balance = 100`, compute `100 - 30 = 70`, and both `UPDATE SET balance = 70` -> `30` vanishes!
**Three Clean Fixes:**
1. **Atomic SQL update:** `UPDATE accounts SET bal = bal - $1 WHERE id = $2 AND bal >= $1;`
2. **Optimistic lock:** `UPDATE ... SET bal = $1, version = version + 1 WHERE id = $2 AND version = $3;` (check `rows_affected == 1`).
3. **Pessimistic row lock:** `SELECT bal FROM accounts WHERE id = $1 FOR UPDATE;` inside a short transaction.

## 3. `FOR UPDATE SKIP LOCKED` (Job Queue / Outbox)
Locks the next eligible row and **skips** rows held by other workers—zero worker contention!

```sql
UPDATE jobs
SET status = 'leased', lease_until = now() + interval '30 seconds'
WHERE id = (
    SELECT id FROM jobs
    WHERE status = 'ready' AND run_at <= now()
    ORDER BY run_at
    FOR UPDATE SKIP LOCKED
    LIMIT 1
)
RETURNING id, payload;
```

## 4. Deadlocks & Lock Ordering
- Deadlock happens when Tx1 holds row A and wants B while Tx2 holds B and wants A. Postgres detects cycles (`deadlock_timeout = 1s`) and aborts one transaction (`40P01`).
- **Prevention:** Always lock multiple rows in deterministic order (`ORDER BY id`) and **never make external HTTP/Kafka calls inside an open SQL transaction**.

## Exit Checklist
- Contrast `Read Committed` vs `Repeatable Read` snapshots in Postgres.
- Fix a lost update three ways (atomic update, optimistic `version`, `FOR UPDATE`).
- Explain why `SKIP LOCKED` needs a matching index on `(status, run_at)`.
