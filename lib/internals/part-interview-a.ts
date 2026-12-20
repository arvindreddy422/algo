import type { BookPage } from "./types";

const pg = "https://www.postgresql.org/docs/current";

export const interviewPagesA: BookPage[] = [
  {
    n: 32,
    slug: "sde1-sql",
    part: "interview",
    title: "SDE-1: the queries",
    kicker: "Write the statement. Then say what it does to rows that do not match.",
    level: "interview",
    sources: [{ label: "PostgreSQL queries", href: `${pg}/queries.html` }],
    blocks: [
      {
        type: "qa",
        level: "sde1",
        q: "Customers with and without orders. What is the difference between the two joins?",
        a: "An inner join keeps a customer only when at least one order matches. A left join keeps every customer, and the order columns are null when there is no match. If a customer has three orders, both joins emit three rows. The join multiplies. Aggregating after the join, or joining to a grouped subquery, is how you count without that surprise.",
        sql: `SELECT c.id, c.email, o.id AS order_id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;

SELECT c.id, count(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id;`,
      },
      {
        type: "qa",
        level: "sde1",
        q: "WHERE versus HAVING.",
        a: "WHERE drops rows before the groups are built. HAVING drops groups after the aggregate exists. A filter on a plain column belongs in WHERE. A filter on count or sum belongs in HAVING.",
        sql: `SELECT email
FROM users
GROUP BY email
HAVING count(*) > 1;`,
      },
      {
        type: "qa",
        level: "sde1",
        q: "Second-highest distinct salary.",
        a: "DENSE_RANK gives the same rank to ties and does not skip, so two people at the top salary still leave a rank 2. OFFSET 1 after DISTINCT also returns the second distinct value. Say which one you wrote, and say what you return when only one salary exists: no row.",
        sql: `SELECT salary
FROM (
  SELECT salary, dense_rank() OVER (ORDER BY salary DESC) AS rnk
  FROM employees
  WHERE salary IS NOT NULL
) ranked
WHERE rnk = 2;`,
      },
      {
        type: "qa",
        level: "sde1",
        q: "Orders in the last seven days, newest first, fifty per page, without OFFSET.",
        a: "OFFSET makes the database read and throw away every skipped row. A keyset page remembers the last (created_at, id) it showed and asks for the rows strictly after that pair. The index matches the order.",
        sql: `CREATE INDEX orders_created_id_idx ON orders (created_at DESC, id DESC);

SELECT id, created_at
FROM orders
WHERE (created_at, id) < ($cursor_at, $cursor_id)
ORDER BY created_at DESC, id DESC
LIMIT 50;`,
      },
    ],
  },
  {
    n: 33,
    slug: "sde1-model",
    part: "interview",
    title: "SDE-1: keys, indexes, and transactions",
    kicker: "Definitions that include the mechanism, not only the word.",
    level: "interview",
    sources: [
      { label: "PostgreSQL constraints", href: `${pg}/ddl-constraints.html` },
      { label: "PostgreSQL transactions", href: `${pg}/tutorial-transactions.html` },
    ],
    blocks: [
      {
        type: "qa",
        level: "sde1",
        q: "What do you mean by ACID?",
        a: "On a transfer of 100 between two accounts: atomicity means one commit record covers both updates. Consistency means the check I wrote, balance >= 100, and the foreign keys still hold. Isolation means another session sees both old balances or both new ones. Durability means that after COMMIT returns, the commit record is in the write-ahead log, so a crash still shows the transfer.",
      },
      {
        type: "qa",
        level: "sde1",
        q: "Primary key, unique, and foreign key.",
        a: "A primary key is a unique constraint plus NOT NULL, and a table has one. A unique constraint forbids duplicate values and, in PostgreSQL, allows many nulls unless you declare NULLS NOT DISTINCT. A foreign key means every non-null value in this column is a primary or unique key in the referenced table. The database takes a lock on the referenced row so it cannot disappear mid-insert.",
        sql: `CREATE TABLE orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES customers (id),
  email text,
  UNIQUE (email)
);`,
      },
      {
        type: "qa",
        level: "sde1",
        q: "What is an index, and when do you add one?",
        a: "In PostgreSQL it is a B+ tree on one or more columns, stored beside the heap, with the heap location of each row in the leaves. I add one for the columns a frequent query filters or sorts by, once EXPLAIN shows a sequential scan removing far more rows than it returns. I do not add one per column. Every extra index is written on INSERT and UPDATE.",
      },
      {
        type: "qa",
        level: "sde1",
        q: "The endpoint is slow and the logs show one query for the order and then one query per line. What is that?",
        a: "That is an N+1. The fix is one query that joins orders to order_lines, with an index on order_lines (order_id). The same shape appears inside one SQL statement as a nested loop whose inner scan has a huge loops count.",
        sql: `SELECT o.id, l.sku, l.qty
FROM orders o
JOIN order_lines l ON l.order_id = o.id
WHERE o.id = $1;`,
      },
      {
        type: "qa",
        level: "sde1",
        q: "DELETE, TRUNCATE, and DROP.",
        a: "DELETE removes rows, fires row triggers, and is rolled back with the transaction. TRUNCATE removes all rows, takes ACCESS EXCLUSIVE so nobody else can read the table, and is faster because it unlinks the data rather than marking each tuple dead. DROP removes the table definition. In PostgreSQL, TRUNCATE and DROP are transactional: a rollback undoes them.",
      },
      {
        type: "qa",
        level: "sde1",
        q: "NUMERIC vs FLOAT for money, and TIMESTAMPTZ vs TIMESTAMP?",
        a: "FLOAT and DOUBLE PRECISION use binary floating point, where values like 0.1 + 0.2 introduce rounding drift—never store currency in float. Store exact cents in BIGINT or exact decimals in NUMERIC(12, 2). Use TIMESTAMPTZ so PostgreSQL stores UTC instants consistently across time zones and DST boundaries rather than naive local TIMESTAMP strings.",
      },
    ],
  },
  {
    n: 34,
    slug: "sde2-isolation",
    part: "interview",
    title: "SDE-2: isolation and lost updates",
    kicker: "Say the PostgreSQL level, not a generic textbook row that PostgreSQL does not implement.",
    level: "interview",
    sources: [{ label: "PostgreSQL transaction isolation", href: `${pg}/transaction-iso.html` }],
    blocks: [
      {
        type: "qa",
        level: "sde2",
        q: "Walk through PostgreSQL’s isolation levels.",
        a: "The default is Read Committed. Each statement sees a new snapshot of committed data, so a later statement in the same transaction can see a newly committed row. Repeatable Read keeps one snapshot for the transaction, and in PostgreSQL it also forbids phantoms. Serializable aborts a transaction that would not fit a serial order, with SQLSTATE 40001, and the application retries. Read Uncommitted is accepted and behaves as Read Committed. Dirty reads do not happen at any level.",
      },
      {
        type: "qa",
        level: "sde2",
        q: "Two checkouts read qty = 1 and both sell the seat. Fix it.",
        a: "The bug is a read-modify-write in the application. An atomic update takes the row lock for you and checks the quantity in the same statement. Zero rows back from RETURNING means the seat was already gone. SELECT FOR UPDATE is the other fix when the decision really needs the value in application code. Either way the lock is held until COMMIT, so the transaction stays short.",
        sql: `UPDATE seats
SET qty = qty - 1
WHERE id = $1
  AND qty >= 1
RETURNING qty;`,
      },
      {
        type: "qa",
        level: "sde2",
        q: "Two doctors are on call. Each reads a count of two, each sets themselves off call, and the ward is empty. Repeatable Read allowed it. Why, and what do you change?",
        a: "That is write skew. Each transaction’s snapshot still saw two doctors, and they updated different rows, so row-level conflict did not fire. Repeatable Read in PostgreSQL is snapshot isolation and still allows this. Serializable aborts one transaction. The other fix is to lock every on-call row with FOR UPDATE before deciding, so the second doctor waits and then sees the new count.",
        sql: `BEGIN ISOLATION LEVEL SERIALIZABLE;
SELECT count(*) FROM on_call WHERE on_duty;
UPDATE on_call SET on_duty = false WHERE doctor_id = $me;
COMMIT;
-- on 40001, retry the whole transaction`,
      },
      {
        type: "qa",
        level: "sde2",
        q: "Why is count(*) slow, and why is the number sometimes “wrong” a moment later?",
        a: "PostgreSQL does not store a live row count. count(*) has to look at the tuples visible to your snapshot, because of MVCC. An index-only scan can make that cheaper once the visibility map is set. A second session can commit a row your snapshot does not include, so two counts differ without either being mistaken. For a dashboard, cache the value or read the estimate in pg_class.reltuples and say that it is an estimate.",
      },
    ],
  },
  {
    n: 35,
    slug: "sde2-locks",
    part: "interview",
    title: "SDE-2: locks, queues, and retries",
    kicker: "The SQL is the answer. The sentence is when you would refuse to use it.",
    level: "interview",
    sources: [{ label: "PostgreSQL explicit locking", href: `${pg}/explicit-locking.html` }],
    blocks: [
      {
        type: "qa",
        level: "sde2",
        q: "Does SELECT FOR UPDATE block a plain SELECT?",
        a: "No. A row lock blocks other lockers and writers of that row: UPDATE, DELETE, and another FOR UPDATE, FOR SHARE, or FOR KEY SHARE. A plain SELECT reads a snapshot and does not wait. The lock is held until the transaction ends. Under Read Committed, a waiter that finds the row changed rechecks the WHERE. Under Repeatable Read, locking a row that changed since the snapshot errors.",
        sql: `BEGIN;
SELECT id, balance
FROM accounts
WHERE id = $1
FOR UPDATE;
UPDATE accounts SET balance = balance - 100 WHERE id = $1;
COMMIT;`,
      },
      {
        type: "qa",
        level: "sde2",
        q: "Write a job claim that two workers can run at the same time.",
        a: "FOR UPDATE SKIP LOCKED skips rows another transaction already locked, so each worker takes a different job. I commit the claim before the worker calls the network, and I store a lease so a crashed worker’s job can be picked up. SKIP LOCKED is the wrong tool for a report, because the skipped rows are simply missing.",
        sql: `UPDATE jobs
SET status = 'running', locked_by = $worker, started_at = now()
WHERE id = (
  SELECT id FROM jobs
  WHERE status = 'queued'
  ORDER BY id
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
RETURNING id, payload;`,
      },
      {
        type: "qa",
        level: "sde2",
        q: "Two transfers deadlock. What does PostgreSQL do, and what do you change in the code?",
        a: "Each transaction holds the row the other wants. PostgreSQL aborts one of them with SQLSTATE 40P01. I do not depend on which one. I lock the two accounts in id order on every path, and the application retries 40P01. lock_timeout stops a session waiting forever behind a lock that is not a deadlock yet.",
        sql: `-- both sessions sort the ids and update the lower one first
UPDATE accounts SET balance = balance - 10 WHERE id = least($a, $b);
UPDATE accounts SET balance = balance + 10 WHERE id = greatest($a, $b);`,
      },
      {
        type: "qa",
        level: "sde2",
        q: "When do you use a version column instead of FOR UPDATE?",
        a: "When a conflict is rare and the user can reload: two people editing a document. The UPDATE matches the version the form was rendered with. Zero rows means someone else saved, and I show the new copy. I use FOR UPDATE when the row is hot and the loser must wait and then proceed in order, as with a balance.",
        sql: `UPDATE orders
SET status = 'paid', version = version + 1
WHERE id = $1 AND version = $2;`,
      },
    ],
  },
];
