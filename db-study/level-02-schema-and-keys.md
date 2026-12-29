# Level 2 — Schema design, constraints & key choices

## 1. Normalization (1NF -> 3NF) in 3 Lines
- **1NF:** Atomic columns, no comma-separated lists or repeating `item1, item2` columns.
- **2NF / 3NF:** Every non-key column depends on the **whole** primary key and **nothing but** the key (no derived totals or duplicated customer names on `orders`).
- **When to denormalize:** Only after measuring a hot read (`order_items` sum -> cached `orders.total_cents`), and keep the invariant updated inside the same transaction.

## 2. Enforce Invariants in Postgres, Not Only in App Code
App-level `SELECT` -> check -> `INSERT` races under concurrent requests. Put invariants in the schema:
- `UNIQUE (tenant_id, idempotency_key)`
- `CHECK (balance_cents >= 0)`
- `FOREIGN KEY` + `NOT NULL`
- Exclusion constraint (`EXCLUDE USING gist`) for non-overlapping date/room bookings.

## 3. Primary Keys: `BIGINT` vs `UUIDv7` vs `UUIDv4`
| Key Type | Size | B-Tree Locality | Best Use |
| --- | --- | --- | --- |
| `BIGINT GENERATED ALWAYS AS IDENTITY` | 8 B | Sequential append (fast, tiny) | Default internal PK; expose public slug/UUID if needed |
| `UUIDv7` (time-ordered) | 16 B | Sequential append | Distributed client/service ID generation without page splits |
| `UUIDv4` (random) | 16 B | Random leaf inserts -> page splits + WAL bloat | **Avoid as clustered/PK on large write-heavy tables** |

## 4. Money, Timestamps & Deletes
- **Money:** Store `BIGINT` minor units (`amount_cents`) or `NUMERIC(19, 4)`. Never `REAL`/`DOUBLE PRECISION` (floating-point rounding bugs).
- **Timestamps:** Always `TIMESTAMPTZ` (stores UTC instant). Never bare `TIMESTAMP` (loses timezone context).
- **Deletes:** Prefer hard delete + audit/event log or `archived` partition over `deleted_at IS NULL` everywhere (soft deletes complicate `UNIQUE` constraints unless you use `UNIQUE (email) WHERE deleted_at IS NULL`).

## Exit Checklist
- Explain why random `UUIDv4` hurts B-tree cache hit rate and WAL volume compared to `BIGINT`/`UUIDv7`.
- Name 3 invariants that belong in Postgres constraints (`UNIQUE`, `CHECK`, `EXCLUDE`).
