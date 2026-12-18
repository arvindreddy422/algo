import type { DesignPage } from "./types";

export const patternPages: DesignPage[] = [
  {
    n: 18,
    slug: "orders",
    part: "patterns",
    title: "The order",
    kicker: "A sale is a header, lines that freeze the price, and a payment that can be retried safely.",
    level: "core",
    sources: [
      {
        label: "Idempotent requests — Stripe",
        href: "https://docs.stripe.com/api/idempotent_requests",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "Almost every commercial system grows an order, whether it is called a booking, an invoice, or a cart that checked out. The shape is stable. The header is one sale to one customer, with a status and a placed time. The lines are what was sold, each with a quantity and the price you actually charged. The payment is a separate fact, because a sale can exist before money moves, and money can fail independently.",
      },
      {
        type: "sql",
        caption: "The price on the line is a snapshot. The idempotency key makes a retried charge collide with the first one, and the outbox event commits atomically alongside it.",
        code: `CREATE TABLE orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES customers (id),
  status text NOT NULL DEFAULT 'placed'
    CHECK (status IN ('placed', 'paid', 'cancelled')),
  placed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_lines (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders (id),
  product_id bigint NOT NULL REFERENCES products (id),
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_cents bigint NOT NULL CHECK (unit_price_cents >= 0),
  currency char(3) NOT NULL
);

CREATE TABLE payments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders (id),
  amount_cents bigint NOT NULL CHECK (amount_cents > 0),
  currency char(3) NOT NULL,
  idempotency_key text NOT NULL UNIQUE,
  status text NOT NULL CHECK (status IN ('pending', 'captured', 'failed'))
);

-- Transactional checkout step: claim idempotency + insert order + lines atomically
INSERT INTO payments (order_id, amount_cents, currency, idempotency_key, status)
VALUES ($1, $2, 'USD', $3, 'pending')
ON CONFLICT (idempotency_key) DO NOTHING
RETURNING id;`,
      },
      {
        type: "p",
        text: "Do not store the order total as the only record of the money. You may store it as a cache, rebuilt from the lines, so the receipt does not drift from a later edit to the catalogue. Do not update `products.price` and expect old lines to follow. Do not model a line as columns `product_1`, `product_2` on the order. You do not know how many there will be.",
      },
      {
        type: "p",
        text: "Status stays on the order. Cancelling is an update to status, not a delete, because the lines and the failed payment are the history. Deleting a draft cart can be a hard delete: nothing has been promised. The moment money or stock moved, the row stays. A refund is a new payment row with the opposite sense, or a status on the payment, depending on whether you must show the original capture and the refund as two events. If finance will ask “what moved,” they are two rows.",
      },
      {
        type: "callout",
        tone: "trap",
        title: "The cart and the order are different lifetimes",
        text: "A cart is disposable and can be one row per customer replaced at will, or a draft order you hard-delete. An order is a promise. Promoting a cart by flipping a status is fine. Cascading a user-delete into captured payments is not.",
      },
    ],
  },
  {
    n: 19,
    slug: "stock",
    part: "patterns",
    title: "The stock",
    kicker: "A single integer on the product is a cache of the truth. Two buyers can both read 1 and both write 0.",
    level: "advanced",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "Inventory is where designs that look normalized still lose the plot. `products.quantity_on_hand` is convenient and, by itself, racy. Two transactions read 1, both insert an order, both set the quantity to 0. You sold two of one thing. The fix is not a stern comment. It is a constraint the second transaction cannot get past, or a single atomic update that only succeeds when the number is still high enough.",
      },
      {
        type: "sql",
        caption: "Atomic stock decrement + time-bounded cart reservation table so abandoned carts expire without starving inventory.",
        code: `UPDATE products
SET quantity_on_hand = quantity_on_hand - $qty
WHERE id = $product_id
  AND quantity_on_hand >= $qty
RETURNING quantity_on_hand;

CREATE TABLE stock_reservations (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id bigint NOT NULL REFERENCES products (id),
  owner_id bigint NOT NULL,
  qty integer NOT NULL CHECK (qty > 0),
  expires_at timestamptz NOT NULL
);

CREATE INDEX stock_reservations_active
  ON stock_reservations (product_id, expires_at);`,
      },
      {
        type: "p",
        text: "That update is the invariant for a simple counter. It lives in the same transaction as the order line. If you also need to know where the units went — returned, damaged, transferred — the counter is no longer enough. Movements become rows: a receipt of stock, a reservation, a shipment. The quantity on hand is the sum, or a cache maintained in the same transaction as the movement. Reservations matter the moment “in someone’s cart for ten minutes” must not be sold to someone else. A reservation is a row with a product, a quantity, an owner, and an expiry. Available stock is on-hand minus reservations that have not expired. When the order captures, the reservation becomes a shipment movement and the counter drops. When it expires, the reservation row is hard-deleted or marked expired, and the units are free.",
      },
      {
        type: "p",
        text: "Do not soft-delete stock movements. They are the history. Do not use a Y/N on the product to mean out of stock. Zero is a number. A discontinued product is a status, and old order lines still point at it with their foreign key, so you do not delete the product row.",
      },
      {
        type: "callout",
        tone: "rule",
        title: "Name the race",
        text: "If two buyers can act on the same unit, say which statement loses. A check in application code after a select is not that statement. An update with a WHERE on the remaining quantity is. A unique partial index is, when the resource is a specific seat rather than a count.",
      },
    ],
  },
  {
    n: 20,
    slug: "shapes",
    part: "patterns",
    title: "Shapes you will reuse",
    kicker: "Tags, trees, comments, and “it can point at anything.” Most of them have one honest table shape and one that collapses.",
    level: "advanced",
    sources: [],
    blocks: [
      {
        type: "h",
        text: "A user is not an account, and a comment is not a string column",
      },
      {
        type: "p",
        text: "A person can have an email and a password and still be the wrong grain for everything else. Authentication credentials change and get reset. A billing customer has a currency and a tax id. A library member has a card. One `users` table that grows columns for every product surface becomes nullable soup. Start with the actor the product needs. Add a separate table when a second actor shares some of the same humans — staff who are also members — or when the credential lifetime differs from the profile. A comment, a review, and a note are rows. The moment it has an author and a time, it is not a column on the parent. The parent id sits on the comment.",
      },
      {
        type: "h",
        text: "Tags",
      },
      {
        type: "p",
        text: "A tag is a row in `tags`. The attachment is a pair table. Storing `tags text[]` on the ticket is acceptable only while you never ask “which tickets have this tag” as a selective query and you never constrain the vocabulary. The moment either is true, the array fights you: uniqueness of a tag name wants a table, and the index you want is on the pair. The pair’s primary key is `(ticket_id, tag_id)`. Deleting a tag from a ticket deletes the pair. It does not soft-delete it.",
      },
      {
        type: "h",
        text: "Trees",
      },
      {
        type: "p",
        text: "An org chart, a folder tree, a threaded reply. The adjacency list is the one to start with: `parent_id` nullable, foreign key to the same table, null for a root. It is easy to insert and easy to move. Reading a whole subtree is a recursive query. That is fine for a depth you can count on one hand and a node count in the thousands. If you read huge subtrees on every page view, then you consider a materialized path (`/company/eng/api`) or a closure table of ancestor-descendant pairs. Both make reads cheap and moves expensive. Do not start there. Do not store `parent_id` and also a depth and a path and a nested set unless you have measured a pain. Nested sets in particular make every insert rewrite a range of numbers.",
      },
      {
        type: "sql",
        caption: "A folder tree as an adjacency list. One parent, or none. Cycles are still possible; a trigger or the application has to refuse to parent a folder by its own descendant.",
        code: `CREATE TABLE folders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  parent_id bigint REFERENCES folders (id),
  name text NOT NULL,
  UNIQUE (parent_id, name)
);`,
      },
      {
        type: "h",
        text: "Pointing at “anything”",
      },
      {
        type: "p",
        text: "A comment that can hang off a ticket or a product or a user is a polymorphic association: `commentable_type` and `commentable_id`. It looks flexible. You cannot declare a foreign key, because the id is not from one table. Orphans are invisible. The honest alternatives are a nullable foreign key per parent, with a check that exactly one of them is set, or separate comment tables per parent. Several nullable foreign keys feel clumsy and they are enforceable. Use the polymorphic pair only when the parents are truly open-ended and you accept that integrity lives in application code. Say that out loud when you choose it.",
      },
      {
        type: "callout",
        tone: "trap",
        title: "The generic entity table",
        text: "One table called items with a type column and a jsonb payload can store a catalogue, a user, and an invoice. It cannot constrain any of them. JSON is the right column for a payload whose shape is the user’s, such as form answers. It is the wrong home for a fact you will join on and forbid duplicates of.",
      },
    ],
  },
  {
    n: 21,
    slug: "polymorphism-and-json",
    part: "patterns",
    title: "Inheritance, polymorphic links, and JSONB",
    kicker: "STI, CTI, Exclusive Arcs, and hybrid JSONB: keep foreign keys where integrity matters and JSON where the user owns the schema.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL JSON types", href: "https://www.postgresql.org/docs/current/datatype-json.html" },
      { label: "PostgreSQL comparison functions (num_nonnulls)", href: "https://www.postgresql.org/docs/current/functions-comparison.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "Relational tables do not have class inheritance. Whenever a domain has subtypes (`card_payment` vs `bank_transfer`) or polymorphic attachments (comments on tickets, orders, or tasks), you choose between four concrete shapes.",
      },
      {
        type: "table",
        caption: "Choose the subtype/polymorphic strategy by how many columns differ and whether foreign keys are mandatory.",
        headers: ["Pattern", "How it looks", "Best when / Watch out for"],
        rows: [
          ["Single Table (STI)", "One table with `type` + nullable subtype columns + `CHECK` per type.", "Few subtype-specific columns; fast queries with no joins. Beware sparse nullable soup."],
          ["Class Table (CTI)", "Shared `base` table + 1:1 child tables sharing the same `id` PK/FK.", "Many distinct fields & strict `NOT NULL` per subtype. Requires join to load full subtype."],
          ["Exclusive Arc", "Child has nullable FKs (`order_id`, `ticket_id`) + `CHECK (num_nonnulls(...) = 1)`.", "Closed set of parent types; keeps real foreign keys and `ON DELETE` behavior."],
          ["EAV anti-pattern", "`(entity_id, attr_name, attr_val)` key-value rows.", "Avoid! Loses types, foreign keys, `NOT NULL`, and turns one query into 10 self-joins."],
          ["Hybrid JSONB", "Core relational columns + `attrs jsonb` + GIN index.", "User-defined custom fields, webhook payloads, feature flags you filter with `@>`."],
        ],
      },
      {
        type: "sql",
        caption: "Exclusive Arc with num_nonnulls() + Class Table Inheritance + Hybrid JSONB with generated indexable column.",
        code: `-- 1. Exclusive Arc: comment belongs to EITHER a ticket OR an order, enforced by FK + CHECK
CREATE TABLE activity_comments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ticket_id bigint REFERENCES tickets (id) ON DELETE CASCADE,
  order_id bigint REFERENCES orders (id) ON DELETE CASCADE,
  body text NOT NULL,
  CONSTRAINT exactly_one_parent CHECK (num_nonnulls(ticket_id, order_id) = 1)
);

-- 2. Class Table Inheritance: shared identity + strict subtype columns
CREATE TABLE payment_methods (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES customers (id),
  kind text NOT NULL CHECK (kind IN ('card', 'ach'))
);
CREATE TABLE card_methods (
  payment_method_id bigint PRIMARY KEY REFERENCES payment_methods (id) ON DELETE CASCADE,
  last4 char(4) NOT NULL,
  exp_month smallint NOT NULL CHECK (exp_month BETWEEN 1 AND 12)
);

-- 3. Hybrid JSONB: relational keys + JSONB custom attributes with GIN index
CREATE TABLE catalog_items (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku text NOT NULL UNIQUE,
  attrs jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(attrs) = 'object')
);
CREATE INDEX catalog_items_attrs_gin ON catalog_items USING gin (attrs jsonb_path_ops);`,
      },
    ],
  },
  {
    n: 22,
    slug: "outbox-and-queues",
    part: "patterns",
    title: "Outbox, queues, and idempotency",
    kicker: "One database commit cannot update Postgres and Kafka atomically. Write the outbox row in the same transaction, then relay with SKIP LOCKED.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL SELECT FOR UPDATE SKIP LOCKED", href: "https://www.postgresql.org/docs/current/sql-select.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "Publishing to Kafka, SQS, or Stripe *inside* a database transaction holds a DB connection across network I/O; publishing *after* `COMMIT` loses events if the process crashes in between. The **Transactional Outbox** pattern writes the domain row and an `outbox_events` row in the **same PostgreSQL transaction**. A background relay claims rows with `FOR UPDATE SKIP LOCKED`, leases them (`locked_until`), and marks them `sent` (or `dead_letter` after `max_attempts`).",
      },
      {
        type: "sql",
        caption: "Production-grade Outbox & Job Queue table with partial index, lease timeout, and atomic SKIP LOCKED claim.",
        code: `CREATE TABLE outbox_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  topic text NOT NULL,
  partition_key text NOT NULL,
  payload jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'processing', 'sent', 'dead_letter')),
  attempts integer NOT NULL DEFAULT 0,
  available_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Keep index tiny: exclude finished 'sent' / 'dead_letter' rows
CREATE INDEX outbox_ready_idx
  ON outbox_events (available_at, id)
  WHERE status IN ('pending', 'processing');

-- Claim a batch (also reclaims crashed workers whose lease expired!)
WITH claimed AS (
  SELECT id
  FROM outbox_events
  WHERE (status = 'pending' AND available_at <= now())
     OR (status = 'processing' AND locked_until < now())
  ORDER BY available_at, id
  LIMIT 25
  FOR UPDATE SKIP LOCKED
)
UPDATE outbox_events o
SET status = 'processing',
    attempts = o.attempts + 1,
    locked_until = now() + interval '30 seconds'
FROM claimed
WHERE o.id = claimed.id
RETURNING o.id, o.topic, o.partition_key, o.payload, o.attempts;`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "At-least-once delivery needs idempotent consumers",
        text: "If the relay publishes to Kafka and crashes before `UPDATE outbox_events SET status = 'sent'`, the lease expires and another worker publishes the same `id` again. Consumers record `processed_events(event_id PRIMARY KEY)` in their own DB transaction so duplicates become harmless no-ops.",
      },
    ],
  },
  {
    n: 23,
    slug: "tenants",
    part: "patterns",
    title: "Many customers, one schema",
    kicker: "A tenant id on every row is the usual design. Forgetting it on one table is how one customer sees another’s invoices.",
    level: "advanced",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "A product that serves many companies from one database has to decide where the boundary is. The common design is a `tenants` table and a `tenant_id` on every row that belongs to a customer. The uncommon designs are a schema per tenant, or a database per tenant. Those isolate well and make migrations, connection counts, and cross-tenant reports painful. Start with a column unless a contract requires physical isolation. You can move a loud tenant out later if the keys are in the model.",
      },
      {
        type: "p",
        text: "Every query that reads customer data carries the tenant. A unique email is unique per tenant, not globally, unless the product is a single identity across customers. That is `UNIQUE (tenant_id, email)`, not a unique on email alone. Foreign keys should stay inside the tenant: an order’s customer must have the same `tenant_id` as the order. A plain foreign key does not check that. You enforce it with a composite foreign key — `(tenant_id, customer_id)` referencing a unique `(tenant_id, id)` on customers — or you will eventually attach tenant A’s order to tenant B’s customer because the ids are both integers and the bug is a missing `AND`.",
      },
      {
        type: "sql",
        caption: "The parent exposes a unique pair. The child references the pair, so the tenant cannot drift from the customer.",
        code: `CREATE TABLE customers (
  tenant_id bigint NOT NULL REFERENCES tenants (id),
  id bigint GENERATED ALWAYS AS IDENTITY,
  email text NOT NULL,
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, email)
);

CREATE TABLE orders (
  tenant_id bigint NOT NULL,
  id bigint GENERATED ALWAYS AS IDENTITY,
  customer_id bigint NOT NULL,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, customer_id)
    REFERENCES customers (tenant_id, id)
);`,
      },
      {
        type: "p",
        text: "Identity columns still work: `id` is unique by itself if you also declare `UNIQUE (id)`, and then the primary key can stay a single column while the foreign key uses the pair. The composite primary key above is the stricter teaching version. Either is defensible. What is not defensible is a `tenant_id` you filter in most queries and forget in the admin export. Row-level security in PostgreSQL can make a missing predicate return nothing instead of everything. It is worth turning on once more than one tenant is real. It is not a substitute for the composite key.",
      },
      {
        type: "p",
        text: "Indexes for a tenant system lead with `tenant_id`, because almost every query has it as an equality. `(tenant_id, created_at)` lists one customer’s recent orders. An index on `created_at` alone serves a cross-tenant admin query and is the wrong index for the product path. This is the leftmost-prefix rule doing its job.",
      },
      {
        type: "sql",
        caption: "Defense-in-depth with PostgreSQL Row-Level Security (RLS): even if an engineer forgets WHERE tenant_id = ..., Postgres filters rows automatically using the session setting.",
        code: `ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON orders
  USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::bigint)
  WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::bigint);

-- Inside each transaction (safe with PgBouncer transaction pooling):
BEGIN;
SELECT set_config('app.tenant_id', '42', true);  -- is_local = true!
SELECT id, customer_id FROM orders;
COMMIT;`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "The leak",
        text: "If two tenants share a database, a query without the tenant is a bug, not a convenience. Put the tenant in the unique keys and in the foreign keys, not only in the WHERE you hope every developer writes.",
      },
    ],
  },
];
