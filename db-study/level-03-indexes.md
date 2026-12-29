# Level 3 — B-Tree, composite, covering, partial & GIN/BRIN

## 1. Index Types by Operator (Name the Operator!)
| Index | Operators Supported | When to Pick |
| --- | --- | --- |
| **B-Tree** (default) | `=`, `<`, `<=`, `>`, `>=`, `BETWEEN`, `IN`, `ORDER BY`, prefix `LIKE 'abc%'` | 90% of queries |
| **GIN** (inverted) | JSONB `@>`, array `@>`, `&&`, full-text `@@` | Tag arrays, JSONB attributes, search |
| **GiST** | Geospatial (`PostGIS`), `tsrange` overlap `&&` | Booking overlaps, nearest neighbor |
| **BRIN** | Min/max per physical page block range | Huge append-only time-series (`created_at` correlates with disk order); 100x smaller than B-Tree |
| **Hash** | `=` only | Rarely needed; B-Tree is usually better |

## 2. Composite Index Rule: **Equality -> Sort -> Range**
An index on `(a, b, c)` works like a phonebook sorted by `a`, then `b`, then `c`:
- **Leftmost prefix:** `(a, b, c)` serves `(a)`, `(a, b)`, and `(a, b, c)`—NOT `(b)` or `(c)` alone!
- **Column order:** Put **equality (`=`)** columns first, then **sort (`ORDER BY`)** or **range (`>`, `BETWEEN`)** column last. Once a range column appears, later columns cannot seek efficiently.

```sql
-- Query: WHERE tenant_id = $1 AND status = 'paid' AND created_at >= $2 ORDER BY created_at DESC
CREATE INDEX idx_orders_tenant_status_created
ON orders (tenant_id, status, created_at DESC);
```

## 3. Covering Indexes (`INCLUDE`) & Index-Only Scans
- `CREATE INDEX idx_orders_cover ON orders (tenant_id, created_at) INCLUDE (total_cents);`
- Lets Postgres answer `SELECT total_cents ...` straight from the index without touching the heap—**provided the page's all-visible bit is set in the Visibility Map** (kept fresh by `VACUUM`!).

## 4. Partial & Expression Indexes
- **Partial index:** Index only the hot subset (`WHERE status = 'pending'`) — smaller tree, faster writes, fits in RAM!
  ```sql
  CREATE INDEX idx_jobs_ready ON jobs (run_at) WHERE status = 'ready';
  ```
- **Expression index:** When querying normalized emails: `CREATE INDEX idx_users_lower_email ON users (lower(email));`

## 5. The Write Cost of Indexes
Every `INSERT`, `DELETE`, and non-HOT `UPDATE` updates **every** index on the table. Drop unused indexes (`pg_stat_user_indexes` where `idx_scan = 0`).

## Exit Checklist
- Order a composite index for `WHERE a = 1 AND b > 10 ORDER BY c` and explain why `c` cannot use index order after range `b`.
- Explain when `Index-Only Scan` still visits the heap (Visibility Map bits dirty before `VACUUM`).
