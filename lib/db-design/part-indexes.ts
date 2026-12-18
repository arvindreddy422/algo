import type { DesignPage } from "./types";

export const indexPages: DesignPage[] = [
  {
    n: 13,
    slug: "why-an-index",
    part: "indexes",
    title: "What an index is for",
    kicker: "An index is a sorted copy of some columns, maintained on every write, so a few specific reads do not have to walk the table.",
    level: "core",
    sources: [
      { label: "Use The Index Luke — contents", href: "https://use-the-index-luke.com/sql/table-of-contents" },
      { label: "PostgreSQL — indexes", href: "https://www.postgresql.org/docs/current/indexes.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "Without an index, the database answers a filter by reading the table. That is a sequential scan, and it is the right plan when the table is small or when the filter matches most of the rows. An index is a second structure, usually a B-tree, kept in order by the columns you named. A query that looks up one member by id walks a few pages of the index and jumps to the row. The same index must be updated when you insert, delete, or change an indexed column. You pay that cost on the write path forever.",
      },
      {
        type: "p",
        text: "The primary key is already an index. Unique constraints are indexes. You do not add another index on `id` after declaring the primary key. The indexes you design are for the other ways in: a foreign key you join or delete through, a status you list, a time you sort by, a code you look up.",
      },
      {
        type: "h",
        text: "When you do not add one",
      },
      {
        type: "ul",
        items: [
          "The table is tiny and will stay tiny. Countries. A sequential scan is cheaper than maintaining a tree.",
          "The column barely filters. A boolean that is true for almost every row will not beat a scan. The planner will ignore the index, and you will still pay to maintain it. A partial index, which only contains the rare rows, is the exception.",
          "You are indexing a column because it “might be searched.” Every extra index slows inserts and gives vacuum more to do. Write the query first.",
          "The filter is an expression you did not index. `WHERE lower(email) = $1` does not use an index on `email`. It uses an index on `lower(email)`, or you store the email already normalized and you index that.",
        ],
      },
      {
        type: "p",
        text: "Low cardinality is not a ban. `status` with three values is a poor index by itself if you always want all statuses. It is a fine leading column when the query is “open tickets for this queue, oldest first,” because it cuts the set down and then the index can walk them in order. The next page is about that order. The myth to drop now is “put the most selective column first.” Selectivity matters in a few range cases. It is not the rule. The rule is: which queries have to be able to use this tree.",
      },
      {
        type: "callout",
        tone: "say",
        title: "How to talk about it",
        text: "“This query filters on member_id and then on the open loans. The primary key does not help. I want an index on loans(member_id) , and the partial unique index on open loans already covers ‘is this copy out.’ I would not index returned_on by itself until a query sorts by it.” Then offer to read the plan. An index you cannot attach to a query is a guess.",
      },
      {
        type: "p",
        text: "This book stays at the design of the index: which columns, in which order, partial or not. How a B-tree page splits, and how to read an `EXPLAIN` line by line, lives in the database internals book. You need the design even when you have not memorized the page layout. You confirm the design by reading the plan once the table has real rows. A plan on an empty development table will cheerily scan, and it will lie to you.",
      },
    ],
  },
  {
    n: 14,
    slug: "the-index-you-create",
    part: "indexes",
    title: "The index you actually create",
    kicker: "Equality columns first, then the column you range or sort. A second column that no query uses is just write cost.",
    level: "core",
    sources: [
      {
        label: "Concatenated indexes — Use The Index Luke",
        href: "https://use-the-index-luke.com/sql/where-clause/the-equals-operator/concatenated-keys",
      },
      {
        label: "Most selective first is a myth — Use The Index Luke",
        href: "https://use-the-index-luke.com/sql/myth-directory/most-selective-first",
      },
      {
        label: "PostgreSQL — partial indexes",
        href: "https://www.postgresql.org/docs/current/indexes-partial.html",
      },
      {
        label: "PostgreSQL — multicolumn indexes",
        href: "https://www.postgresql.org/docs/current/indexes-multicolumn.html",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "A composite index is one index on several columns, sorted by the first, then by the second, the way a phone book is sorted by last name and then by first name. You can look up a last name. You can look up a last name and a first name. You cannot look up a first name alone. The database calls this the leftmost prefix. An index on `(queue_id, status, created_at)` serves a filter on queue, on queue and status, and on all three. It does not serve a filter on status alone. If that query matters, it needs a different index, or the column order was wrong.",
      },
      {
        type: "h",
        text: "Order the columns the way the query narrows",
      },
      {
        type: "p",
        text: "Put columns you compare with `=` first. Put the column you compare with a range, or the column you `ORDER BY`, last. “Open tickets in this queue, newest first” wants `(queue_id, status, created_at DESC)` if status is an equality. The planner can jump to that queue and that status and then walk `created_at` already sorted, and it may not need a separate sort at all. Swap `created_at` to the front and the index is sorted by time across every queue. Finding one queue means scattering through the tree. The most selective column being first would have pushed you to the same mistake whenever the selective column is the one you range on.",
      },
      {
        type: "sql",
        caption: "One index for the list screen. A partial unique index for the invariant. The foreign key column is indexed because PostgreSQL will not do it.",
        code: `CREATE INDEX tickets_queue_open
  ON tickets (queue_id, created_at DESC)
  WHERE status = 'open';

CREATE UNIQUE INDEX loans_one_open_per_copy
  ON loans (copy_id)
  WHERE returned_on IS NULL;

CREATE INDEX loans_member
  ON loans (member_id);`,
      },
      {
        type: "h",
        text: "Partial indexes",
      },
      {
        type: "p",
        text: "A partial index contains only the rows that match its `WHERE`. The open-loan index is tiny, because almost every loan is already returned, and it is unique, so it is also the constraint. A query uses it only when the query’s own `WHERE` implies the predicate. `WHERE copy_id = $1 AND returned_on IS NULL` can use `loans_one_open_per_copy`. `WHERE copy_id = $1` cannot. That is a feature: the index answers one question and stays small. It is also why an ORM that forgets the predicate “suddenly” stops using the index.",
      },
      {
        type: "p",
        text: "A unique constraint cannot take a `WHERE`. The partial form has to be a unique index. Remember that when you write an upsert: `ON CONFLICT (copy_id)` does not see a partial index. You repeat the predicate, `ON CONFLICT (copy_id) WHERE returned_on IS NULL`. And a foreign key cannot point at a partial unique index. Point foreign keys at the real primary key.",
      },
      {
        type: "h",
        text: "Covering, and what you still skip",
      },
      {
        type: "p",
        text: "If a query needs only columns that are in the index, PostgreSQL can answer from the index alone. `INCLUDE (email)` adds a column to the leaf without changing the sort. Use it when you have measured an index-only scan that is just short of the columns it needs. Do not `INCLUDE` the whole row out of habit. Wide indexes are write amplification.",
      },
      {
        type: "h",
        text: "Keyset pagination, upserts, and specialized indexes (GIN, FTS, Trigram)",
      },
      {
        type: "sql",
        caption: "Real queries you design indexes for: O(log N) keyset cursor pagination, partial-index upsert, and GIN for JSONB/Full-Text.",
        code: `-- 1. Keyset pagination (never OFFSET 50000 for deep feeds)
-- Requires: CREATE INDEX messages_conv_id_idx ON messages (conversation_id, id DESC);
SELECT id, author_id, body, created_at
FROM messages
WHERE conversation_id = $1
  AND id < $last_seen_id
ORDER BY id DESC
LIMIT 50;

-- 2. Upsert against a partial unique index MUST repeat the WHERE predicate
INSERT INTO users (email, name)
VALUES ('ada@example.com', 'Ada')
ON CONFLICT (email) WHERE deleted_at IS NULL
DO UPDATE SET name = EXCLUDED.name;

-- 3. GIN index for JSONB containment (@>) and full-text search (@@)
CREATE INDEX docs_search_gin ON docs
  USING gin (to_tsvector('english', title || ' ' || body));`,
      },
      {
        type: "table",
        caption: "A design pass over indexes, after the tables exist.",
        headers: ["Look at", "Create"],
        rows: [
          ["Every foreign key you will join or delete by", "An index on that column, in PostgreSQL"],
          ["A lookup by a natural code", "The unique constraint you already needed"],
          ["A list filtered by equalities and sorted by time", "A composite: equalities, then the time"],
          ["A rule about a subset of rows", "A partial unique index"],
          ["A column no query names", "Nothing"],
          ["`WHERE lower(email) = …`", "An expression index, or store the normalized value"],
        ],
      },
      {
        type: "callout",
        tone: "trap",
        title: "One index per column",
        text: "Five single-column indexes are not a composite. The planner might combine them, and it might scan the table. If one query always supplies queue and status together, give it one index in that order. Keep a second index only for a query that does not have the leading column.",
      },
    ],
  },
];
