import type { Concept } from "../types";

export const schemaConcepts: Concept[] = [
  {
    id: "normalization",
    title: "Normal form, then a deliberate copy",
    because: "The customer’s email copied onto every order goes stale on one row and not the others, and a report cannot tell which copy is real.",
    expect: {
      sde1: "Put a transactional schema in third normal form and name the anomaly you removed: update, insert, or delete.",
      sde2: "Denormalize a read path on purpose, and say which writer keeps the copy honest. Prefer copying facts that will not change (price at purchase) over live attributes (current email).",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The order row is also a spreadsheet of items and a copy of the customer",
        body: "An orders table with item1, item2, item3 cannot answer “how many units of this SKU.” customer_email on every order means a support edit fixes one order and leaves the rest. city stored beside customer_zip means a postal change is an update across every order that happened to know the old city.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "1NF, then 2NF, then 3NF",
        body: "First normal form: one value per cell, so items become order_items rows. Second normal form, for a composite key such as (order_id, sku): a column that depends on only part of that key moves off the item row. Customer belongs to the order, not to one SKU. Third normal form: a column that depends on another non-key column moves away. City depends on the zip (or on the customer), not on the order. What remains on the order is data about that order.",
      },
      {
        phase: "Still costly",
        title: "The product page now joins eight tables, ten thousand times a second",
        body: "The write anomalies are gone. The read pays for them. A shipment view joins orders, items, addresses, carriers, and users. A counter of “items in the cart” is a COUNT on every badge render. The normal schema is the system of record, and it is a poor cache.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Copy what readers need, and decide how fresh the copy is",
        body: "Denormalize a read model: a shipment_summary row, a maintained counter, a JSON snapshot of the address as it was at purchase. The snapshot is not a violation. It is a fact about the order, and it should not change when the customer moves house. Live attributes (the email you will send to tomorrow) stay in one place. Update the copy in the same transaction when the read must match the write, or rebuild it asynchronously when a lag is acceptable.",
        tradeoff: "A forgotten writer leaves the copy lying. Every extra write path is a bug you have to test. Immutable facts are the copies that stay cheap. Live attributes copied into five tables will diverge the first time a new code path updates only the user row.",
      },
    ],
  },
  {
    id: "relationships-hierarchies",
    title: "One-to-many, many-to-many, and a tree",
    because: "A tag shared by many posts is not a comma-separated column, and “every folder under this folder” is not a single parent_id lookup.",
    expect: {
      sde1: "Model one-to-many with a foreign key on the child, and many-to-many with a junction table whose primary key is the pair.",
      sde2: "Pick adjacency list, materialized path, or closure table from which read is hot and what a move costs.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Posts have many tags, and folders contain folders",
        body: "A tags column of “sql, indexes, sql” cannot be constrained, cannot be indexed as a set, and counts sql twice. A folder tree stored as a parent_id answers “who is my parent” and “who are my direct children.” The file browser asks for the whole subtree and the breadcrumb.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "A foreign key for one-to-many, a junction row for many-to-many",
        body: "comments.order_id references orders. Deleting an order is then a real decision (cascade the comments, or restrict). post_tags(post_id, tag_id) has both foreign keys and a primary key on the pair, so the same tag cannot attach twice. Columns that describe the link (tagged_at, tagged_by) live on the junction, which is why it is a table.",
        sql: `CREATE TABLE post_tags (
  post_id bigint NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  tag_id  bigint NOT NULL REFERENCES tags(id) ON DELETE RESTRICT,
  tagged_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, tag_id)
);`,
      },
      {
        phase: "Still costly",
        title: "An adjacency list makes the write easy and the subtree a walk",
        body: "parent_id is one update when you move a folder, and a recursive query when you list descendants. A breadcrumb is a walk up. A deep tree on a request path is the recursive CTE from the SQL section, paid on every page view. A path string stored only in the app will drift from parent_id the first time one of them is updated alone.",
      },
      {
        phase: "Better fix",
        title: "A materialized path makes the subtree a prefix search",
        body: "Store path as /1/4/9/. Descendants are LIKE '/1/4/%' or, better, a text range that can use a btree. Reads of a subtree are one index range. Moving a folder rewrites the path of every descendant. A cycle is a path that contains itself, and the writer has to refuse it.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Choose the tree by the operation you do most",
        body: "Keep the adjacency list when you read the parent or the direct children and moves must be one row. Use a materialized path when subtree reads dominate and moves are rare. Use a closure table (ancestor_id, descendant_id, depth) when you need “all descendants” and “all ancestors” as indexed lookups and you can afford, on insert, one row per ancestor. The closure row has a composite primary key and an index for each direction you query.",
        tradeoff: "The closure table writes more on every insert and every move (delete the old ancestor links, insert the new ones) inside one transaction. It is the wrong shape for a tree that is rewritten constantly and read rarely. Adjacency list remains optimal for “my parent” and “my children.”",
      },
    ],
  },
  {
    id: "keys-and-integrity",
    title: "Keys, cascades, and where new rows land in the index",
    because: "A primary key that is a random UUID scatters inserts across the B+ tree, and a foreign key with no delete rule either orphans rows or wipes invoices when someone deletes a user.",
    expect: {
      sde1: "Use a surrogate key, a NOT NULL foreign key, and an explicit ON DELETE. Add CHECK for invariants the application used to “remember.”",
      sde2: "Choose BIGSERIAL, UUIDv7, or ULID for insert locality, and use partial unique indexes when the uniqueness rule is “among the live rows.”",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Deleting a user either fails mysteriously or destroys their invoices",
        body: "orders.user_id points at a user who is gone, and the join drops the money. Or ON DELETE CASCADE was copied from a tutorial and deleting a test user removes real invoices. Separately, UUIDv4 primary keys on a busy InnoDB table insert into random leaf pages, split them, and the buffer pool stops holding a working set.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "A narrow surrogate key and a delete rule you chose",
        body: "bigint generated by identity (or BIGSERIAL) is the internal primary key. The foreign key is NOT NULL when the relationship is required. ON DELETE RESTRICT on money: the database refuses to delete a user who still has invoices. ON DELETE CASCADE only for rows that are parts of the parent (order items die with the order). CHECK (amount > 0) and CHECK (status IN ('pending','captured','refunded')) keep a bad write out even when it bypasses the app.",
      },
      {
        phase: "Still costly",
        title: "Sequential keys coordinate, and random keys split pages",
        body: "A single serial sequence is a coordination point if you ever write the table from more than one primary, and the ids are guessable in URLs. UUIDv4 fixes uniqueness and leaks less, and as a clustered primary key it turns every insert into a random I/O. A UNIQUE (email) in Postgres also treats NULLs as distinct, so “optional but unique” still allows many rows with no email.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Time-ordered public ids, and a unique index that matches the rule",
        body: "Keep a bigint or a time-ordered id (UUIDv7 or ULID) as the key the B+ tree appends. UUIDv7 is a standard layout; ULID is the same idea in a 26-character form. If the id appears in a URL and you need opacity, generate a time-ordered id and accept that it leaks creation time, or store a separate random token for the outside world while the clustered key stays ordered. Partial unique indexes express “one live email”: UNIQUE (email) WHERE deleted_at IS NULL. That index is what ON CONFLICT must name, predicate included.",
        sql: `CREATE UNIQUE INDEX users_live_email
  ON users (email)
  WHERE deleted_at IS NULL;

ALTER TABLE orders
  ADD CONSTRAINT orders_amount_pos CHECK (amount > 0);`,
        tradeoff: "Time-ordered keys append to the rightmost leaf, which is friendly to page splits and can hotspot that one page at extreme insert rates. Random keys spread the writes and fragment the index. Pick the failure you can survive. Partial indexes are Postgres; MySQL expresses a slice with a generated column or a separate table.",
      },
    ],
  },
  {
    id: "soft-delete",
    title: "Soft delete, and the unique key it breaks",
    because: "deleted_at hides a row from the app and leaves it visible to the unique index, so the same person cannot sign up again.",
    expect: {
      sde1: "Explain soft delete versus a real DELETE, and explain why a unique email still collides with the deleted row.",
      sde2: "Use a partial unique index, a tombstone, or anonymization, and say which queries must filter the deleted rows.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The user deleted their account and the signup says the email is taken",
        body: "You set deleted_at so orders can still join to the user. The unique index on email includes that row. The next signup inserts the same email and fails. A query that forgets WHERE deleted_at IS NULL shows the ghost in search.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Know which tool you reached for",
        body: "A soft delete keeps the row so foreign keys and history still resolve. A hard delete removes it and forces a decision on children (restrict or cascade). For the signup bug, the candidate has to say the unique index does not know that deleted_at means “gone.” Filtering in the application is not a constraint.",
      },
      {
        phase: "Still costly",
        title: "A partial unique index fixes signup and does not fix forgotten filters",
        body: "UNIQUE (email) WHERE deleted_at IS NULL lets the address be registered again, and two deleted rows may share an email. Every read path still has to exclude deleted rows. One report will forget. The deleted row is also still in every index that is not partial, so the table never shrinks.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Tombstone or anonymize, depending on what must still join",
        body: "If orders must keep a stable user id, anonymize the PII in place (or drop the encryption key) and leave the surrogate key. The live unique index then sees a NULL or a scrubbed email, and you add the partial unique index so a real email is unique among live people. If the identifier itself must be reusable and you do not need the old row, move the email to a small tombstone table and delete the live row so the unique constraint on users is about users. A view that filters deleted_at can sit in front of the app, with the constraint doing the real work.",
        tradeoff: "Anonymization cannot be undone and may be exactly what a retention rule requires. A tombstone is an extra write on the delete path and a second place to check “has this email existed.” A flag plus a partial index is the smallest change and the easiest query to get wrong.",
      },
    ],
  },
  {
    id: "ledger",
    title: "A balance you can rebuild",
    because: "Updating balance = balance - 40 destroys the reason the number changed, and a bad deploy cannot be replayed.",
    expect: {
      sde1: "Keep an audit table of who changed what, and treat a missing audit write as a bug in that design.",
      sde2: "Make the append-only ledger the source of truth and the balance a projection, with corrections as new rows.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The balance is wrong and the row only shows the latest number",
        body: "accounts.balance is updated in place. A worker decrements twice. Support can see 60 where yesterday there were 100, and nothing on the row says which orders did it. Restoring last night’s backup rolls back every other customer too.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Write an audit row beside the update",
        body: "In the same transaction, update the balance and insert into account_audit (account_id, old_balance, new_balance, reason, actor, at). You can answer “who did this.” The balance column stays the source of truth for reads.",
      },
      {
        phase: "Still costly",
        title: "The audit is optional, and a missed code path drifts forever",
        body: "Any writer that updates the balance and skips the audit (an admin script, a backfill) creates a hole you cannot see until someone asks. Corrections overwrite the balance again. Rebuilding “what should the balance be” means trusting a log that was never the authority.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Append a fact. Derive the balance.",
        body: "A ledger row is immutable: account_id, a signed amount, an idempotency key, posted_at. You do not update it. The balance is SUM(amount) or a projection updated from the rows this statement just inserted, so a retry that conflicts on the idempotency key does not debit twice. A mistake is a reversing entry, which itself has an idempotency key. The same shape is an event row for a shipment: state changes are inserts, and “current state” is the latest event or a projection.",
        sql: `WITH inserted AS (
  INSERT INTO ledger (account_id, amount, idempotency_key)
  VALUES ($1, -40.00, $2)
  ON CONFLICT (idempotency_key) DO NOTHING
  RETURNING account_id
)
UPDATE balances b
SET amount = b.amount - 40.00
FROM inserted
WHERE b.account_id = inserted.account_id;`,
        tradeoff: "SUM over a long ledger is a read you will not do on the request path, so the projection exists, and the projection can be rebuilt from the ledger. You give up in-place edits. The insert and the projection update belong in one transaction or the badge and the ledger disagree.",
      },
    ],
  },
  {
    id: "polymorphic",
    title: "A comment that can belong to two kinds of parents",
    because: "commentable_type plus commentable_id cannot have a foreign key, so a comment can point at a photo that does not exist.",
    expect: {
      sde1: "Use an exclusive arc: one nullable foreign key per parent, and a CHECK that exactly one of them is set.",
      sde2: "Choose exclusive arc, single-table inheritance, or JSONB from how closed the set of parents is and whether you join inside the payload.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Comments on posts and comments on photos",
        body: "One comments table with a string type and a bigint id looks flexible. The database will not stop type = 'photo' with an id from posts, or an id of a photo you deleted. Loading the parent is a CASE in every query. A report of “comments with their parent title” cannot be a plain join.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Two foreign keys, and a check that exactly one is set",
        body: "post_id and photo_id are each nullable, each a real foreign key. A CHECK enforces exactly one is non-null: (post_id IS NULL) <> (photo_id IS NULL). Deletes follow the foreign key rule you picked. The integrity hole is closed for this pair of parents.",
        sql: `CREATE TABLE comments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  body text NOT NULL,
  post_id bigint REFERENCES posts(id),
  photo_id bigint REFERENCES photos(id),
  CHECK ((post_id IS NULL) <> (photo_id IS NULL))
);`,
      },
      {
        phase: "Still costly",
        title: "A third parent is a migration, and “load the parent” still branches",
        body: "Video comments add video_id and a new CHECK. Every query that renders a comment grows a branch. If posts and photos are almost the same shape, you are maintaining two tables and a fork in the comment table because of a type name.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Match the shape to how closed the parent set is",
        body: "Stay with the exclusive arc while the parents are a small closed set and a dangling comment is a bug (permissions, money, moderation). If posts and photos are variants of one content item, use one contents table with a type column (single-table inheritance) and accept nullable columns for the fields they do not share. If the extra fields are truly open and you do not join or constrain inside them, a JSONB payload is honest. Separate comment tables per parent when the volumes and the retention rules differ.",
        tradeoff: "An open set of parent types and a declarative foreign key to all of them do not exist together in plain SQL. JSONB moves the integrity check into the application. Single-table inheritance wastes columns and complicates constraints that apply to only one type. The arc is verbose and enforceable.",
      },
    ],
  },
  {
    id: "multi-tenant",
    title: "A tenant id on every row",
    because: "One missed predicate returns another company’s orders. That is a data breach, not a slow query.",
    expect: {
      sde1: "Shared tables, tenant_id NOT NULL, and every query constrained by it. Lead the index with tenant_id.",
      sde2: "Choose shared tables, schema-per-tenant, or database-per-tenant, and name noisy-neighbor and migration cost. Use row-level security as a backstop.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The export job joins orders and forgets the tenant",
        body: "A B2B product stores every customer in one orders table. A new report joins orders to users on user_id and writes a CSV. User ids are globally unique, so the join succeeds, and company A downloads company B’s rows. The bug is one missing predicate.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "tenant_id is part of the key, not a comment",
        body: "Every tenant-owned table has tenant_id NOT NULL. Foreign keys include it: order items reference (tenant_id, order_id), so a bug cannot attach company A’s item to company B’s order. Indexes start with tenant_id. Queries take the tenant from the session and pass it as a bind parameter. You can say this design out loud and draw the key.",
      },
      {
        phase: "Still costly",
        title: "A shared table still trusts every query, and one whale slows the rest",
        body: "Nothing in the paragraph above stops a superuser script from omitting the predicate. One tenant with a billion rows makes vacuum, backups, and sequential scans hurt the others. Schema-per-tenant (one Postgres schema each) makes a missing qualifier fail more loudly and multiplies every migration. A database per tenant isolates backups and noise and turns “run this migration” into an orchestration problem. Connection pools explode if each tenant is a database you keep open.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Shared schema until isolation is a requirement, with the database enforcing the predicate",
        body: "For most B2B products, shared tables plus tenant_id are the design, and row-level security is the backstop: a policy USING (tenant_id = current_setting('app.tenant_id')::bigint) so a forgotten WHERE returns nothing instead of everything. The application still filters, because a policy is a seatbelt. When a tenant is large enough to dominate, move that tenant to its own database or partition by tenant_id. Schema-per-tenant fits a handful of large customers with different extension needs, not ten thousand identical ones.",
        tradeoff: "The table owner and a superuser bypass row-level security. Policies surprise ORMs that set the role to the owner. A pooler in transaction mode must set the tenant on every checkout, or the previous request’s setting leaks. Isolation strong enough for a regulated tenant is a separate database, and you operate N of them.",
      },
    ],
  },
  {
    id: "partitioning",
    title: "A table too big to vacuum, drop, or scan by accident",
    because: "A billion-row orders table makes every index build and every “delete last year” a production event, even when today’s query wants this month.",
    expect: {
      sde1: "Archive cold rows to another table with a job, and point the app at the hot table for current traffic.",
      sde2: "Range-partition by time when you drop old data and queries name the time range. Hash-partition by tenant when the pain is write rate and the key is in every query. Say what happens to uniqueness.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Autovacuum, backups, and a retention delete all look at one relation",
        body: "Orders from 2019 sit in the same heap as this morning’s checkout. A sequential scan for a bug touches cold rows. DELETE WHERE placed_on < … writes a dead tuple per row and bloats the table. Creating an index locks in a long build. The working set no longer fits in memory because the table is mostly history.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Move cold rows out with a job",
        body: "A nightly job copies settled orders older than a year into orders_archive and deletes them from orders. Checkout reads the hot table. You can explain the boundary. The archive can live on cheaper storage and be backed up on a different schedule.",
      },
      {
        phase: "Still costly",
        title: "The job and the queries can disagree about the boundary",
        body: "A user opening a two-year history needs a UNION the application must not forget. A row near the cutoff can be copied and not yet deleted, or deleted and not yet copied, unless the move is transactional and the read knows the cutoff. Deleting a month is still a row-by-row delete. The hot table’s indexes are smaller, and you operate two schemas that must change together.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Partition by the column the queries and the retention rule already share",
        body: "Range partitions by month: a query that includes placed_on prunes to those partitions, and dropping a month is dropping a partition, which is metadata, not a delete storm. Hash partitions by tenant_id when each request already has a tenant and you need to spread writes and vacuum. If the query does not include the partition key, the planner appends every partition and you have made planning slower. In Postgres a unique constraint must include the partition key, so “globally unique order id” needs the key in the constraint or a unique id generated outside the table.",
        tradeoff: "Too many partitions (a daily partition for a decade, and reports that omit the date) make planning the new bottleneck. Cross-partition queries are many scans glued together. Global secondary indexes are not free; design the key so the queries you care about prune. A hand-built archive remains simpler when you only have tens of millions of rows.",
      },
    ],
  },
  {
    id: "expand-contract",
    title: "A schema change while two versions of the app are running",
    because: "For a few minutes a deploy is two programs at once, old code and new code, and both talk to one schema.",
    expect: {
      sde1: "Ship an additive change: add a nullable column, write it from the new code, and do not drop or rename in the same release.",
      sde2: "Expand, backfill, switch reads, then contract in a later deploy. Treat a rewrite lock as a reason to use a shadow column and batches.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The migration and the new binary land together",
        body: "You rename customer_name to name, or add email NOT NULL, in the same release as the code that knows the new shape. During the rollout half the processes still say customer_name. They error. A table rewrite to change a type takes a lock that stalls checkout for the length of the copy.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Only add, and add it nullable",
        body: "Add the new column as nullable. New code writes both the old and the new column if old code still reads the old one. Backfill in batches. Leave the old column until nothing reads it. A rollback of the binary still finds the columns it expects. Postgres can add a nullable column without rewriting the table; the dangerous step is the one that rewrites or locks.",
      },
      {
        phase: "Still costly",
        title: "Old code keeps inserting NULLs, and a later NOT NULL fails",
        body: "A backfill that runs once misses rows the old binary inserts afterward. Setting NOT NULL then fails, or it locks while it checks the table. A rename looks like one step and is a break for every replica of the old process. Dual-writing in some code paths and not others splits the row.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Expand, then contract, as two deploys",
        body: "Expand: add the new shape beside the old, dual-write, backfill until a check query shows no gap, switch reads to the new shape, and ship that. Contract: a later deploy, after no process still reads the old shape, drops the old column or adds the constraint. In Postgres, add CHECK (email IS NOT NULL) NOT VALID, then VALIDATE CONSTRAINT, so the lock to enforce going forward is short and the validation scan does not block writes the way a single ALTER can. A type change uses a shadow column and a batch copy, not one ALTER that rewrites the heap.",
        tradeoff: "Dual-write is extra code and a window where the two columns can diverge; you need a check that fails the deploy if they do. The contract deploy is easy to forget, and the old column lingers. That leftover column is cheaper than a checkout outage.",
      },
    ],
  },
];
