import type { Concept } from "../types";

export const scaleConcepts: Concept[] = [
  {
    id: "replication-topologies",
    title: "A second copy of the data",
    because: "One machine is a single point of failure and a write ceiling. Copying the bytes is not one design: who accepts writes, and how fresh a copy has to be, changes the product.",
    expect: {
      sde1: "Draw a single primary with replicas. Writes go to the primary. Replicas can serve reads and can be promoted. Async replication can lose the last commits.",
      sde2: "Choose single-leader, multi-leader, or leaderless quorum for a concrete write conflict and failure story. Give N, R, and W a reason.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The primary dies, or its write rate is the ceiling",
        body: "Checkout writes one Postgres primary. When that box is gone, writes stop. When the write rate exceeds what one box can fsync, adding app servers does nothing. You want another copy that can take over, and you may want copies that can answer reads.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "One leader, replicas that apply the log",
        body: "All writes go to the primary. Each replica receives the log and applies it. Reads that can stand a delay go to replicas. If the primary dies, a replica is promoted and clients have to find it. Asynchronous replication means the primary commits before every replica has the record, so a crash can lose commits that had not shipped to the replica you promote.",
      },
      {
        phase: "Still costly",
        title: "The primary is still the write ceiling, and sync replication stalls with its partner",
        body: "Waiting for a replica to flush (synchronous replication) shrinks the loss window and adds a round trip. If you require that replica and it is down, commits stall or you fall back to async and you should say which. A second region that must accept writes cannot, because there is only one leader. Two leaders that both accept a write to the same row need a conflict rule, and last-write-wins drops one of the writes.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Pick the topology from who must write during a partition",
        body: "Single leader plus async replicas is the default for a product database. Add one synchronous replica when losing an acknowledged payment commit is unacceptable and you can pay the latency and the dependency. Multi-leader (two regions each accepting writes) fits when a region must keep writing through a partition, and only for data with a merge story. Leaderless replication lets any replica accept a write. With N copies, a write succeeds after W acknowledgements and a read waits for R. Choose R + W > N so a successful read quorum overlaps a successful write quorum and sees the newest write that quorum completed, if you are not using a sloppy quorum that acknowledged a write on a stand-in node. Cassandra and Dynamo-style systems work this way. Conflicts between two racing writes still need a rule; a timestamp is a rule, and it loses updates when clocks disagree.",
        tradeoff: "More replicas raise failure tolerance and the cost of a quorum. R + W > N is not linearizability: clocks, sloppy quorums, and a read that returns before all repairs finish can still show an older value. Multi-leader conflicts are an application problem you do not get to postpone until after the outage.",
      },
    ],
  },
  {
    id: "replication-lag",
    title: "The read that misses the write you just did",
    because: "The user posts a comment, the next read hits a replica that has not applied it, and the comment vanishes until they refresh.",
    expect: {
      sde1: "After a user writes, read that user’s next view from the primary. Do not use a replica to decide uniqueness, authorization, or “did the payment land.”",
      sde2: "Provide read-your-writes and monotonic reads from log positions. Discover the primary after failover instead of pinning a host. A replica can serve the feed.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The comment disappears, then a later request brings an older page back",
        body: "The write went to the primary and the read went to a replica a few hundred milliseconds behind. That is the “did my post fail?” ticket. A second bug is monotonic reads: the next request lands on a replica that is even further behind, and a comment they already saw disappears. A third is routing: the “is this email registered” check reads a replica and creates a duplicate, or after failover the app still talks to the old primary’s address.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "The writer reads the primary for a while",
        body: "For a short window after a user’s write, send that user’s reads to the primary. Uniqueness checks, permission changes, and payment status read the primary every time, not only after a write you happened to notice. A replica is for a feed, a report, or a search index where being a second behind is acceptable. Say this before you draw a topology.",
      },
      {
        phase: "Still costly",
        title: "Sticky-to-primary forever, and a clock guess about lag",
        body: "Sending all of a power user’s reads to the primary removes the reason you added replicas. “Replica lag is usually under one second, so sleep and retry” fails open during a stall, and the stall is exactly when the bug happens. Pinning a process to one replica gives monotonic reads only until that replica dies or falls behind the one you were on.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Compare log positions, and treat the primary as a discovered role",
        body: "Read-your-writes: the session remembers the log position of its last write (an LSN in Postgres) and reads a replica only if that replica has applied at least that position; otherwise it reads the primary. Monotonic reads: the session remembers the position it last observed and refuses a replica behind that position, so time does not go backwards. Wall clocks are the wrong instrument. After failover, take the new primary from the orchestrator or the proxy. Do not promote a replica that is missing commits you acknowledged under synchronous replication. A load balancer that still routes writes to the old primary will split brain the data.",
        tradeoff: "Position checks add a lookup or push the decision into a proxy. Primary reads after writes concentrate load on the users who write the most, which is the correct trade and a capacity plan. Session guarantees are not linearizability for a different user who must see the comment immediately; that reader needs the primary or a quorum read.",
      },
    ],
  },
  {
    id: "sharding",
    title: "Splitting writes when one primary is not enough",
    because: "Replicas add read capacity. They do not add a second writer for the same row, and a bigger box runs out.",
    expect: {
      sde1: "Move a workload that does not belong on the transactional primary (sessions, blobs, analytics) onto its own database before you shard the orders table.",
      sde2: "Choose a shard key you can put in almost every query. Contrast range, hash, and consistent hashing, and name hot keys, cross-shard joins, and where a unique constraint lives.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The primary’s write rate is the product’s write rate",
        body: "Reads already go to replicas and the primary is saturated on WAL. Orders, sessions, and image metadata share it. A report query and a checkout contend for the same buffer pool. Adding a second primary without a rule for which one owns a row means two writers and lost updates.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Split by table or by service before you split by key",
        body: "Vertical partitioning: sessions and blobs leave the orders database. Analytics reads a replica or a warehouse, not the primary. Each database still has one writer. You have removed load without giving up joins inside orders. Many systems that “need sharding” need this, and a candidate who reaches for shards first will spend the interview on cross-shard joins they created.",
      },
      {
        phase: "Still costly",
        title: "One orders table can still outgrow one machine",
        body: "Vertical splits do not help when the hot table itself does not fit or its write rate does not. A join from a shard of orders to a shard of users becomes an application join or a copy of the user columns onto the order. A unique email across all shards is no longer a local unique index. A range of user ids puts the newest signups on one shard and that shard is hot.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "A shard key that matches the request, and a plan for everything else",
        body: "Horizontal sharding puts rows with the same key on the same shard so a transaction stays local. Range sharding (user ids 0–1M on shard 1) keeps range scans local and creates a hot edge: the latest time bucket, or one celebrity’s key. Hash sharding (hash(user_id) % N) spreads writes and turns “everyone in this city” into a fan-out to every shard. Moving from N shards to N+1 with a modulo hash moves almost every row. Consistent hashing puts keys on a ring so adding a node moves about 1/N of the keys; a single hot key is still hot, because hashing does not split one celebrity unless the key itself is finer. Secondary indexes are either local (each shard indexes its own rows, and a lookup by email fans out) or global (another service, written on the ingest path, and stale if that write fails). Cross-shard joins are something you denormalize or fan out, not something the database does cheaply.",
        tradeoff: "You give up easy unique constraints, easy joins, and easy transactions that touch two keys. Rebalancing is an operational project. If you cannot name a key that is present on the queries and colocates the rows of one transaction, keep the single primary and split vertically. A hot key (one tenant that is half the traffic) needs its own shard or its own database no matter how clever the hash is.",
      },
    ],
  },
  {
    id: "cap-pacelc",
    title: "What you give up when replicas cannot talk",
    because: "During a network partition, “never lose an update” and “always answer” are not both available, and on a healthy network you still trade latency for freshness.",
    expect: {
      sde1: "A single primary is consistent for writes and unavailable for writes when that primary cannot be reached. A replica read can be stale. Say which features can stand that.",
      sde2: "Use PACELC: under a partition choose availability or consistency; otherwise choose latency or consistency. Separate linearizability from eventual consistency per API.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The rack with the primary is unreachable, and the feed is a different product from the seat map",
        body: "Checkout must not sell the last seat twice. The home feed can be a few seconds old. A partition between regions makes you choose, for each operation, whether to refuse or to answer from the side you are on. Quoting a database’s marketing category does not make that choice.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Name the feature that can be stale and the feature that cannot",
        body: "Writes to a single primary stop when the primary is unreachable. That system is choosing consistency over availability for writes. Reads from a replica proceed and can be old. That is eventual consistency for those reads: if writes stop, replicas converge to the same data, and the product has to tolerate the wait. Say this per feature. Inventory and the feed do not share a setting.",
      },
      {
        phase: "Still costly",
        title: "CAP only speaks about the partition",
        body: "CAP says that under a partition you cannot have both linearizable consistency and availability for the same operation. It says nothing about a normal afternoon, when the network is fine and a local replica is faster than a quorum. Teams pick an “AP database” and are surprised that healthy-cluster reads are stale too, because that was a latency choice, not a partition choice.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "PACELC, and a guarantee named on the API",
        body: "If there is a partition, choose availability or consistency. Else (the common case), choose latency or consistency. Linearizability means there is a single order of operations on that object and a read returns the latest committed write. Seat sales and balances want it, usually by going to the leader or a quorum. Eventual consistency means replicas converge if writes stop; it does not say how long a reader waits, and it fits feeds, counters, and search. Session guarantees (read-your-writes, monotonic reads) sit between them and are what “my own post appears” usually means. Give each API one of these words.",
        tradeoff: "A linearizable read costs a trip to the leader or a quorum. An eventual read is local and can be wrong for a while. A system can be linearizable for the seat row and eventual for the feed without contradiction. “We are CP” is not an answer an interviewer can grade.",
      },
    ],
  },
  {
    id: "n-plus-one",
    title: "One query per row in the loop",
    because: "Rendering 20 orders by querying the order, then each order’s user, then each order’s items, is dozens of round trips. The database is fine and the network is not.",
    expect: {
      sde1: "Replace the loop with a join or a single WHERE id IN (…) for the ids you already have. This is the bug to look for in ORM code.",
      sde2: "Batch with a per-request loader when the object graph is awkward to join, cap the IN list, and watch join fan-out. Do not share that loader across requests.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The order page issues one query per line item",
        body: "The ORM lazy-loads the user when you touch order.user, and the items when you touch order.items, inside a loop. Locally, with no latency, it is invisible. In production each query is a pool checkout and a round trip. Twenty orders become one query plus twenty plus twenty more. A trace shows a staircase of identical statements.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Ask for the related rows once",
        body: "Eager-load, or write the join, or collect the user ids and SELECT … WHERE id IN (…). You turned N queries into one or two. Do it before you add a cache. A cache of the N+1 pattern is still N cache lookups and a stampede on a cold start.",
        sql: `SELECT o.id, u.email
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.id = ANY($1::bigint[]);`,
      },
      {
        phase: "Still costly",
        title: "The join multiplies rows, and the IN list becomes a payload",
        body: "Joining orders to items in the same SELECT repeats the order once per item (the fan-out from the SQL section). An IN list of fifty thousand ids is a large packet and a poor plan. Holding the connection for the whole loop, even after you have “fixed” some of it, keeps a pool slot busy. A loader cached at process scope can serve one request’s user to a different request.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Batch per request, and keep the grain straight",
        body: "A DataLoader collects the ids touched while rendering one request and issues one query per entity type at the end of the tick. Scope it to the request so a cached entity cannot leak across tenants or users. For a large parent set, join on the server or page the parents with a keyset and load children for that page only. Load children with their own query grouped by parent id so the order row is not repeated. Cap any IN list; above the cap, join or page.",
        tradeoff: "Batching waits until the ids are known, which is usually “the rest of this request” and adds a small delay to coalesce. A process-wide cache instead of a per-request loader is faster and will eventually serve a stale or cross-tenant row if the key is wrong. The IN-list fix is the right SDE-1 answer and becomes the wrong one at tens of thousands of ids.",
      },
    ],
  },
  {
    id: "connection-pooling",
    title: "Connections are a scarce resource",
    because: "Postgres starts a process per connection. A thousand app instances with a pool of 50 each will exhaust the database while its CPU is idle.",
    expect: {
      sde1: "Use a pool in the process (HikariCP or the equivalent). Do not open a connection per query, and do not hold one across an outbound HTTP call.",
      sde2: "Put a multiplexer such as PgBouncer in front when instance count times pool size exceeds max_connections. Know what transaction pooling does to session state.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "“Sorry, too many clients already” while the CPU graph is flat",
        body: "Each web process opens connections eagerly. A deploy doubles the process count and the database refuses new connections. Serverless functions open one connection per invocation and never reuse it. Queries inside a request that also calls a payment provider hold the connection for the whole call. The database spends its time on context switches and memory for idle backends.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "A small pool, returned before you leave the process",
        body: "An in-process pool (HikariCP on the JVM, the driver’s pool elsewhere) reuses connections. Size it from the database’s max_connections divided across the instances you will actually run, with headroom for admin and migrations, not from a benchmark that ran one instance. Open a transaction, do the queries, commit, return the connection. The payment call happens outside that transaction.",
      },
      {
        phase: "Still costly",
        title: "Instances times pool size still exceeds the server",
        body: "A correct pool of 20, times 200 instances, is 4,000 connections. Idle connections count against max_connections. Session state pins you to one backend: SET, temporary tables, LISTEN/NOTIFY, and advisory locks taken outside a transaction. Prepared statements that outlive the transaction do the same.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "A server-side pooler, transaction mode, and a ceiling you can draw",
        body: "PgBouncer sits in front of Postgres and lets many client connections share a few server connections. Transaction pooling assigns a server connection only for the duration of a transaction, which is the mode that raises the client count. It does not preserve session state: a SET, a temp table, LISTEN, or an advisory lock held past COMMIT will not stick to the next transaction, because the next transaction may run on another backend. Named prepared statements need a pooler configured to track them (PgBouncer can cache a bounded set) or they should stay inside the transaction. HikariCP remains the pool inside the JVM; PgBouncer is the multiplexer when the number of processes is the problem. MySQL’s equivalent problem wants a MySQL-aware proxy, not PgBouncer.",
        tradeoff: "Transaction pooling is the scalability win and the source of bugs that pass on a laptop with one connection. A pool that is too small queues latency in the app. A pool that is too large returns you to the original outage. Set the ceiling from max_connections, not from the default in the example config.",
      },
    ],
  },
  {
    id: "caching",
    title: "A cache in front of a hot read",
    because: "The row is hot, the database should not serve it fifty thousand times a second, and the moment the cache entry expires those fifty thousand requests come back together.",
    expect: {
      sde1: "Cache-aside: read the cache, fill it from the database on a miss, and delete the key when you write. This sits next to “do not N+1.”",
      sde2: "Choose write-through or write-behind only with a durability story. Stop a stampede with a single refresher and a jittered TTL. Do not cache the seat map as if it were a product page.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The product page melts the primary, and then the cache expires",
        body: "A popular SKU is read far more often than it is written. Every read hits Postgres. You add a cache with a five-minute TTL. All instances miss in the same second when the key expires, and the database sees the full traffic again (a stampede). A price update commits, and for five minutes the page sells the old price.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Cache-aside, and delete the key on write",
        body: "On read, look up the key. On miss, read the database and set the cache. On write, update the database and delete the cache key rather than writing a value you computed in a race with another request. The next read refills. The database remains the source of truth. Cache the product page, not the “is this seat free” bit, unless you have a story for correctness.",
      },
      {
        phase: "Still costly",
        title: "A stale refill, a stampede, and two other write policies with sharper edges",
        body: "Delete the key, then a reader with a lagging replica refills the cache with the old price, and the delete already happened. A fixed TTL aligns every instance’s expiry. Write-through writes the cache and the database together: the cache stays warm, the write waits for the cache, and a cache outage blocks the write. Write-behind writes the cache and flushes later: the write is fast, and a crash before the flush loses it.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Invalidate, single-flight the refill, jitter the TTL",
        body: "Stay on cache-aside for data the database owns. After a write, delete the key; if you must avoid the stale refill, the writer can set the new value only when it knows it read the primary, or it can lease the key so only one filler runs. A mutex (single-flight) lets one request rebuild the key while others wait or serve the previous value for a bounded time. Add jitter to the TTL so keys do not expire on the same second. Write-behind is for data you can lose or rebuild, such as a display counter whose durable form is an event you already appended. A seat available flag stays on the database path that holds the invariant.",
        tradeoff: "The mutex is a bottleneck and a stuck lock if it has no timeout. Jitter spreads misses and does not remove them. Serving a slightly stale value during refresh means a user can see the old price for that grace period; say the period. A cache that participates in a linearizable invariant is now part of the database, and you have to operate it that way.",
      },
    ],
  },
  {
    id: "outbox-saga",
    title: "Two systems cannot share one commit",
    because: "The order, the payment, and the receipt email live in different places. A single database transaction cannot commit all three, and a crash between them leaves one side done.",
    expect: {
      sde1: "If all the rows are in one database, use one local transaction. Do not introduce a saga for a single Postgres.",
      sde2: "Reject a dual write of “commit, then publish.” Use a transactional outbox for events and a saga with idempotent compensations when each step has its own database. Say why 2PC is a poor fit across services.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The order committed and the payment failed, or the payment captured and the order rolled back",
        body: "The service inserts the order, commits, and then calls the card network. The call fails and you have an order you cannot charge. Reverse the order and a crash after the capture leaves a charge with no order. Publishing “order placed” to a queue after the commit has the same hole: the process dies in between and no message is ever sent. Two-phase commit is the textbook patch: every participant prepares, then the coordinator tells them to commit. A coordinator crash leaves participants unsure, and a payment provider you do not operate will not join your prepare phase.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "One database, one transaction",
        body: "If the order, the inventory row, and the out-of-stock flag are in one Postgres, BEGIN and COMMIT are the design. The receipt email is the piece that is not in that database. Keep the local invariant local. You should be able to refuse a distributed protocol when the data is not distributed.",
      },
      {
        phase: "Still costly",
        title: "2PC holds locks across a network, and a saga’s middle state is visible",
        body: "Two-phase commit holds each database’s locks from prepare until the decision arrives. A slow or dead coordinator stalls both sides. Across services it couples their uptime. A saga instead does a local transaction, then the next, and runs a compensation when a later step fails (restock, refund, cancel). Users can observe “paid, not shipped, refund pending.” Compensations that are not idempotent double-refund on a retry. The dual write to the queue is still unsolved if the saga step “publish” is a network call after commit.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Outbox for the message, saga for the multi-step business process",
        body: "Transactional outbox: in the same transaction as the order, insert a row into outbox (event id, payload, created_at). A relay reads unpublished rows and sends them to the bus at least once, then marks them published. If the process dies after the send and before the mark, the message is sent again, so consumers dedupe on the event id. That closes “commit then publish” without 2PC. Use a saga when each step owns a different database: each step is a local transaction keyed for idempotency, and each has a compensation that is also idempotent. Order the steps so the one most likely to fail, or the one hardest to undo, is where you can still abort cheaply. Keep 2PC inside a single resource manager that already implements it, not between your service and a third party.",
        sql: `BEGIN;
INSERT INTO orders (id, user_id, status) VALUES ($1, $2, 'placed');
INSERT INTO outbox (event_id, payload)
VALUES ($1, jsonb_build_object('type', 'order_placed', 'order_id', $1));
COMMIT;`,
        tradeoff: "The outbox table and the relay are another workload to monitor; a stuck relay means a growing table and a quiet bus. At-least-once delivery means every consumer is a place for the idempotency key. Sagas are eventually consistent and support has to understand the pending state. 2PC gives a stronger single commit and couples failure domains; that coupling is why it is rare between services.",
      },
    ],
  },
];
