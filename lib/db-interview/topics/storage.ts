import type { Concept } from "../types";

export const storageConcepts: Concept[] = [
  {
    id: "pg-heap-btree",
    title: "PostgreSQL Heap, ctid & B-Tree Index Layout",
    because: "Looking up one order and listing Tuesday’s orders want ordered B-tree leaf pages, while PostgreSQL stores actual row bytes unordered in 8 KB heap pages.",
    expect: {
      sde1: "A selective lookup walks a balanced B-tree of pages; a Seq Scan reads the heap table when a large share of rows matches.",
      sde2: "Explain how every PostgreSQL index leaf points to a physical heap (page, slot) ctid, why random UUIDv4 fragments B-tree indexes, and when HOT updates bypass index writes.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "One row by id, or a day’s orders, out of a 200 GB heap",
        body: "Checkout reads one order. Support lists today’s orders in time order. A sequential pass over a 200 GB heap misses shared_buffers and thrashes disk I/O. Meanwhile, random UUIDv4 inserts scatter across existing B-tree leaves, splitting pages and blowing up index size.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "An ordered B-tree index for selective lookups and ranges",
        body: "A PostgreSQL B-tree (nbtree) keeps internal separator pages and doubly-linked leaf pages sorted by key. Point lookups take 3–4 page hops even on hundreds of millions of rows, and range scans walk linked leaves. When a predicate matches a large fraction of the table (~15–20%+), the planner honestly chooses Seq Scan to read heap pages sequentially instead of bouncing randomly.",
      },
      {
        phase: "Still costly",
        title: "Random index keys trash cache locality and double page splits",
        body: "Unlike time-ordered keys that append cleanly to the rightmost B-tree leaf, random UUIDv4 inserts touch arbitrary leaf pages across the entire tree. Cache hit rates drop because the hot working set of index leaves grows as big as the index itself, and split pages stay ~50–70% full.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Sequential/UUIDv7 keys + heap HOT updates",
        body: "In PostgreSQL, tables are unordered heaps and every index—including the primary key—stores a physical tuple pointer ctid (page, offset). That makes every secondary index lookup a direct heap fetch (or zero heap fetch on Index Only Scan). Prefer BIGINT IDENTITY or time-ordered UUIDv7 for append-friendly B-trees. On hot status/counter columns, avoid indexing the changing column and leave modest fillfactor (e.g. 80–90) so PostgreSQL performs a HOT (Heap-Only Tuple) update right inside the same 8 KB page without touching any B-tree index.",
        tradeoff: "Time-ordered keys concentrate inserts on the rightmost leaf (minor page-latch contention only at extreme insert rates). Random keys spread writes but ruin B-tree cache locality. Lowering fillfactor trades ~10–20% extra disk space for significantly faster HOT updates and lower index bloat.",
      },
    ],
  },
  {
    id: "pg-specialized-indexes",
    title: "B-Tree vs GIN, GiST & BRIN inside PostgreSQL",
    because: "Using B-tree for JSONB containment, full-text search, overlapping ranges, or 10B-row time-series logs builds massive slow indexes—or triggers Seq Scans.",
    expect: {
      sde1: "Name B-tree as the default for equality and range comparisons, and reach for GIN on JSONB or Full-Text Search.",
      sde2: "Contrast B-tree, GIN (inverted lists + pending list), GiST (overlapping ranges/geo + EXCLUDE), and BRIN (tiny block min/max summaries for append-only logs).",
    },
    rungs: [
      {
        phase: "Problem",
        title: "JSONB filters and overlapping booking checks still full-scan",
        body: "You put a B-tree index on payload (JSONB) and run WHERE payload @> '{\"status\":\"paid\"}', or query 2 billion append-only event rows where a 150 GB B-tree exceeds RAM and slows inserts to a crawl.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Match index access method to operator class",
        body: "PostgreSQL supports multiple index engines inside the same database. Use B-tree for =, <, >, BETWEEN, and ORDER BY; use GIN for JSONB (@>, ?) and tsvector (@@) or pg_trgm ILIKE '%term%'; use GiST for tstzrange overlap (&&) and PostGIS geometry.",
      },
      {
        phase: "Still costly",
        title: "GIN write amplification and misplaced BRIN",
        body: "Updating a heavily indexed GIN column is slower on writes because one row may update dozens of inverted posting-list keys (buffered in fastupdate pending list until cleanup flushes). Conversely, putting a tiny BRIN index on randomly ordered user_id columns fails because every 128-page block holds almost the full [min..max] range.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Use BRIN on append-only timestamps, GIN jsonb_path_ops, GiST EXCLUDE",
        body: "On huge append-only event/audit tables correlated with physical insert order, a BRIN index on created_at stores only (min, max) per page range—shrinking a 100 GB B-tree down to a few megabytes while letting queries skip unrelated blocks. For JSONB containment (@>), prefer jsonb_path_ops GIN (smaller and faster than default jsonb_ops). For double-booking prevention, combine GiST with EXCLUDE USING gist (room_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&).",
        sql: `-- Tiny append-only timestamp index (~1000x smaller than B-tree):
CREATE INDEX CONCURRENTLY events_created_brin ON events USING brin (created_at);

-- Fast JSONB containment:
CREATE INDEX CONCURRENTLY orders_meta_gin ON orders USING gin (meta jsonb_path_ops);`,
        tradeoff: "BRIN requires strong physical sort correlation (correlated ~1.0); updates/random deletes degrade it until partitioned or re-clustered. GIN pending-list flushes can cause brief latency spikes unless tuned or paired with partitioned tables.",
      },
    ],
  },
  {
    id: "wal-recovery",
    title: "PostgreSQL WAL, Checkpoints, full_page_writes & fsync",
    because: "Heap pages live dirty in shared_buffers at commit time. If COMMIT lies before WAL hits durable disk, a crash loses receipts you already sent.",
    expect: {
      sde1: "Committed changes are appended sequentially to the Write-Ahead Log (WAL) and flushed with fsync before COMMIT returns success.",
      sde2: "Explain checkpoints bounding WAL replay, torn-page protection via full_page_writes, group commit, and the exact durability loss of synchronous_commit = off.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "A crash mid-write tears an 8 KB heap page—or loses committed rows",
        body: "OS 4 KB disk blocks do not match PostgreSQL’s 8 KB pages, so a sudden power cut can leave half a heap page new and half old. Meanwhile, flushing random dirty heap pages synchronously on every COMMIT would bottleneck throughput to raw disk IOPS.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Log sequentially to WAL and fsync WAL before returning COMMIT",
        body: "PostgreSQL writes every change record to the append-only WAL buffer and fsyncs the WAL segment before telling the client COMMIT succeeded. Dirty heap pages in shared_buffers are flushed asynchronously later in the background.",
      },
      {
        phase: "Still costly",
        title: "Checkpoint bursts vs slow crash recovery",
        body: "Replaying gigabytes of WAL from yesterday takes forever on restart. Running aggressive checkpoints every minute flushes dirty pages constantly and causes huge I/O bursts—especially because full_page_writes logs an entire 8 KB page image the first time any page is modified after each checkpoint.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Spread checkpoints + keep fsync & full_page_writes enabled",
        body: "PostgreSQL replays WAL forward from the latest checkpoint’s REDO pointer; aborted/loser transactions simply lack a commit record and are ignored by MVCC visibility until autovacuum clears their tuples (no separate undo log pass needed). Keep full_page_writes = on (repairs torn 8 KB pages after crash) and fsync = on, raise max_wal_size and checkpoint_completion_target (~0.9) to smooth checkpoint writes, and leave synchronous_commit = on for payments (only relaxing it to off per session/transaction for expendable metrics where ~100ms of recent commits may vanish on crash).",
        tradeoff: "Longer checkpoint intervals smooth write I/O and cut full-page-write WAL volume, at the cost of extra disk space for retained WAL segments and slightly longer crash recovery time.",
      },
    ],
  },
  {
    id: "buffer-pool-layout",
    title: "shared_buffers, OS Page Cache & HOT Updates",
    because: "Every lookup that misses shared_buffers and the Linux page cache pays real storage latency, while unnecessary index writes multiply I/O.",
    expect: {
      sde1: "Hot pages stay cached in PostgreSQL shared_buffers and the OS page cache. Keep shared_buffers (~25% of RAM) separate from an external Redis cache.",
      sde2: "Explain double buffering (shared_buffers + Linux page cache), buffer-ring protection against giant Seq Scans, and how HOT updates eliminate index writes.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "A nightly export evicts hot checkout pages and updates thrash B-trees",
        body: "Checkout reads hot orders fast from memory until an unindexed analytics report runs a 100 GB sequential scan—or frequent non-indexed column updates rewrite multiple B-tree indexes on every row touch.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Tune shared_buffers (~25% RAM) and move analytics off primary",
        body: "Set shared_buffers to ~25% of system RAM and effective_cache_size to ~75% (telling the planner how much combined memory shared_buffers + OS page cache hold). Route heavy analytics to a read replica so the primary’s hot cache stays undisturbed.",
      },
      {
        phase: "Still costly",
        title: "Updating unindexed status still duplicates B-tree entries",
        body: "Because PostgreSQL appends a new tuple version (new ctid) on every UPDATE, normally EVERY index on that table must insert a new pointer to the new ctid—even if none of the indexed columns changed!",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Design for Heap-Only Tuple (HOT) updates + ring buffers",
        body: "PostgreSQL protects shared_buffers automatically during large sequential scans using small circular access-strategy ring buffers so one scan cannot flush the entire cache. Better yet, if an UPDATE touches NO indexed column AND free space remains on the same 8 KB heap page, PostgreSQL performs a HOT update: the old ctid redirects internally on the page and zero index entries are written. Leave fillfactor = 85 on update-heavy tables and drop unused indexes.",
        tradeoff: "Lowering fillfactor leaves ~15% empty space in heap pages upfront (slightly larger table scans), trading disk for dramatic reductions in index bloat, WAL writes, and autovacuum load.",
      },
    ],
  },
  {
    id: "mvcc-bloat",
    title: "MVCC Bloat, Autovacuum, Visibility Map & Wraparound",
    because: "PostgreSQL UPDATE/DELETE creates dead tuples instead of overwriting bytes. If autovacuum falls behind, tables bloat, queries slow down, and Index Only Scans degrade.",
    expect: {
      sde1: "UPDATE creates a new tuple version and leaves the old one behind until VACUUM marks that space reusable. Never leave transactions open idle in transaction.",
      sde2: "Explain how idle transactions or hot_standby_feedback replicas pin xmin horizons, why stale visibility maps ruin Index Only Scans, and what triggers XID wraparound.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Table size triples while row count stays flat—and Index Only Scan slows down",
        body: "Status updates run constantly, disk usage climbs steadily, sequential scans read dead space, and EXPLAIN (ANALYZE) on an Index Only Scan shows Heap Fetches equal to every row returned.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Kill idle-in-transaction sessions and never disable autovacuum",
        body: "Keep transactions brief (never hold BEGIN open across HTTP calls or prompts), enforce idle_in_transaction_session_timeout, and let autovacuum run. Plain VACUUM marks dead space reusable online without blocking reads or writes; VACUUM FULL takes ACCESS EXCLUSIVE and rewrites the whole table.",
      },
      {
        phase: "Still costly",
        title: "Default 20% autovacuum threshold waits far too long on billion-row tables",
        body: "With default autovacuum_vacuum_scale_factor = 0.2, a 500M-row table waits until 100M dead tuples accumulate before vacuuming once—while stale visibility maps force Index Only Scans to visit the heap constantly.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Tune per-table autovacuum, monitor Visibility Map, prevent XID wraparound",
        body: "Lower autovacuum_vacuum_scale_factor (e.g. 0.01–0.02 or fixed threshold) on high-churn tables so dead tuples stay bounded and VACUUM refreshes the Visibility Map (dropping Heap Fetches toward 0 on Index Only Scans). Remember PostgreSQL transaction IDs (xids) are 32-bit circular counters: autovacuum must freeze old tuples before ~2B transactions pass, or Postgres stops accepting writes to avoid wraparound data loss. Watch pg_stat_activity (old xact_start), replication slots, and hot_standby_feedback replicas that pin the oldest xmin horizon.",
        sql: `-- Find bloat, dead tuples & last autovacuum/autoanalyze per table:
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum, last_autoanalyze
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;`,
        tradeoff: "More aggressive autovacuum consumes extra background disk I/O (or use pg_repack to reclaim severe bloat online without VACUUM FULL locks). Ignoring autovacuum buys runaway bloat, stale stats plans, and wraparound emergencies.",
      },
    ],
  },
];
