import type { Concept } from "../types";

export const indexingConcepts: Concept[] = [
  {
    id: "index-types",
    title: "The scan, the B+ tree, and the indexes that are not trees",
    because: "Finding one order among 50 million by walking the heap reads the whole table, and a B+ tree does not accelerate “this JSON contains this key” or “within 2 km.”",
    expect: {
      sde1: "Put a B+ tree on the column you equality-filter, and explain a sequential scan as reading every page. A scan is the right plan when you need a large fraction of the table.",
      sde2: "Match the index type to the operator: B+ tree for equality, range, and order; hash for equality only; GIN for JSONB, arrays, and full text; GiST for geospatial and range overlap.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "WHERE id = $1 takes seconds, and a tree on the wrong operator does nothing",
        body: "Checkout loads an order by primary key and the planner walks the heap. Someone adds a B+ tree on a JSONB document and a containment query (@>) still scans. Someone adds a hash index for created_at >= $1 and the range cannot use it. The index exists and the slow query remains.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "A single-column B+ tree on the predicate you actually run",
        body: "A B+ tree’s leaves are ordered and linked. Equality is a short walk from the root to one leaf. A range is a walk along the leaves from the start key. A sequential scan reads every heap page. It wins when the predicate matches a large fraction of the rows, because the alternative is random I/O into nearly every page anyway. Index the column in the WHERE of the slow statement, then look at the plan.",
      },
      {
        phase: "Still costly",
        title: "The operator has to be the one the index is ordered by",
        body: "A btree on body does not implement JSONB containment, full-text match, or “nearest point.” A hash index, where the engine offers one, answers equality and has no order, so it cannot serve ORDER BY or a range. Maintaining an index on every insert has a write cost, and an unused index is pure write amplification.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Pick the access method from the operator",
        body: "B+ tree for =, <, >, BETWEEN, and ORDER BY. GIN is an inverted index: token or key to the list of rows. Use it for JSONB @>, array overlap, and full-text @@. GiST stores bounding boxes or similar summaries; PostGIS uses it for distance and intersection, and some range types use it for overlap. GiST can return false positives, so the executor rechecks the heap row. Name the operator in the interview, not only the column.",
        tradeoff: "GIN is slower to update and larger on disk. A write-heavy JSONB column with a GIN index can cost more than the reads it saves. GiST’s recheck shows up as extra heap fetches. A btree remains the default until the predicate is one a btree cannot order.",
      },
    ],
  },
  {
    id: "composite-leftmost",
    title: "Composite order and the leftmost prefix",
    because: "An index on (a, b, c) is not three indexes, and a range predicate in the middle column stops the columns to its right from narrowing the search.",
    expect: {
      sde1: "Index the selective column you equality-filter on every query. A second single-column index is a separate structure, not a free combination.",
      sde2: "Order a composite as equality columns first and the range or sort column last, and say which prefixes the index can serve.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The query filters tenant, status, and a date range, and the index starts with the date",
        body: "WHERE tenant_id = $1 AND status = 'paid' AND created_at >= $2 against an index on (created_at, tenant_id, status). The tree is ordered by time first, so the tenant’s rows are scattered through it. The planner uses a wide slice of the index and filters tenant afterward, or it gives up and scans.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "One index on the column every query already has",
        body: "A single-column index on tenant_id (or user_id) turns “this customer’s orders” into a range of leaf entries. That is the SDE-1 move: the scan went away for the access path you actually have. Two single-column indexes are two structures. A bitmap AND can intersect them, and that is a planner choice, not a promise you should design around.",
      },
      {
        phase: "Still costly",
        title: "Three indexes, three write costs, and a heap fetch of the intersection",
        body: "Bitmap AND of tenant_id and status builds a bitmap of row pointers and then visits the heap. It works at moderate size. Every insert updates all three indexes. The date range is applied late, as a filter, so a tenant with a long history still visits old rows.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Equalities on the left, the range on the right",
        body: "Index (tenant_id, status, created_at). The leftmost prefix rule: the index serves tenant_id, and (tenant_id, status), and the full triple. It does not serve a query that only has status. A range on created_at belongs last, because a range consumes the ordering: columns to the right of a range are not used to descend the tree. If you also ORDER BY created_at and the equalities are fixed, that same index can return rows already sorted.",
        sql: `CREATE INDEX orders_tenant_status_created
  ON orders (tenant_id, status, created_at);`,
        tradeoff: "This composite serves one family of queries. (tenant_id, created_at) serves a different family and will not use status as a seek. Each extra index slows writes. Index the combinations you have measured, not every permutation of the WHERE clause.",
      },
    ],
  },
  {
    id: "covering-indexes",
    title: "Covering indexes and the heap fetch they remove",
    because: "The index finds the row pointers, and then the engine reads the heap once per row to pick up two columns the index could have stored.",
    expect: {
      sde1: "The filter index is the win. Know that a typical index scan then fetches the heap row, and that this is acceptable when few rows come back.",
      sde2: "Add INCLUDE (or rely on InnoDB storing the primary key in every secondary index) so a narrow query can be satisfied from the index, and know when an index-only scan still hits the heap.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "A feed query selects three columns and still random-reads the heap",
        body: "SELECT id, title, created_at FROM posts WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20. An index on user_id finds the pointers. Each pointer is a random heap fetch for title. Twenty posts are fine. Twenty thousand notifications are a storm of random I/O.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Index the filter and accept the heap fetch for a short list",
        body: "The index on user_id removes the sequential scan. Fetching twenty heap tuples that are hot in the buffer pool is cheap. SELECT * cannot be saved by a clever index, because the row is the result. Stop here when the plan’s time is already dominated by something else.",
      },
      {
        phase: "Still costly",
        title: "A wide leaf is a slower index",
        body: "Stuffing every selected text column into the key makes the leaf pages hold fewer rows, so range scans read more pages, and every update of title rewrites the index. Covering a query that returns hundreds of columns is how an index becomes a second copy of the table with none of the benefits.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Cover the narrow query you actually run",
        body: "In Postgres, CREATE INDEX ON posts (user_id, created_at) INCLUDE (title) stores title in the leaf without changing the sort order. The plan can be an Index Only Scan when the visibility map says every tuple on the page is visible to all transactions. After a wave of updates the map is stale and the executor fetches the heap until vacuum refreshes it. In InnoDB every secondary index leaf stores the primary key, so a query that needs only indexed columns plus the primary key avoids the second lookup into the clustered index. Selecting a column that is in neither place does that lookup.",
        sql: `CREATE INDEX posts_user_created_title
  ON posts (user_id, created_at) INCLUDE (title);`,
        tradeoff: "INCLUDE columns do not help you filter or sort; they only avoid the heap fetch. Wider leaves and extra updates are the bill. An index-only scan is a plan you re-check after write bursts, not a guarantee printed on the CREATE INDEX.",
      },
    ],
  },
  {
    id: "explain-analyze",
    title: "Reading EXPLAIN ANALYZE",
    because: "“The query is slow” does not say whether you scanned, which join algorithm ran, or whether the planner’s row guess was fiction.",
    expect: {
      sde1: "Run EXPLAIN, recognize Seq Scan on a large table when you expected a point lookup, and know that ANALYZE actually executes the statement.",
      sde2: "Read actual versus estimated rows, distinguish seq, index, and bitmap heap scans, and pick nested loop, hash, or merge from the sizes on each side.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The endpoint is 800 ms and someone adds an index at random",
        body: "The SQL is two joins and a filter. Staging has a thousand rows and feels fine. Production has fifty million and the p99 blows the budget. An index on a column the predicate never uses changes nothing, and you cannot see that without the plan.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Look for a sequential scan you did not expect",
        body: "EXPLAIN prints the plan the planner would run, with estimated costs and row counts. A Seq Scan on orders for WHERE id = $1 means the predicate did not match an index, often because of a function, a cast, or a missing index. EXPLAIN ANALYZE runs the statement and adds actual time and actual rows. On a write, run it inside a transaction you roll back, or you will mutate the data you were measuring.",
      },
      {
        phase: "Still costly",
        title: "Estimates lie, and the node name is not the whole story",
        body: "A nested loop that the planner thought would probe ten times and actually probes a million times is an estimate problem: stale statistics, a correlated predicate, or a function the planner cannot see through. Reading only “Index Scan” misses a bitmap that rechecks half the table, and misses shared buffer hits versus reads from disk.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Match the node to the shape of the data",
        body: "Seq Scan reads the heap and is the right node when you need a large fraction of it. Index Scan walks the tree and fetches matching heap tuples; it fits a selective predicate. Bitmap Index Scan plus Bitmap Heap Scan collects many pointers, sorts them, and reads the heap more sequentially; it is the middle ground, and a lossy bitmap rechecks. Nested loop: small outer side, indexed lookup on the inner. Hash join: build a table on the smaller side, probe with the larger, and watch for a spill to disk when work_mem is tight. Merge join: both inputs ordered on the join key, which suits large already-sorted ranges. Compare estimated rows to actual rows on every node. A gap of 1000× means the next fix is statistics or a sargable predicate, not another join hint.",
        sql: `EXPLAIN (ANALYZE, BUFFERS)
SELECT o.id
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.tenant_id = $1
  AND o.created_at >= $2;`,
        tradeoff: "ANALYZE executes the query and can hold locks for as long as the statement runs. BUFFERS tells you cache versus disk, which a timing-only plan hides, and the numbers move if you run it twice and warm the cache. Read the first cold run and a warm run as different facts.",
      },
    ],
  },
  {
    id: "sargability",
    title: "Predicates an index is allowed to use",
    because: "An index on created_at is ordered by the raw timestamp. YEAR(created_at) is a different value, and the tree is not sorted by it.",
    expect: {
      sde1: "Rewrite YEAR(created_at) = 2026 into a range, and keep a leading wildcard out of a btree LIKE. Do not wrap the indexed column in a function.",
      sde2: "Add an expression index only for the exact expression the query uses, send full-text or trigram queries to the index that implements them, and remove implicit casts by binding the column’s real type.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The index is there and the plan still scans",
        body: "WHERE YEAR(created_at) = 2026, WHERE LOWER(email) = $1, WHERE name LIKE '%son', and WHERE phone = 4155550100 when phone is text. Each one hides the indexed value. The planner casts the column to compare to the parameter, and a cast on the column is the same problem as a function on the column.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Write the predicate in terms of the stored value",
        body: "created_at >= '2026-01-01' AND created_at < '2027-01-01' can walk a btree. LIKE 'son%' can walk a btree when the index is ordered by raw character prefixes (MySQL’s default, or Postgres with the C collation or text_pattern_ops). LIKE '%son' cannot, because the leaf order starts at the left of the string. Compare email to a value that is already lowercased if that is what you store, or store the lookup form. Bind a timestamp for a timestamp column and text for a text column.",
        sql: `SELECT id FROM orders
WHERE created_at >= TIMESTAMPTZ '2026-01-01'
  AND created_at <  TIMESTAMPTZ '2027-01-01';`,
      },
      {
        phase: "Still costly",
        title: "You still need case-insensitive email, and the range still has a time zone",
        body: "Forcing every writer to store lowercase email is a product rule you can miss in one path. A range on a year is wrong if you compute “1 January” in a different time zone than the business. Leading-wildcard search and “contains this JSON key” are still unsolved by the rewrite, because no range on the raw column expresses them.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Index the expression you refuse to remove, and only that expression",
        body: "CREATE INDEX ON users (LOWER(email)) matches WHERE LOWER(email) = $1 and does not match WHERE email = $1. The query text and the index expression have to be the same. Leading-wildcard and similarity search belong to a trigram GIN index, not a btree. JSONB containment belongs to GIN. Fix the implicit cast at the boundary: a phone number is text, so bind text. Compute the year bounds in the business time zone once, then pass timestamps.",
        sql: `CREATE INDEX users_email_lower ON users (LOWER(email));`,
        tradeoff: "An expression index is another structure to update, and it helps only the statements that repeat the expression. A time-zone bug in the bounds is still a product bug with a very fast plan. Prefer a sargable rewrite when you can change the query; reach for the expression index when the expression is the API.",
      },
    ],
  },
  {
    id: "partial-and-null",
    title: "Partial indexes, expression indexes, and NULL",
    because: "Indexing every row, including the 98 percent that are already done, builds a structure bigger than the query it serves, and NULL never equals NULL.",
    expect: {
      sde1: "An index pays off when it selects a small fraction of the table. UNIQUE does not collapse two missing emails, because NULL is not equal to NULL.",
      sde2: "Use a partial index for the hot slice, an expression index for a transform, and a NOT NULL constraint when the business rule is “this value is required and unique.”",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Workers claim queued jobs, and almost every row is done",
        body: "SELECT … FROM jobs WHERE status = 'queued' ORDER BY run_at. A btree on status is enormous and barely selective: most leaves point at done jobs. Beside that, UNIQUE (email) still allows many users with no email, and the signup bug you wanted to forbid is “two accounts with the same missing email,” which the constraint does not see.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Index a selective predicate, and decide what NULL should mean",
        body: "A btree helps when the predicate matches a small fraction of the rows. Indexing a boolean that is true half the time often loses to a sequential scan, and you should be able to say why. For email: if a user must have one, declare the column NOT NULL and UNIQUE. If a missing email is allowed and two missings are fine, a plain UNIQUE already does that in Postgres, because unique checks treat NULLs as distinct.",
      },
      {
        phase: "Still costly",
        title: "A full index on status still stores the done rows",
        body: "Even a selective query pays to maintain index entries for rows it will never seek. An expression index on LOWER(email) and a partial index on queued jobs solve different problems; stacking them wrong (a unique index that forgets the WHERE) means the constraint does not fire for the rows you care about and fires for the rows you do not.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Index the slice, and write the constraint you mean",
        body: "A partial index stores only the queued jobs and stays small: CREATE INDEX jobs_queued ON jobs (run_at) WHERE status = 'queued'. The query must imply that predicate or the planner will ignore the index. Combine it with an expression when both are real: a unique index on LOWER(email) WHERE deleted_at IS NULL. Postgres still treats NULL keys as distinct, so a partial index on (email) WHERE email IS NULL does not collapse two missing emails. One row with a missing email is a unique index on a constant: CREATE UNIQUE INDEX one_missing_email ON users ((true)) WHERE email IS NULL. MySQL has functional indexes and does not have partial indexes; encode the slice as a generated column or a separate queue table.",
        sql: `CREATE INDEX jobs_queued_idx ON jobs (run_at)
  WHERE status = 'queued';`,
        tradeoff: "A partial index is invisible to queries that do not include its predicate, so a report on done jobs needs a different plan. The predicate is now part of the schema: change status = 'queued' to status = 'ready' in the app and forget the index, and the workers scan again. Partial indexes are a Postgres tool.",
      },
    ],
  },
];
