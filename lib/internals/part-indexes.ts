import type { BookPage } from "./types";

const pg = "https://www.postgresql.org/docs/current";

export const indexPages: BookPage[] = [
  {
    n: 5,
    slug: "btrees",
    part: "indexes",
    title: "The B+ tree PostgreSQL stores",
    kicker: "The docs say B-tree. The structure is a B+ tree with sibling links.",
    level: "core",
    sources: [
      { label: "PostgreSQL index types", href: `${pg}/indexes-types.html` },
      { label: "nbtree README", href: "https://github.com/postgres/postgres/blob/master/src/backend/access/nbtree/README" },
      { label: "Use The Index, Luke — anatomy of an index", href: "https://use-the-index-luke.com/sql/anatomy" },
    ],
    blocks: [
      {
        type: "p",
        text: "A binary tree of individual keys is the wrong shape for disk. A page holds hundreds of keys, so the tree is short and each step reads one page. PostgreSQL’s default index is that structure: a B+ tree, implemented as a Lehman and Yao B-link tree.",
      },
      {
        type: "figure",
        id: "btree",
        caption: "Separators live in internal pages. Every indexed value lives in a leaf, next to the heap ctid. Leaf pages link to the right-hand sibling, so a range scan walks sideways and a reader can follow a page that split under it.",
      },
      {
        type: "ul",
        items: [
          "Lookup is a short descent, then a scan along the leaves. An 8 kB page holds ~300–400 (`bigint`, `ctid`) pairs, so a 3-level B+ tree indexes ~30–60 million rows, and 4 levels cover billions.",
          "A split cuts a full page in two and posts a new separator (and high key) to the parent. Instead of holding write latches all the way down from the root (latch crabbing), Lehman–Yao B-link right-links let concurrent readers walk sideways to the new sibling without blocking.",
          "The leaf stores the key and a `ctid`. It does not store the rest of the row, unless you added `INCLUDE` columns. Those still live only in the leaves.",
          "The default `fillfactor` for a B-tree is 90, leaving 10% headroom for sequential or near-ordered inserts. Random keys (like UUIDv4) split pages at ~50% full, doubling index size and WAL traffic.",
        ],
      },
      {
        type: "h",
        text: "PostgreSQL Heap + ctid vs InnoDB Clustered Primary Key",
      },
      {
        type: "figure",
        id: "innodb_vs_pg",
        caption: "In MySQL InnoDB, the primary key B+ tree leaf IS the row, so secondary indexes store the PK value and pay a second descent. In PostgreSQL, every index—including the PK—stores a heap ctid.",
      },
      {
        type: "py",
        caption: "Why an 8 kB B+ tree node uses binary search inside the page: once a page is pinned in shared_buffers, finding the separator slot takes ~8 comparisons in L1/L2 cache.",
        code: `from bisect import bisect_right

def find_child_page(separators: list[int], children: list[int], key: int) -> int:
    # Internal node invariant: len(children) == len(separators) + 1
    # Every key in children[i] is < separators[i], and >= separators[i - 1]
    slot = bisect_right(separators, key)
    return children[slot]`,
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-2 sentence",
        text: "It is a B+ tree: all row pointers sit in the leaves, leaves are linked, and internal pages are a sparse directory. PostgreSQL adds right-links so a split does not stall every reader.",
      },
    ],
  },
  {
    n: 6,
    slug: "single-column-index",
    part: "indexes",
    title: "One column, and when the planner walks past it",
    kicker: "An index is useful when it selects few pages. A sequential scan is the right plan when it does not.",
    level: "core",
    sources: [
      { label: "PostgreSQL indexes and WHERE", href: `${pg}/indexes-bitmap-scans.html` },
      { label: "Use The Index, Luke — explain plans", href: "https://use-the-index-luke.com/sql/explain-plan" },
    ],
    blocks: [
      {
        type: "p",
        text: "CREATE INDEX ON orders (user_id) builds a B+ tree on that column. A query with user_id = 42 can descend the tree and open only the heap pages for that user’s rows. A query that needs a large fraction of the table often spends more on random heap fetches than a sequential scan would spend reading the file in order.",
      },
      {
        type: "sql",
        caption: "Build indexes so writers are not blocked. CONCURRENTLY cannot run inside a transaction block. If it fails, it leaves an INVALID index that you drop and rebuild.",
        code: `CREATE INDEX CONCURRENTLY orders_user_idx ON orders (user_id);`,
      },
      {
        type: "ul",
        items: [
          "The planner’s costs are in units of seq_page_cost, which defaults to 1. random_page_cost defaults to 4, from the spinning-disk era. On SSD, teams often set random_page_cost closer to 1.1 so the planner is less afraid of index fetches. Change it from a measured plan, not from a blog.",
          "A function around the column hides a plain index. WHERE lower(email) = lower($1) needs an index on lower(email).",
          "LIKE 'ada%' can use a B-tree in a C locale or with text_pattern_ops. LIKE '%ada' cannot. The leading wildcard has no place to descend.",
          "Statistics come from ANALYZE: most-common values, a histogram, n_distinct, and the correlation between index order and heap order. A stale statistic is why a plan expects 10 rows and reads a million.",
          "Correlated columns fool the planner: if `city = 'Paris'` is 1% and `country = 'FR'` is 1%, Postgres assumes `0.01 * 0.01 = 0.0001` unless you declare `CREATE STATISTICS ... (dependencies)`.",
        ],
      },
      {
        type: "sql",
        caption: "Fix correlated-column row misestimates, inspect unused indexes costing write I/O, and support infix LIKE '%term%' via pg_trgm.",
        code: `-- Teach the planner that city and country are correlated
CREATE STATISTICS users_geo_stats (dependencies, ndistinct)
  ON country, city FROM users;
ANALYZE users;

-- Support leading-wildcard search: LIKE '%ada%'
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX CONCURRENTLY users_name_trgm_idx
  ON users USING gin (name gin_trgm_ops);

-- Find large indexes with zero scans (candidates to DROP INDEX CONCURRENTLY)
SELECT schemaname, relname, indexrelname, idx_scan,
       pg_size_pretty(pg_relation_size(indexrelid)) AS size
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY pg_relation_size(indexrelid) DESC;`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "Selectivity",
        text: "A boolean status column with two values rarely deserves its own index. The same column as the second key of (user_id, status) is a different index, and the next page is about that.",
      },
    ],
  },
  {
    n: 7,
    slug: "composite-indexes",
    part: "indexes",
    title: "Composite indexes",
    kicker: "Column order is the sort order. Equality columns first, then the range or the ORDER BY.",
    level: "core",
    sources: [
      { label: "PostgreSQL multicolumn indexes", href: `${pg}/indexes-multicolumn.html` },
      { label: "Use The Index, Luke — concatenated keys", href: "https://use-the-index-luke.com/sql/where-clause/the-equals-operator/concatenated-keys" },
      { label: "PostgreSQL 18 release notes — skip scan", href: "https://www.postgresql.org/docs/18/release-18.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "An index on (user_id, created_at) is one sorted list, ordered by user and, within a user, by time. It is the phone book: surname, then given name. Every query you care about should match that order.",
      },
      {
        type: "figure",
        id: "composite",
        caption: "user_id = 1 is a single contiguous slice, and created_at is sorted inside it. A predicate on created_at alone is scattered across every user. Design the index for the slice you actually read.",
      },
      {
        type: "sql",
        caption: "Equalities on the left, the range and the sort on the right.",
        code: `CREATE INDEX orders_user_status_created_idx
  ON orders (user_id, status, created_at DESC);

-- uses all three columns to seek, then walks in order
SELECT id, total_cents
FROM orders
WHERE user_id = $1
  AND status = 'paid'
  AND created_at >= now() - interval '30 days'
ORDER BY created_at DESC
LIMIT 50;`,
      },
      {
        type: "ul",
        items: [
          "WHERE user_id = $1 can use this index. The leading column is enough for a slice.",
          "WHERE status = 'paid' alone does not get a tidy slice. The leading column is missing.",
          "Put the columns you compare with = first. Put the range, or the column you ORDER BY, last. A range in the middle stops the later columns from being part of the seek.",
          "PostgreSQL 18 added B-tree skip scan. The planner can probe a later column by skipping through distinct values of an omitted prefix, and EXPLAIN reports Index Searches. It pays when that prefix has few distinct values. It is a safety net. A high-cardinality leading column, such as user_id, gives the scan little to skip. Write the column order for the query.",
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-2 sentence",
        text: "I order the index by the equality columns, then the column I range or sort on. Skip scan might save a query I forgot. I still build the index the query can seek.",
      },
    ],
  },
  {
    n: 8,
    slug: "covering-indexes",
    part: "indexes",
    title: "Covering indexes and index-only scans",
    kicker: "The leaf can answer the query. The visibility map has to agree.",
    level: "core",
    sources: [
      { label: "PostgreSQL index-only scans", href: `${pg}/indexes-index-only-scans.html` },
      { label: "PostgreSQL visibility map", href: `${pg}/storage-vm.html` },
    ],
    blocks: [
      {
        type: "p",
        text: "A normal index scan takes the ctid from the leaf and opens the heap tuple, because the index does not know whether that tuple is visible to your snapshot. An index-only scan skips the heap when two things are true: the leaf holds every column the query needs, and the visibility map says the heap page is all-visible.",
      },
      {
        type: "figure",
        id: "covering",
        caption: "INCLUDE puts status in the leaf without making it part of the search key. After an UPDATE, vacuum is what sets the all-visible bit again. Until then the plan still fetches the heap, and EXPLAIN shows Heap Fetches climbing.",
      },
      {
        type: "sql",
        code: `CREATE INDEX orders_user_created_cover_idx
  ON orders (user_id, created_at DESC)
  INCLUDE (status, total_cents);

SELECT status, total_cents
FROM orders
WHERE user_id = $1
ORDER BY created_at DESC
LIMIT 50;`,
      },
      {
        type: "ul",
        items: [
          "INCLUDE columns are stored in the leaves only. They do not change which predicates can seek. They exist so the query can avoid the heap.",
          "Any modification of the heap page clears the all-visible bit. A table that is updated constantly will show an Index Only Scan with a large Heap Fetches count. That plan is an index scan in disguise.",
          "VACUUM is what sets the bit. The durability pages cover when that vacuum actually runs.",
          "Selecting jsonb payloads or SELECT * pulls the heap anyway. Cover the columns the screen needs.",
        ],
      },
    ],
  },
  {
    n: 9,
    slug: "other-index-types",
    part: "indexes",
    title: "The other index types, in one page",
    kicker: "Name the job. Then name the index. B-tree still covers almost every OLTP predicate.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL index types", href: `${pg}/indexes-types.html` },
    ],
    blocks: [
      {
        type: "table",
        caption: "You should be able to pick the row. You do not need the on-disk format of GiST.",
        headers: ["Type", "Use it when", "Leave it when"],
        rows: [
          ["B-tree", "Equality, range, ORDER BY, and the common unique constraint.", "The predicate is a list of tokens, a shape, or a huge append-only time range where you only ever prune whole blocks."],
          ["Hash", "Equality only. It is crash-safe now, and still rare in plans, because a B-tree does equality too.", "You also sort or range on the column."],
          ["GIN", "Contains-style search: jsonb, arrays, full text. Many keys point at one row.", "A simple user_id equality. GIN is heavier to update."],
          ["GiST", "Overlap and nearest-neighbor: ranges, geometry, some exclusion constraints.", "A scalar primary key."],
          ["BRIN", "A very large table that is physically ordered, usually by time. The index stores a min/max per block range.", "The column is random, such as a uuid primary key. The ranges overlap and the index stops pruning."],
        ],
      },
      {
        type: "sql",
        caption: "Real-world specialized indexes: partial queue index, jsonb GIN (jsonb_path_ops is smaller/faster for @>), GiST range exclusion, and BRIN for append-only time-series.",
        code: `-- Partial B-tree: tiny index over queued rows only
CREATE INDEX jobs_queued_idx ON jobs (id) WHERE status = 'queued';

-- GIN for JSONB containment: WHERE attrs @> '{"plan": "pro"}'
CREATE INDEX accounts_attrs_gin ON accounts USING gin (attrs jsonb_path_ops);

-- GiST exclusion: prevent overlapping bookings for the same room
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings ADD CONSTRAINT no_room_overlap
  EXCLUDE USING gist (room_id WITH =, tstzrange(starts_at, ends_at) WITH &&);

-- BRIN: tiny min/max summary per 64 heap pages (~8 kB each) on ordered logs
CREATE INDEX events_created_brin
  ON events USING brin (created_at) WITH (pages_per_range = 64);`,
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-2 sentence",
        text: "B-tree for the keys I filter and sort. GIN when the column holds many values inside one row. BRIN when the table is physically in order and huge. A partial index when only one status is worth indexing.",
      },
    ],
  },
];
