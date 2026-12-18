import type { BookPage } from "./types";

const pg = "https://www.postgresql.org/docs/current";

export const concurrencyPages: BookPage[] = [
  {
    n: 14,
    slug: "anomalies",
    part: "concurrency",
    title: "The anomalies, with a story each",
    kicker: "Name the interleaving. Then name the lock or the isolation level that forbids it.",
    level: "core",
    sources: [
      { label: "PostgreSQL transaction isolation", href: `${pg}/transaction-iso.html` },
      { label: "Kleppmann, chapter 7", href: "https://dataintensive.net/" },
    ],
    blocks: [
      {
        type: "table",
        caption: "PostgreSQL never shows you a dirty read. The anomalies people hit in production start at the next row.",
        headers: ["Anomaly", "Story", "Where it still happens"],
        rows: [
          ["Dirty read", "You see another transaction’s balance change, and that transaction rolls back.", "Not in PostgreSQL, at any isolation level."],
          ["Nonrepeatable read", "You read the balance, later in the same transaction you read it again, and a committed update sits in between.", "Read Committed. Each statement takes a new snapshot."],
          ["Phantom", "You read the set of paid orders, and a newly committed insert appears in the next statement.", "Read Committed. Repeatable Read in PostgreSQL already forbids this."],
          ["Lost update", "Two checkouts read qty = 1 and both write qty = 0.", "Any level, if the application reads, decides, and writes without a row lock or an atomic update."],
          ["Write skew", "Two doctors each see two people on call and each go off call. The rule was “at least one stays.”", "Repeatable Read. Serializable aborts one of them."],
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-2 sentence",
        text: "A lost update is two read-modify-write cycles on one row. Write skew is two transactions that each read a set, then write a different row, and together break a rule neither statement checked.",
      },
    ],
  },
  {
    n: 15,
    slug: "isolation-levels",
    part: "concurrency",
    title: "Isolation levels in PostgreSQL",
    kicker: "The default is Read Committed. Repeatable Read is already stronger than the SQL standard. Serializable is the one that can abort you.",
    level: "core",
    sources: [
      { label: "PostgreSQL transaction isolation", href: `${pg}/transaction-iso.html` },
    ],
    blocks: [
      {
        type: "p",
        text: "You can ask for four levels. PostgreSQL implements three. Read Uncommitted behaves as Read Committed, because a snapshot never includes uncommitted tuples.",
      },
      {
        type: "table",
        caption: "This is the PostgreSQL table, not the looser reading of the SQL standard. Phantom reads are already forbidden at Repeatable Read.",
        headers: ["Level", "Dirty read", "Nonrepeatable read", "Phantom", "Write skew"],
        rows: [
          ["Read Uncommitted", "Does not happen", "Possible", "Possible", "Possible"],
          ["Read Committed (default)", "Does not happen", "Possible", "Possible", "Possible"],
          ["Repeatable Read", "Does not happen", "Does not happen", "Does not happen", "Possible"],
          ["Serializable", "Does not happen", "Does not happen", "Does not happen", "Does not happen"],
        ],
      },
      {
        type: "ul",
        items: [
          "Read Committed takes a snapshot at the start of each statement. Two selects in one transaction can see different commits.",
          "Repeatable Read takes the snapshot at the first real statement and keeps it. This is snapshot isolation. A concurrent update of a row you later try to lock or update raises a serialization failure. The application retries the transaction.",
          "Serializable in PostgreSQL is serializable snapshot isolation. It allows the concurrency of snapshots and aborts a transaction whose read/write set would not fit any serial order. The SQLSTATE is 40001. Retry it.",
          "A retry must be safe to run twice. A transfer that calls a payment provider in the middle of the transaction is not safe to retry, and it holds a connection the whole time.",
        ],
      },
      {
        type: "sql",
        code: `BEGIN ISOLATION LEVEL REPEATABLE READ;
-- snapshot is fixed here, at the first statement
SELECT balance FROM accounts WHERE id = 7;
COMMIT;`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "What to reach for",
        text: "Read Committed plus an atomic UPDATE, or FOR UPDATE, fixes the lost update on one row. Write skew across two rows needs Serializable with a retry, or an explicit lock that covers the whole set you based the decision on.",
      },
    ],
  },
  {
    n: 16,
    slug: "mvcc",
    part: "concurrency",
    title: "MVCC: xmin, xmax, and a snapshot",
    kicker: "An update adds a tuple. The old one stays until nobody’s snapshot can see it.",
    level: "core",
    sources: [
      { label: "PostgreSQL concurrency control", href: `${pg}/mvcc.html` },
      { label: "CMU 15-445 MVCC lecture", href: "https://15445.courses.cs.cmu.edu/fall2024/schedule.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "Every heap tuple carries xmin, the transaction that inserted it, and xmax, the transaction that deleted it or locked it. xmax is zero on a live tuple. A snapshot is the set of transaction ids you are allowed to trust: everything committed before you looked, excluding the transactions that were still running.",
      },
      {
        type: "figure",
        id: "snapshot",
        caption: "Visibility is a comparison of xids with the snapshot. Readers do not take a row lock and do not wait for the writer of xmin 101. They simply do not see that tuple.",
      },
      {
        type: "ul",
        items: [
          "UPDATE inserts a new tuple and sets xmax on the old one. Both can sit on disk. A reader with an older snapshot still sees the old tuple. That is why readers and writers do not block each other.",
          "The old tuple is not garbage yet. A long-running transaction keeps a snapshot that can still see it, and VACUUM is not allowed to remove it.",
          "Indexes do not store xmin and xmax. An index scan finds a ctid and then checks the heap tuple against the snapshot. Index-only scans cheat by consulting the visibility map, which is maintained by VACUUM.",
          "Transaction ids are 32-bit and the space is circular. Freezing old tuples is what keeps “the past” from becoming “the future.” That page is with vacuum.",
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-2 sentence",
        text: "PostgreSQL keeps old row versions instead of locking readers out. A snapshot decides which version I see. The price is dead tuples, and vacuum is the price being paid.",
      },
    ],
  },
  {
    n: 17,
    slug: "row-locks",
    part: "concurrency",
    title: "Row locks",
    kicker: "FOR UPDATE blocks other lockers. A plain SELECT does not take that lock, and does not wait.",
    level: "core",
    sources: [
      { label: "PostgreSQL explicit locking", href: `${pg}/explicit-locking.html` },
    ],
    blocks: [
      {
        type: "figure",
        id: "locks",
        caption: "Session A holds the row until it commits. Session B’s FOR UPDATE waits. Session C’s plain SELECT reads the snapshot and returns. Row locks do not block ordinary reads.",
      },
      {
        type: "table",
        caption: "A mark means the requested lock waits. PostgreSQL’s own conflict table.",
        headers: ["Requested", "Held FOR KEY SHARE", "Held FOR SHARE", "Held FOR NO KEY UPDATE", "Held FOR UPDATE"],
        rows: [
          ["FOR KEY SHARE", "proceeds", "proceeds", "proceeds", "waits"],
          ["FOR SHARE", "proceeds", "proceeds", "waits", "waits"],
          ["FOR NO KEY UPDATE", "proceeds", "waits", "waits", "waits"],
          ["FOR UPDATE", "waits", "waits", "waits", "waits"],
        ],
      },
      {
        type: "ul",
        items: [
          "DELETE takes FOR UPDATE. An UPDATE takes FOR UPDATE when it changes a column of a unique index that a foreign key could use. Every other UPDATE takes the weaker FOR NO KEY UPDATE, so a foreign-key check (FOR KEY SHARE) can run beside it.",
          "The lock is held until the end of the transaction, not until the end of the statement.",
          "SELECT FOR UPDATE writes a lock mark onto the row. Locking a large set is real write traffic.",
          "Under Read Committed, if the row changed while you waited, PostgreSQL rechecks your WHERE against the new version and may return the updated row. Under Repeatable Read or Serializable, locking a row that changed since your snapshot raises a serialization error.",
          "NOWAIT returns an error immediately instead of waiting. SKIP LOCKED is the next page.",
        ],
      },
      {
        type: "sql",
        caption: "The checkout that must not oversell. The lock makes the later decision see a stable qty.",
        code: `BEGIN;
SELECT qty FROM seats WHERE id = $1 FOR UPDATE;
-- qty is 1, and nobody else can lock this row until we commit
UPDATE seats SET qty = qty - 1 WHERE id = $1 AND qty >= 1;
COMMIT;`,
      },
    ],
  },
  {
    n: 18,
    slug: "skip-locked",
    part: "concurrency",
    title: "SKIP LOCKED",
    kicker: "A queue wants the next row nobody else has claimed. It does not want a consistent report.",
    level: "core",
    sources: [
      { label: "PostgreSQL SELECT locking clause", href: `${pg}/sql-select.html` },
    ],
    blocks: [
      {
        type: "p",
        text: "Two workers polling a jobs table with FOR UPDATE both wait on the same first row. SKIP LOCKED tells the second worker to ignore rows it cannot lock right now and take the next one. The result is not a consistent picture of the table. A report must not use it. A queue wants exactly that.",
      },
      {
        type: "figure",
        id: "queue",
        caption: "Worker A already locked job 10. Worker B’s SKIP LOCKED claim returns job 11. Job 12 is still free for a third worker.",
      },
      {
        type: "sql",
        caption: "Claim one queued job. The partial index from the index chapter keeps this seek small.",
        code: `UPDATE jobs
SET status = 'running',
    locked_by = $worker,
    started_at = now()
WHERE id = (
  SELECT id
  FROM jobs
  WHERE status = 'queued'
  ORDER BY id
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
RETURNING id, payload;`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "Do the network call after you release the connection",
        text: "The row lock lives until COMMIT, and the connection is busy that whole time. Mark the job running, commit, call the other service, then mark the job done in a second short transaction. Store a lease timestamp so a crashed worker’s job can be claimed again. Holding FOR UPDATE across an HTTP call is how the pool empties.",
      },
      {
        type: "callout",
        tone: "trap",
        title: "SKIP LOCKED and NOWAIT",
        text: "NOWAIT errors if any chosen row is locked. SKIP LOCKED skips those rows and may return fewer than LIMIT. Neither waits. Both still take the table-level ROW SHARE lock.",
      },
    ],
  },
  {
    n: 19,
    slug: "deadlocks",
    part: "concurrency",
    title: "Deadlocks and optimistic versions",
    kicker: "Lock two rows in the same order. When you cannot, retry the transaction that PostgreSQL aborts.",
    level: "core",
    sources: [
      { label: "PostgreSQL deadlocks", href: `${pg}/explicit-locking.html` },
    ],
    blocks: [
      {
        type: "p",
        text: "Session A updates account 1, then account 2. Session B updates account 2, then account 1. Each holds the row the other wants. PostgreSQL detects the cycle and aborts one session with SQLSTATE 40P01. Which one is aborted is not a promise.",
      },
      {
        type: "sql",
        caption: "Same order on every code path. Sorting the two ids before the updates removes the cycle.",
        code: `BEGIN;
UPDATE accounts SET balance = balance - 10 WHERE id = 1;
UPDATE accounts SET balance = balance + 10 WHERE id = 2;
COMMIT;`,
      },
      {
        type: "p",
        text: "An optimistic version does not wait. The application writes only if the version it read is still current. Zero rows means someone else committed, and the application reloads.",
      },
      {
        type: "sql",
        code: `UPDATE orders
SET status = 'paid',
    version = version + 1
WHERE id = $1
  AND version = $2;`,
      },
      {
        type: "ul",
        items: [
          "Optimistic versions fit a user clicking Save, where a conflict is rare and showing “someone else edited this” is acceptable.",
          "FOR UPDATE fits a single hot row that must be decided in order: a balance, a seat, the head of a queue.",
          "A deadlock error and a serialization failure are both retries. The statement that talks to an external system belongs outside the transaction you might run twice.",
          "Locks wait forever unless you set lock_timeout. A forgotten idle transaction holding FOR UPDATE is a production incident. idle_in_transaction_session_timeout exists for that session.",
        ],
      },
    ],
  },
];
