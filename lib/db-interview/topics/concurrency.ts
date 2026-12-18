import type { Concept } from "../types";

export const concurrencyConcepts: Concept[] = [
  {
    id: "lost-update",
    title: "The lost update on the last seat",
    because: "Two buyers both read “1 seat free,” both write “sold,” and the seat is double-booked. A transaction around each person’s statements does not close the race if the decision happened in the application.",
    expect: {
      sde1: "Name the lost update and close a single seat with a conditional update or a unique booking row. Say why BEGIN/COMMIT around a read in the app still loses.",
      sde2: "When the rule spans rows (two seats, or a seat plus a capacity counter), lock in a fixed order or run serializable and retry the abort.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Stock is 1. Two checkouts read 1. Both write 0.",
        body: "The application reads seats.status, sees free, and later updates it to sold. The other checkout does the same with the value it already read. The last write wins, and two people hold the same seat. The same shape is a balance the app reads, subtracts from, and writes back. Atomicity wants the charge and the seat flip to commit together. Isolation wants the decision itself to be inside the database. A transaction around a stale read does not provide that.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Put “still free” in the update, or make a second booking fail a unique key",
        body: "UPDATE seats SET status = 'sold', holder_id = $1 WHERE id = $2 AND status = 'free' RETURNING id. Zero rows means you lost the race; do not charge. A bookings table with UNIQUE (show_id, seat_no) does the same job on insert. The check and the write are one statement, so read committed is enough for this predicate. You should be able to call the bug a lost update and walk through why a SELECT followed by an UPDATE without the status predicate still double-books.",
        sql: `UPDATE seats
SET status = 'sold', holder_id = $1
WHERE id = $2 AND status = 'free'
RETURNING id;`,
      },
      {
        phase: "Still costly",
        title: "One predicate cannot see two rows",
        body: "A capacity counter in another row, or “these two seats together,” is not protected by a predicate on one seat. Two transactions can each pass their own conditional update and together exceed the limit. Raising the session to repeatable read gives each a snapshot and still allows that write skew: each snapshot was legal, and the combination is not. Holding a lock across the human’s payment screen pins the seat for as long as the network call takes.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "One statement when you can. A short locked transaction or a serializable retry when you cannot.",
        body: "Keep the conditional update for a single-row rule. When the rule spans rows, lock them in a fixed id order with SELECT … FOR UPDATE, do the writes, and commit before you call anything outside the database. Or run that short transaction at serializable and retry it when the engine aborts you with a serialization failure. The charge that leaves the database uses the idempotency key so the retry does not capture twice.",
        tradeoff: "The conditional update is fast and blind to any invariant you forgot to write down. Serializable isolation aborts more work under contention. Row locks serialize the hot seats and deadlock if two code paths lock in different orders. Prefer the unique key when the product can be stated as “this pair of columns exists at most once.”",
      },
    ],
  },
  {
    id: "acid-commit",
    title: "What a commit actually puts on disk",
    because: "A transfer can crash after the debit and before the credit, and “we returned success” can happen before the disk has the record.",
    expect: {
      sde1: "Define atomicity, consistency, isolation, and durability on one transfer, and keep both legs in one transaction.",
      sde2: "Say that the commit record in the log is the durability boundary, that data pages can be written later, and that turning fsync off means acknowledged commits can disappear.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Forty dollars leaves account A and never arrives in B",
        body: "The process updates A, and the machine dies before it updates B. Or it updates both in memory, tells the client the transfer succeeded, and dies before those pages reach disk. On restart one of the accounts is wrong, or both updates are gone after you already showed a receipt.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Both updates, one transaction, constraints on the money",
        body: "BEGIN, debit A, credit B, COMMIT. Atomicity is that pair. A CHECK (balance >= 0) is the consistency rule the engine will enforce; a rule that lives only in the service is skipped by the next script. Isolation is other sessions not observing the debit without the credit, which you get by committing them together and by the isolation level you run. Durability is the promise that a successful commit is still there after a process crash.",
      },
      {
        phase: "Still costly",
        title: "Autocommit, a constraint only in the app, or a commit that does not flush",
        body: "Two statements on autocommit are two transactions. A replica that has not applied the commit is a different problem (freshness), and people fold it into the word consistency. The durability knob is also real: if the engine is allowed to return success before the log is on stable storage, a crash loses acknowledged commits. The four letters do not describe that configuration.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "The log is flushed, the pages can wait",
        body: "On commit the engine appends a commit record to the write-ahead log and flushes that log (fsync, or a group of them) before it returns success. The heap pages can be written later; recovery replays the log. Consistency in the ACID sense is your constraints plus the isolation level, not “all replicas agree.” Isolation is provided by locks or by row versions, and it is only as strong as the level you set. Group commit batches several transactions into one flush so the disk sync is shared.",
        tradeoff: "A flush per commit is latency. Group commit amortizes it and makes a single transaction wait for the batch. synchronous_commit = off in Postgres (and the equivalent relaxed flush elsewhere) returns earlier and can lose the last commits in a crash. That is a product decision about the receipt you already showed the user.",
      },
    ],
  },
  {
    id: "anomalies-isolation",
    title: "The anomaly, then the isolation level that forbids it",
    because: "Each isolation level exists to forbid a specific interleaving, and the defaults are not serializable. Postgres defaults to read committed. InnoDB defaults to repeatable read.",
    expect: {
      sde1: "Define a dirty read and a race you have seen, and refuse to price an order off data that might roll back. Know that read committed still lets a later statement see new commits.",
      sde2: "Map dirty read, non-repeatable read, phantom, and write skew to a level, and name the mechanism: snapshot, next-key locks, or serializable snapshot isolation. Retry 40001.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The report total changes while it runs, and two doctors both go off call",
        body: "A report sums balances, then sums them again and sees a different number (non-repeatable read). A second query in the same transaction sees a new order that matches the same predicate (phantom). Two doctors each see the other as on call and both toggle off, leaving zero on call (write skew). A dirty read would price an order from a value another transaction later rolls back.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Read committed, and no decisions from uncommitted rows",
        body: "Read uncommitted would allow a dirty read. Postgres treats that level as read committed, so you do not get dirty reads there anyway. Read committed means each statement sees only data that has committed, and the next statement can see newer commits. That is the default in Postgres and it is the right level for a large share of CRUD. It does not freeze a report, and it does not stop the seat race by itself.",
      },
      {
        phase: "Still costly",
        title: "Repeatable read freezes a snapshot and still allows write skew",
        body: "Repeatable read gives the transaction a snapshot, so the report’s two sums agree. In Postgres that level is snapshot isolation: writers do not block the snapshot, and write skew survives, because each doctor’s snapshot was legal when they read it. InnoDB’s repeatable read is the default and uses next-key (gap) locks on locking reads to stop many phantoms; a plain consistent read uses the snapshot. Those are different mechanisms with the same name. Say which engine you are in.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Pick the level from the anomaly, and retry the abort",
        body: "Dirty reads: read committed already stops them. Non-repeatable reads: repeatable read. Phantoms: serializable, or InnoDB locking reads at repeatable read when you actually take the locks. Write skew: serializable. Postgres serializable is serializable snapshot isolation: it watches for a dangerous read/write pattern and aborts one transaction. InnoDB serializable turns plain selects into shared locks, so it blocks schedules by waiting. Either way the application retries the transaction on a serialization failure (SQLSTATE 40001) with a bound and jitter. A conditional update or a unique constraint at read committed is often the better fix for a single-row invariant than raising the level of every transaction.",
        tradeoff: "Stronger isolation means more aborts (Postgres SSI) or more lock waits (2PL-style and InnoDB gap locks). A long serializable transaction aborts more work and holds a snapshot that delays vacuum. Use the strong level on the short transaction that contains the invariant, not on the report that only needed a snapshot.",
      },
    ],
  },
  {
    id: "mvcc",
    title: "Readers that do not block writers",
    because: "A long analytics query should not stop checkout from updating a row, and checkout should not wait for the report to finish reading it.",
    expect: {
      sde1: "Keep transactions short so whatever they hold is brief, and say the goal: a reader and a writer on the same hot row should not queue behind each other for a pure read.",
      sde2: "Explain MVCC: a reader sees a snapshot of committed versions, a writer creates a new version, and writers still conflict with writers. Name the storage cost: dead tuples in Postgres, undo in InnoDB.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The nightly report holds a lock the checkout needs",
        body: "Under a locking reader, the report’s shared locks cover the rows it has touched, and an update to one of those rows waits until the report ends. Checkout times out at 9:01. Killing the report is how the on-call fixes revenue.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Short transactions, and no lock for a read that can stand a snapshot",
        body: "The first fix is to stop holding a transaction open across a file export or an HTTP call. A read that only needs a consistent picture should not take FOR SHARE on every row. You should be able to say why the report and the checkout collided: the read was using a lock.",
      },
      {
        phase: "Still costly",
        title: "SELECT FOR SHARE on a report recreates the queue",
        body: "Adding FOR SHARE “for consistency” brings the lock back. The report is consistent and checkout waits. A long transaction also pins old row versions even when it took no explicit lock, so the table grows while it runs. The concurrency win is not free.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Serve the reader a snapshot, and let the writer make a new version",
        body: "MVCC gives each statement or transaction a snapshot: the set of commits that were visible when it started. A reader ignores versions that committed later and versions that were not committed yet. A writer does not overwrite the bytes the reader still needs; it creates a new version and marks the old one dead (Postgres, in the heap) or records the previous image in the undo log (InnoDB). Readers do not block writers, and writers do not block ordinary readers. Two writers updating the same row still conflict: the second waits or the statement fails, depending on the engine and the clause. Postgres identifies versions with the creating and deleting transaction ids (xmin and xmax).",
        tradeoff: "Snapshots do not by themselves stop write skew, and old versions have to be reclaimed or the table and the undo log grow. That reclamation is vacuum in Postgres and purge in InnoDB, covered with the storage engine. MVCC is why read committed stays fast. It is not why the last seat is safe.",
      },
    ],
  },
  {
    id: "pessimistic-locking",
    title: "Claiming a job without handing it to two workers",
    because: "Two workers select the same queued row and both start the job. The bug is a status read used as a lease.",
    expect: {
      sde1: "SELECT … FOR UPDATE inside a transaction, then mark the row, and re-check the status after you have the lock.",
      sde2: "Use SKIP LOCKED so workers take different rows, FOR SHARE only when you mean a shared lock, and a short claim plus a lease so a crashed worker does not hold a database lock for the whole job.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The queue hands one job to two workers",
        body: "SELECT id FROM jobs WHERE status = 'queued' ORDER BY run_at LIMIT 1, then in a later statement update it to running. Both workers select the same id before either updates. The customer gets two emails, or the payout runs twice.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Lock the row you are about to claim",
        body: "BEGIN; SELECT id FROM jobs WHERE status = 'queued' ORDER BY run_at LIMIT 1 FOR UPDATE; then update that id to running and COMMIT. The second worker blocks on the lock. When it proceeds, it must re-check status, because the row it waited on may no longer be queued. Hold the transaction only across the claim.",
        sql: `BEGIN;
SELECT id FROM jobs
WHERE status = 'queued' AND run_at <= now()
ORDER BY run_at
LIMIT 1
FOR UPDATE;`,
      },
      {
        phase: "Still costly",
        title: "Every worker queues behind the first row",
        body: "FOR UPDATE without SKIP LOCKED makes the whole pool wait on whichever row sorts first. A worker that crashes mid-transaction holds the lock until the connection dies. FOR SHARE lets other readers take shared locks and still blocks the update you need; it is the wrong clause for a lease. Locking jobs in an order that differs per code path deadlocks.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Skip locked rows, commit the claim, and lease the work",
        body: "SELECT … FOR UPDATE SKIP LOCKED LIMIT 1 takes the first queued row nobody else has locked, so each worker locks a different job. Commit as soon as the status is running and a lease_until is set. Do the work after the transaction ends. A sweeper requeues rows whose lease expired, which means the job itself must be safe to run twice (the idempotency key on the side effect). Index (status, run_at) or, in Postgres, a partial index WHERE status = 'queued'.",
        sql: `SELECT id FROM jobs
WHERE status = 'queued' AND run_at <= now()
ORDER BY run_at
FOR UPDATE SKIP LOCKED
LIMIT 1;`,
        tradeoff: "SKIP LOCKED can pass over a row that a stalled transaction still holds, so that job waits until the stalled transaction ends. A lease that is too short double-runs the job; a lease that is too long delays recovery. The database lock is for the claim. It is a poor lock for a ten-minute job.",
      },
    ],
  },
  {
    id: "optimistic-locking",
    title: "A version column for edits that rarely collide",
    because: "Two editors open the same product description, and the second save wipes the first. Holding a row lock from the moment the form opened pins that row for a human’s think time.",
    expect: {
      sde1: "Describe a version integer the form carries, and the rule “save only if the version is still the one I loaded.”",
      sde2: "Put that check in the UPDATE predicate, increment the version, and define the retry: reload, or show a conflict. Know when a hot row wants a lock instead.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Editor B saves over editor A’s paragraph",
        body: "Both load version 3. A writes a new description and stores version 4. B’s save writes B’s description, which was based on version 3, and A’s paragraph is gone. A row lock taken when the form opened would have prevented it and would have blocked everyone else for as long as B’s tab stayed open.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Carry the version you read",
        body: "The row has version integer not null. The form submits the description and the version it loaded. The application intends to update only when the stored version still matches. You can walk through A succeeding and B being told to reload. That is the design, stated as a compare-and-swap.",
      },
      {
        phase: "Still costly",
        title: "A check in the application, after a separate SELECT, is the seat race again",
        body: "SELECT version, see 3, then UPDATE … SET version = 4 with no predicate. Both editors pass the select. The compare has to be inside the update that does the write, or it is a lost update with an extra column.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "UPDATE … WHERE version = the one I had",
        body: "UPDATE products SET description = $1, version = version + 1 WHERE id = $2 AND version = $3. Zero rows updated means someone committed first. Reload and merge, or return a conflict and keep the user’s draft. No lock is held while they type. Use this when conflicts are rare and the transaction would otherwise span think time.",
        sql: `UPDATE products
SET description = $1, version = version + 1
WHERE id = $2 AND version = $3;`,
        tradeoff: "Under a hot row (a flash-sale counter, a single inventory cell) every writer retries and you wanted a single atomic increment or a short pessimistic lock. Optimistic locking also covers one row per statement. A form that edits the product and its prices checks a version on each row it writes, or the price update can still clobber.",
      },
    ],
  },
  {
    id: "deadlocks",
    title: "Two transactions, two locks, opposite order",
    because: "Transaction 1 locks seat A then seat B. Transaction 2 locks seat B then seat A. Each waits for the other.",
    expect: {
      sde1: "Recognize a deadlock, know the database aborts one transaction, and retry that transaction from the start.",
      sde2: "Lock rows in a global order in every code path, keep the transaction short, and bound the retries with jitter.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Booking two seats in the order the UI sent",
        body: "One request locks seat 12 then seat 14. The other locks seat 14 then seat 12. Each holds the first lock and waits for the second. The same cycle happens when one path locks the user then the order, and another path locks the order then the user. Neither commit will ever happen on its own.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "The engine detects the cycle and aborts one side",
        body: "The database does not wait forever. It picks a victim, rolls that transaction back, and returns a deadlock error. The other transaction proceeds. The client retries the victim’s whole transaction. Retrying only the statement that failed, inside a transaction that is already aborted, does nothing useful.",
      },
      {
        phase: "Still costly",
        title: "The same pair deadlocks again if the order stays random",
        body: "A retry with the same lock order collides with the next opposite request. A high rate of deadlocks is a design problem that detection is papering over. Missing indexes make it worse: the engine locks more rows while it looks for the one you meant, and those extra locks join cycles you did not draw.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "One global order, short transactions, bounded retries",
        body: "Sort the seat ids and lock the lowest first, in every code path, including the admin tool. Across types, pick an order and keep it: user, then order, then coupon. Keep the transaction to the locks and the writes; do not call a payment provider while you hold them. On deadlock and on serialization failure, retry the transaction a small number of times with jitter. Index the lookup so you lock the row you named.",
        tradeoff: "A total order is easy inside one table and awkward when a new code path takes the locks in the “obvious” order. Detection remains the safety net for the path you missed. Retries need an idempotent transaction or the second attempt double-charges.",
      },
    ],
  },
  {
    id: "hot-row",
    title: "The counter everyone updates",
    because: "Every like runs UPDATE posts SET like_count = like_count + 1 WHERE id = $1, and that one row becomes a queue.",
    expect: {
      sde1: "Recognize a hot row, and increment it in one statement so the count is at least correct. Know the ceiling is that row’s update rate.",
      sde2: "Split the counter into buckets or append events and aggregate, and say whether the number on screen may be briefly stale.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "A celebrity post, and a single row lock",
        body: "Thousands of likes per second all update one posts row. The row lock serializes them. Throughput flattens at what one row can absorb, while the app servers are idle. Old versions of that row pile up under MVCC. The like count is correct and the product is down.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "One atomic increment, and a name for the bottleneck",
        body: "UPDATE posts SET like_count = like_count + 1 WHERE id = $1 is race-free for the count. The application must not read the count, add one, and write it back. You should be able to say the remaining limit: all of those updates still take turns on one row. This is a throughput problem sitting on top of a solved correctness problem.",
      },
      {
        phase: "Still costly",
        title: "The statement is the bottleneck",
        body: "A faster language or a bigger pool does not raise the rate of commits to one hot tuple. Secondary indexes on the row get updated too if you touch indexed columns. Readers of that row also churn cache lines and undo or dead tuples. Caching the count in Redis without a durable event loses likes when the cache restarts.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Spread the writes, and read a sum",
        body: "Insert a like as its own row (user_id, post_id) with a unique pair so a double-click is one like, and maintain the displayed count asynchronously. Or keep N counter rows (post_id, bucket) and increment a bucket chosen at random; the read sums the buckets. The unique like row is the source of truth when someone unlikes. The number on the screen can lag by a second.",
        tradeoff: "You give up a single realtime cell that is both exact and uncontended. A bucket sum is exact after the sum and stale if you cache it. An async rollup loses the last second of increments if it crashes, unless the like event was durable first. If the product requires an exact count with no lag, the hot row is the design, and the traffic has to fit in one row.",
      },
    ],
  },
  {
    id: "idempotent-writes",
    title: "The retry that must not charge twice",
    because: "The client timed out and retried, and the first request had already captured the payment. A second charge is the incident.",
    expect: {
      sde1: "Require an idempotency key, store it under a unique constraint, and treat the second insert as “return the first result.”",
      sde2: "Save the response with the key in the same transaction, and do not repeat a side effect (email, card network) on a replay. Hand the outbound event to an outbox if it has to happen exactly once in spirit.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Success was committed, and the HTTP response was lost",
        body: "POST /charges has no key. The server captures the card and commits. The connection drops. The client retries the POST. A second charge lands. The same thing happens when a worker redelivers a queue message after it has already sent the email and then crashed before ack.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "A unique key so the second insert cannot create a second charge",
        body: "The client sends an idempotency key (a UUID it generated for this button press). You store it on the charge with a unique constraint. The retry hits the constraint, loads the original charge, and returns it. The race is the upsert problem from the SQL section, seen from the client’s timeout.",
      },
      {
        phase: "Still costly",
        title: "The side effect ran before you noticed the key",
        body: "If the handler sends the email and then inserts the key, the retry sends another email and then collides. If you store the key and not the response, the retry does not know what status to return and may run the business logic again. A key reused with a different amount has to be a conflict, or you will replay the wrong operation and call it success.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Record the key and the outcome together, and make the outbound call replay-safe",
        body: "In one transaction, insert the idempotency key and the charge row (or look up the key and return the stored response without doing the work again). Compare the request hash: the same key with a different body is an error. Side effects that leave the database happen after commit and carry the same key, or they are rows in an outbox inserted in that transaction and published at least once. Consumers dedupe on the key. Give keys a retention window so the table does not grow without bound.",
        tradeoff: "At-least-once delivery means the consumer must tolerate duplicates; the key is how. A retention window that is shorter than the client’s retry window causes a second charge. Keys do not make an unsafe handler safe. They make a handler that checks the key safe.",
      },
    ],
  },
];
