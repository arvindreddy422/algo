# Level 4 — Query optimization & EXPLAIN (ANALYZE, BUFFERS)

## 1. "How Do You Optimize a Slow Query?" (6-Step Interview Answer)
1. **Measure with `EXPLAIN (ANALYZE, BUFFERS)`** (never guess—`EXPLAIN` alone only shows estimates!).
2. **Check `Buffers: shared hit=... read=...`:** High `read` means disk I/O; high `hit` with slow time means scanning too many rows/loops.
3. **Compare `rows=` (estimated) vs `actual rows=`:** If off by 10x–1000x, run `ANALYZE table` or fix correlated-column stats (`CREATE STATISTICS`).
4. **Fix Scan Type:** Replace `Seq Scan` on large tables with `Index Scan` / `Index Only Scan` (make predicates **sargable** and add the right composite/partial index).
5. **Check Join Strategy & Loops:** Watch for `Nested Loop` running an inner scan 100,000 times (`loops=100000`) or `Hash Join` spilling to disk (`Batches: 16` -> raise `work_mem` locally or reduce row width).
6. **Reduce Work Done:** Replace `OFFSET` with keyset pagination, fetch only needed columns, and batch `N+1` queries.

## 2. Sargability (Let the Index Work)
Never wrap an indexed column in a function or arithmetic:

```sql
-- NON-SARGABLE (forces Seq Scan):
WHERE DATE(created_at) = '2026-12-01'
WHERE amount_cents * 100 > 5000

-- SARGABLE (uses B-Tree range scan):
WHERE created_at >= '2026-12-01'::timestamptz
  AND created_at <  '2026-12-02'::timestamptz
WHERE amount_cents > 50
```
Also: `LIKE '%term'` cannot use a standard B-Tree (`pg_trgm` GIN index needed); `LIKE 'term%'` can (with `text_pattern_ops` if non-C locale).

## 3. Scan & Join Algorithms
- **Seq Scan:** Best when reading >10–20% of a table or tiny tables (sequential I/O beats random index jumps).
- **Index Scan / Index-Only Scan:** Best for high selectivity (few rows).
- **Bitmap Index + Bitmap Heap Scan:** Collects matching TIDs into a bitmap, sorts by physical page order, then reads each heap page **once** (great for `OR` / medium selectivity).
- **Nested Loop:** Great for small outer set + indexed inner lookup. Terrible on large unindexed tables.
- **Hash Join:** Builds in-memory hash table of smaller side; great for large unsorted equality joins.
- **Merge Join:** Walks two already-sorted inputs (`O(N+M)`); shines when inputs come from B-Tree indexes.

## Exit Checklist
- Walk through reading `EXPLAIN (ANALYZE, BUFFERS)` top-to-bottom (execution flows bottom-up from child nodes).
- Rewrite 2 non-sargable predicates (`DATE(col)`, `LOWER(email)`, `col + 1`) into sargable forms.
