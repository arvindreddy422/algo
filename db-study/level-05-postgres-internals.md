# Level 5 — 8 KB heap pages, MVCC, HOT updates, WAL & vacuum

## 1. PostgreSQL Storage Architecture (Mental Picture)
```mermaid
flowchart LR
  App[Client / Pool] --> Cache[shared_buffers 8KB pages]
  Cache -->|dirty pages on checkpoint| Heap[Heap File 8KB blocks]
  Cache -->|commit flushes WAL| WAL[WAL Segments + fsync]
  Heap -. dead tuples .-> Vac[Autovacuum]
```

- **Heap files** store unordered rows in **8 KB pages** (`ctid = (page_number, slot_offset)`).
- **Indexes are secondary:** In Postgres, non-clustered B-trees map `key -> ctid` (unlike InnoDB's clustered PK -> secondary PK lookup).
- **Dual caching:** `shared_buffers` (~25% of RAM) + OS page cache (~50–70% of RAM).

## 2. MVCC (`xmin`, `xmax`) & Why Readers Don't Block Writers
Every row version (tuple) carries `xmin` (creating transaction ID) and `xmax` (deleting/updating transaction ID):
- **`INSERT`:** Writes new tuple with `xmin = my_txid`, `xmax = 0`.
- **`DELETE`:** Sets `xmax = my_txid` (does NOT physically erase immediately).
- **`UPDATE`:** Marks old tuple `xmax = my_txid` AND inserts a **brand-new tuple**!
- **Result:** Readers take a lightweight snapshot at query/tx start and see only committed tuples visible to their snapshot—so **readers never block writers, and writers never block readers**.

## 3. HOT Updates (Heap-Only Tuples)
- Normally, an `UPDATE` writes a new tuple on a new `ctid`, forcing **every index** on the table to add a pointer.
- **HOT optimization:** If **no indexed column changed** AND the new tuple fits on the **same 8 KB page**, Postgres chains old->new inside the page and **skips updating all indexes**! (`fillfactor = 80–90` leaves headroom on update-heavy tables.)

## 4. Autovacuum, Table Bloat & Wraparound
Because `UPDATE`/`DELETE` leave dead tuples behind:
- **`VACUUM` (and Autovacuum):** Scans pages, marks dead-tuple space reusable (updates FSM & Visibility Map), runs concurrently without blocking reads/writes. Does **not** shrink disk file size back to OS.
- **`VACUUM FULL`:** Rewrites the whole table to shrink file size—takes an **`ACCESS EXCLUSIVE` lock** (blocks all reads/writes!). Avoid in prod; use `pg_repack` instead.
- **Transaction ID Wraparound:** 32-bit XIDs wrap after ~2B transactions. Autovacuum **freezes** old `xmin`s (`relfrozenxid`); if blocked by long-running `idle in transaction` sessions, Postgres eventually refuses writes!

## 5. WAL (Write-Ahead Log) & Checkpoints
1. Before a dirty 8 KB data page hits disk, the change record is written and `fsync`ed sequentially to **WAL** (`COMMIT` only waits on sequential WAL flush, making commits fast!).
2. **`full_page_writes = on`:** First modification to a page after a checkpoint logs the entire 8 KB page image in WAL to protect against torn 4 KB OS/hardware writes on crash.
3. **Checkpoints** flush dirty `shared_buffers` pages to heap files so crash recovery only replays WAL since the last checkpoint.

## Exit Checklist
- Trace what Postgres writes to `shared_buffers`, WAL, heap, and indexes on an `UPDATE`.
- Explain HOT updates, Visibility Map, `VACUUM` vs `VACUUM FULL`, and XID wraparound.
