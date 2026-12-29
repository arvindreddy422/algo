# Level 1 — SQL execution order, joins, NULLs & windows

## 1. Logical Execution Order
SQL executes in this order (not top-to-bottom):
`FROM / JOIN` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` -> `WINDOW` -> `DISTINCT` -> `ORDER BY` -> `LIMIT / OFFSET`

- **Rule:** You cannot reference a `SELECT` alias inside `WHERE` or `HAVING` (use a CTE or repeat the expression).
- **Rule:** Filter early in `WHERE` before `GROUP BY` whenever possible; `HAVING` is only for post-aggregation filters (`HAVING COUNT(*) > 5`).

## 2. Joins & The `LEFT JOIN` Filter Trap
- Putting a right-table filter in `WHERE` turns a `LEFT JOIN` into an `INNER JOIN` because unmatched `NULL` rows fail `WHERE`.
- **Fix:** Put right-table conditions inside `ON` so unmatched left rows stay preserved.

```sql
-- WRONG: drops customers with 0 paid orders
SELECT c.id, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid';

-- RIGHT: keeps all customers, joins only paid orders
SELECT c.id, o.id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid';
```

## 3. Anti-Joins: `NOT EXISTS` vs `NOT IN`
- **Trap:** `WHERE id NOT IN (SELECT user_id FROM bans)` returns **zero rows** if `bans.user_id` contains even a single `NULL` (`x != NULL` evaluates to `UNKNOWN`).
- **Fix:** Always use `NOT EXISTS` (handles `NULL` safely and short-circuits on the first match).

```sql
SELECT u.id
FROM users u
WHERE NOT EXISTS (
    SELECT 1 FROM bans b WHERE b.user_id = u.id
);
```

## 4. Window Functions & Frame Trap
- `ROW_NUMBER()` = unique `1,2,3,4`; `RANK()` = gaps `1,1,3`; `DENSE_RANK()` = no gaps `1,1,2`.
- **Trap:** `LAST_VALUE(x) OVER (PARTITION BY p ORDER BY ts)` defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` — so it returns the **current row**!
- **Fix:** Add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` (or reverse `ORDER BY` with `FIRST_VALUE`).

## 5. `LATERAL` Join for Top-N Per Group
Use `CROSS JOIN LATERAL` when each outer row needs its top-K child rows using an index on `(parent_id, created_at DESC)`:

```sql
SELECT u.id, recent.id AS order_id
FROM users u
LEFT JOIN LATERAL (
    SELECT o.id FROM orders o
    WHERE o.user_id = u.id
    ORDER BY o.created_at DESC
    LIMIT 3
) recent ON true;
```

## Exit Checklist
- Recite logical execution order from `FROM` to `LIMIT`.
- Explain why `WHERE right.col = ...` breaks `LEFT JOIN` and why `NOT IN` breaks on `NULL`.
- Write a Top-N per group query using `ROW_NUMBER()` or `LATERAL`.
