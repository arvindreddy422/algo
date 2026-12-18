import type { DesignPage } from "./types";

export const systemPages: DesignPage[] = [
  {
    n: 24,
    slug: "three-systems",
    part: "systems",
    title: "The same method, three sizes",
    kicker: "A notes app, a shop, and a clinic. You do not change the method. You meet one new constraint at a time.",
    level: "core",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "Complexity is not a new kind of design. It is the next requirement that the previous tables cannot say. Walk three systems only far enough to see which requirement adds which table. The practice section makes you draw each of them yourself.",
      },
      {
        type: "h",
        text: "Notes",
      },
      {
        type: "p",
        text: "A person writes notes. Two tables: `users`, `notes` with a foreign key and an index on `(user_id, updated_at DESC)` because the screen is “my notes, recent first.” Hard-delete a discarded draft. There is no soft delete until an undo button exists. The next requirement is sharing. A note can have many editors, so a pair table `note_members` appears. The requirement after that is a folder tree, and you add `parent_id` on folders, not a `folder_path` string you will fail to keep in sync. Nothing here wants a second database. One Postgres, bigint identities, a unique email.",
      },
      {
        type: "h",
        text: "A shop",
      },
      {
        type: "p",
        text: "The notes method still starts you: customers and products are nouns, an order is a header, a line is a child. The new facts are the ones from the order and stock pages. The price freezes on the line. The payment has an idempotency key. The stock count drops in the same transaction as the line, with a conditional update. Cancelling an unpaid order is a status. Deleting a product that has been sold is forbidden by the foreign key; you mark the product discontinued so the catalogue hides it and the old line still joins. The queries you write down are: this customer’s orders, the lines of one order, products still for sale. Those are the indexes. You still have one database.",
      },
      {
        type: "h",
        text: "A clinic day",
      },
      {
        type: "p",
        text: "Patients, clinicians, appointments. An appointment is not a status on a patient. It is a row with two foreign keys and a range of time. The new constraint is one a unique key on an id cannot express: this clinician has no two appointments that overlap. You will want an exclusion constraint on the range, and you will want the same idea for a room if rooms can also collide. Cancellation is a status, because the slot’s history matters and the patient may rebook; the exclusion constraint ignores cancelled rows so the time frees up. Patient records are not hard-deleted because a chart from last year is the product. That is retention, and it has a policy. It is not a Y/N column sprinkled everywhere.",
      },
      {
        type: "p",
        text: "Look at what did not change. You still asked for the scandal first. You still put many-to-many in a pair table. You still separated a snapshot (the fee quoted, if you store one) from a cache (a count of today’s appointments, if a screen gets slow). You still refused to delete a row another row must point at. A larger system keeps those habits when the diagrams get crowded. The crowded diagram is why you name each table with a noun you can say in a sentence.",
      },
      {
        type: "callout",
        tone: "say",
        title: "When someone asks how you approach a new system",
        text: "“I write the fact that must never happen, the nouns that have their own life, and the queries the screens run. Tables follow from the relationships. Identity is a bigint unless ids are minted outside this database. I decide delete per table. I index the foreign keys and the list queries. I stay on one Postgres until a number, not a mood, says otherwise.”",
      },
    ],
  },
  {
    n: 25,
    slug: "which-database",
    part: "systems",
    title: "What large systems actually run",
    kicker: "They pick a store for an access pattern and a consistency need. The brand follows. Most of the data stays relational longer than the blog posts suggest.",
    level: "advanced",
    sources: [
      {
        label: "Horizontally scaling Shop with Vitess — Shopify",
        href: "https://shopify.engineering/horizontally-scaling-the-rails-backend-of-shop-app-with-vitess",
      },
      {
        label: "Partitioning GitHub’s relational databases — GitHub",
        href: "https://blog.github.com/engineering/infrastructure/partitioning-githubs-relational-databases-scale/",
      },
      {
        label: "How Discord stores trillions of messages — Discord",
        href: "https://discord.com/blog/how-discord-stores-trillions-of-messages",
      },
      {
        label: "A ledger for money movement — Stripe",
        href: "https://stripe.dev/blog/ledger-stripe-system-for-tracking-and-validating-money-movement",
      },
      { label: "Designing Data-Intensive Applications — Kleppmann", href: "https://dataintensive.net/" },
    ],
    blocks: [
      {
        type: "p",
        text: "A new product does not start by choosing the database a famous company uses. Those companies publish the chapter where the simple store hurt, which makes the unusual tool look like the default. Read the reason they switched, and the data that stayed behind. Then look at your own scandal and your own queries.",
      },
      {
        type: "h",
        text: "What the published stories actually say",
      },
      {
        type: "p",
        text: "Shopify’s Shop app ran on MySQL. They split groups of tables onto separate databases first. When one primary was still too big — terabytes, schema changes that took weeks, background work they had to throttle — they sharded with Vitess, a layer that routes MySQL by a sharding key. The relational model stayed. The operational problem was one writer’s disk and migration time. GitHub’s story rhymes. They grouped tables into schema domains in the application, with checks so a query did not quietly join across a future boundary, and only then moved those domains onto more MySQL clusters, again with Vitess. The design work happened before the new hardware: if two tables are always in one transaction, they are not free to land on different shards.",
      },
      {
        type: "p",
        text: "Discord’s message store is the contrasting pattern. The hot read is the latest messages in one channel, then older pages. The write is an append. They partitioned Cassandra by channel and a time bucket, with time-ordered ids, so one screen is one partition read. There is no transaction that updates a message and a user’s invoice together. Years later the same model moved from a large Cassandra fleet to fewer ScyllaDB nodes because of tail latency and operations, not because the table shape was wrong. If your product is “rows we join and constrain,” that story is not your license to leave Postgres. If your product is “a huge append-only log keyed by one id, read as a range,” it is the shape to study.",
      },
      {
        type: "p",
        text: "Stripe’s public ledger write-up describes an append-only log of money movement, double entry, immutable events, corrections by further events rather than edits. They do not need you to guess the engine. The lesson is the model: a balance you can rebuild, an idempotency key so a retry is not a second payment, and a scandal — money that leaves and does not arrive — that eventual consistency does not get to wave away. A unique key and a transaction are the design. Scale is partitioning by account only after one primary cannot take the writes, and a transfer between two accounts then becomes the cross-shard problem you have to name.",
      },
      {
        type: "h",
        text: "The kinds of store, and the job each one is bad at",
      },
      {
        type: "table",
        caption: "Choose by the job. A second store means a second copy and a way for them to disagree.",
        headers: ["Store", "It earns its place", "It is a bad primary for"],
        rows: [
          ["PostgreSQL or MySQL", "Orders, users, inventory, anything with foreign keys and a scandal you must forbid", "A firehose of events you only ever read by one key, once the write rate and the disk say so"],
          ["A wide-column store (Cassandra, Scylla)", "Huge append-only data, partitioned by the key you always query, tolerant of being slightly stale across keys", "A ledger, a unique email, a join across customers"],
          ["A document store", "A payload that is the unit of work and is loaded whole, with little constraint across documents", "Facts that must match across documents, unique seats, money"],
          ["Redis or similar", "Sessions, rate limits, a hot cache you can lose and rebuild", "The only copy of an order"],
          ["A search engine", "Full text and ranked search", "The source of truth. Rebuild it from the database."],
          ["A warehouse", "Questions over history, by people who are not the checkout path", "The checkout path"],
          ["A globally distributed SQL system", "One dataset, strong transactions, writers in more than one region", "A load you have not measured. You are operating a harder system."],
        ],
      },
      {
        type: "h",
        text: "How a relational design grows up",
      },
      {
        type: "p",
        text: "The sequence people actually survive is dull. One primary and replicas for reads that can stand a little lag. Indexes and query plans before new architecture. Then a split by domain: payments tables move to their own database so a catalogue migration cannot take them down, which is the Shopify and GitHub move. Cross-database foreign keys disappear, so the boundary has to be real. Then sharding one domain by a key you almost always have — shop, user, tenant — and you stop writing queries that join across the key. An outbox table, written in the same transaction as the order, is how you tell another system what happened without lying if the process crashes between the commit and the message. Cache tables and search indexes are rebuilt from the primary, never the reverse.",
      },
      {
        type: "p",
        text: "UUIDs show up here for a precise reason. Once many shards mint ids, a single sequence does not exist. A time-ordered UUID is a primary key you can create anywhere. Introducing it on day one of a single-database product is optional. Introducing a random UUID on day one, because a diagram of a future shard looked serious, is how the first million orders pay for an index layout they did not need.",
      },
      {
        type: "callout",
        tone: "rule",
        title: "For the system you are about to build",
        text: "Postgres until you can name the limit: disk, migration time, write rate, or a query shape that is only ever “the next page of this one key.” Keep constraints on the primary. Add a cache, a search index, or a warehouse as copies. Shard only along a key your queries already have. Do not throw away foreign keys because a company with a different access pattern uses a store that does not have them.",
      },
    ],
  },
  {
    n: 26,
    slug: "partitioning-and-sharding",
    part: "systems",
    title: "Partitioning, sharding keys, and hotspots",
    kicker: "Partition one table to drop old months in milliseconds. Shard across servers only when one primary writer hits disk, memory, or CPU limits.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL table partitioning", href: "https://www.postgresql.org/docs/current/ddl-partitioning.html" },
    ],
    blocks: [
      {
        type: "h",
        text: "Partitioning (single database) vs Sharding (multiple primaries)",
      },
      {
        type: "p",
        text: "**Partitioning** splits one logical table into smaller physical tables inside one PostgreSQL server (`PARTITION BY RANGE (created_at)` or `HASH (tenant_id)`). Hot B-tree indexes stay small enough to fit in RAM, queries prune unrelated partitions, and dropping a 90-day-old partition avoids `DELETE` + `VACUUM` bloat completely.",
      },
      {
        type: "sql",
        caption: "Monthly range partitioning in PostgreSQL. Note that every PRIMARY KEY or UNIQUE constraint must include the partition column.",
        code: `CREATE TABLE webhook_deliveries (
  id bigint GENERATED ALWAYS AS IDENTITY,
  tenant_id bigint NOT NULL,
  created_at timestamptz NOT NULL,
  status text NOT NULL,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE webhook_deliveries_2026_12 PARTITION OF webhook_deliveries
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

-- Instant zero-bloat retention cleanup (no DELETE, no VACUUM):
ALTER TABLE webhook_deliveries DETACH PARTITION webhook_deliveries_2026_09 CONCURRENTLY;
DROP TABLE webhook_deliveries_2026_09;`,
      },
      {
        type: "h",
        text: "Choosing a shard key without creating hotspots",
      },
      {
        type: "table",
        caption: "A bad shard key puts 90% of traffic on one machine or turns every read into a scatter-gather across all shards.",
        headers: ["Shard key candidate", "What happens at scale", "Fix"],
        rows: [
          ["`created_at` (monotonic)", "All writes hit today's shard while older shards sit idle.", "Compound key `(tenant_id, created_at)` or hash prefix."],
          ["`tenant_id` (celebrity skew)", "One massive enterprise tenant saturates a single shard.", "Split large tenants onto dedicated shards or salt `(tenant_id, bucket)`."],
          ["Random `event_id`", "Writes spread evenly, but listing a user's orders scatters to all shards.", "Shard by the main entity you query (`tenant_id` or `user_id`)."],
        ],
      },
    ],
  },
  {
    n: 27,
    slug: "zero-downtime-migrations",
    part: "systems",
    title: "Zero-downtime migrations: expand and contract",
    kicker: "ALTER TABLE can lock out every query behind it. Add nullable, backfill in batches, validate NOT VALID constraints, then swap.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL ALTER TABLE", href: "https://www.postgresql.org/docs/current/sql-altertable.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "Running `ALTER TABLE orders ADD COLUMN ... NOT NULL DEFAULT ...` or `CREATE INDEX` without `CONCURRENTLY` on a busy 50M-row table takes heavy locks and stalls application traffic. Safe production migrations use the **Expand-and-Contract** workflow across small, reversible deploys.",
      },
      {
        type: "sql",
        caption: "Safe PostgreSQL migration playbook: lock_timeout, CONCURRENTLY, and NOT VALID -> VALIDATE CONSTRAINT (avoids holding ACCESS EXCLUSIVE during full-table scan).",
        code: `-- Step 1: Always guard DDL with lock_timeout so it fails fast instead of blocking SELECTs
SET lock_timeout = '2s';
ALTER TABLE orders ADD COLUMN total_cents bigint;

-- Step 2: Build indexes without blocking writes
CREATE INDEX CONCURRENTLY orders_total_idx ON orders (total_cents);

-- Step 3: Add CHECK / FOREIGN KEY as NOT VALID (instant metadata lock),
-- backfill old rows in small batches, then VALIDATE under SHARE UPDATE EXCLUSIVE (non-blocking)
ALTER TABLE orders ADD CONSTRAINT orders_total_nonneg
  CHECK (total_cents >= 0) NOT VALID;

-- ... batch backfill: UPDATE orders SET total_cents = ... WHERE id BETWEEN $lo AND $hi ...

ALTER TABLE orders VALIDATE CONSTRAINT orders_total_nonneg;`,
      },
      {
        type: "table",
        caption: "Expand-and-Contract steps to rename or split a column with zero downtime while old and new app servers overlap.",
        headers: ["Phase", "Database state", "Application code"],
        rows: [
          ["1. Expand", "Add new column `full_name` (nullable).", "Reads old `name`; writes BOTH `name` and `full_name`."],
          ["2. Backfill", "Copy old rows in batches of 1,000–10,000 with sleep between batches.", "Still dual-writing."],
          ["3. Switch reads", "Add `NOT VALID` `NOT NULL` check -> `VALIDATE`.", "Reads `full_name`; stops reading `name`."],
          ["4. Contract", "Drop triggers / old `name` column once old code is gone.", "Reads & writes `full_name` only."],
        ],
      },
    ],
  },
];
