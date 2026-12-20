import type { BookPage } from "./types";

const pg = "https://www.postgresql.org/docs/current";

export const loadPages: BookPage[] = [
  {
    n: 25,
    slug: "connection-pools",
    part: "load",
    title: "Connection-pool sizing",
    kicker: "Active transactions should match the cores. Idle client sockets should wait somewhere else.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL wiki: Number of Database Connections", href: "https://wiki.postgresql.org/wiki/Number_Of_Database_Connections" },
      { label: "PgBouncer features", href: "https://www.pgbouncer.org/features.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "Each PostgreSQL connection is a backend process with its own memory. Throughput rises as you add connections, until the cores and the disk are busy. Past that, more backends spend their time waiting on each other, and the same transactions finish sooner if they queue.",
      },
      {
        type: "figure",
        id: "pool",
        caption: "Twenty application processes with a pool of twenty is four hundred backends. A transaction-mode pooler keeps a small set of server connections and lets the extra client work wait.",
      },
      {
        type: "ul",
        items: [
          "The PostgreSQL wiki’s long-standing starting point is about (core_count × 2) + effective_spindle_count active connections. Core count here is physical cores. Effective spindles are zero when the working set is cached. The wiki is explicit that this was measured on older releases and was not re-proven for SSDs. Use it to pick a first number, then move it while watching latency.",
          "Little’s law: average number of busy connections ≈ throughput × time a transaction holds the connection. Two hundred queries a second that each hold a connection for 5 ms need about one busy connection. The same traffic, holding the connection for 500 ms while it calls another service, needs about a hundred.",
          "max_connections stays a little above the pooler’s server pool, so an operator can still connect. Every application replica pointing its own pool at max_connections is how you reach it by accident.",
          "Transaction-mode pooling returns the server connection at COMMIT. SET, temporary tables, LISTEN, and session-level advisory locks do not survive that boundary. Prepared statements need a pooler configuration that tracks them, or the client should not use them.",
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-3 sentence",
        text: "I size the database for the connections that are actually running queries, on the order of the cores, and I put a transaction-mode pooler in front so application instances can have more sockets than Postgres has backends. I do not hold a connection during an outgoing HTTP call.",
      },
    ],
  },
  {
    n: 26,
    slug: "memory-and-timeouts",
    part: "load",
    title: "Memory, timeouts, and idle transactions",
    kicker: "The settings that turn a slow query into an incident, and the ones that stop it.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL query planning configuration", href: `${pg}/runtime-config-query.html` },
      { label: "PostgreSQL client connection defaults", href: `${pg}/runtime-config-client.html` },
    ],
    blocks: [
      {
        type: "table",
        headers: ["Setting", "What it bounds", "The failure when it is wrong"],
        rows: [
          ["work_mem", "One sort or hash, in one node, in one backend.", "A high value times many connections exhausts RAM. A low value spills a large hash join to disk."],
          ["statement_timeout", "How long one statement may run.", "A forgotten cartesian join holds a backend until someone notices."],
          ["lock_timeout", "How long to wait for a lock.", "A session waits forever behind an idle transaction that took FOR UPDATE."],
          ["idle_in_transaction_session_timeout", "How long a transaction may sit idle.", "An open snapshot blocks vacuum, and its row locks block writers."],
          ["synchronous_commit", "Whether COMMIT waits for the WAL flush.", "Off can lose recent commits on a crash. On is the default you keep for payments."],
        ],
      },
      {
        type: "p",
        text: "Set the timeouts in the session that serves HTTP requests. A migration session wants a different statement_timeout than a user request, and often wants lock_timeout so a migration waits a second and gives up instead of queueing behind traffic while holding a new lock.",
      },
      {
        type: "callout",
        tone: "rule",
        title: "A connection is a transaction budget",
        text: "Begin the transaction, run the statements, commit, return the connection to the pool. Anything that waits on a person, a queue, or another service happens outside that window.",
      },
    ],
  },
  {
    n: 27,
    slug: "autovacuum-under-load",
    part: "load",
    title: "Autovacuum when the table is hot",
    kicker: "The default scale factor is 20% dead tuples. On a large table that is a lot of bloat, and a long time with a stale visibility map.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL autovacuum", href: `${pg}/routine-vacuuming.html#AUTOVACUUM` },
    ],
    blocks: [
      {
        type: "p",
        text: "Autovacuum starts a worker when dead tuples exceed a threshold plus scale_factor times the table. The default scale factor is 0.2. On a 100-million-row table that is twenty million dead tuples before a vacuum is even requested, and a busy table may accumulate them faster than one worker cleans them.",
      },
      {
        type: "ul",
        items: [
          "Lower autovacuum_vacuum_scale_factor on the hot table, often toward 0.01 or a fixed threshold, so vacuum visits before bloat and index-only scans collapse. Store the change on the table, not as a surprise for every small relation.",
          "autovacuum_vacuum_cost_delay slows vacuum so it does not steal I/O from queries. On a table that is falling behind, that politeness is the problem. A hot table can have a shorter delay.",
          "Many dead tuples also mean many index entries pointing at them. The index bloats even when the heap is being pruned by HOT.",
          "Watch n_dead_tup, last_autovacuum, and the age of the oldest transaction. A single idle session explains a vacuum that “runs but deletes nothing.”",
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "What you change first",
        text: "Find the snapshot that is holding back the horizon. Then let autovacuum visit the hot table more often. VACUUM FULL is the rewrite you use when bloat is already enormous and you have a maintenance window, because it locks the table.",
      },
    ],
  },
  {
    n: 28,
    slug: "replicas",
    part: "load",
    title: "Replicas and read-your-writes",
    kicker: "A replica applies WAL after the primary has committed. A user who just wrote can miss that write on the replica.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL streaming replication", href: `${pg}/warm-standby.html` },
      { label: "Kleppmann, replication chapter", href: "https://dataintensive.net/" },
    ],
    blocks: [
      {
        type: "p",
        text: "A physical replica replays the primary’s WAL. With asynchronous replication, COMMIT on the primary returns before the replica has applied the record. The next SELECT on the replica can miss the row the user just inserted. That is replica lag, and it is normal.",
      },
      {
        type: "ul",
        items: [
          "Read-your-writes: after a user writes, send that user’s next reads to the primary, or to a replica you have checked is caught up to that write’s log position. Other users can keep reading replicas.",
          "synchronous_commit = on does not mean a replica has the commit. Synchronous replication is a separate choice, synchronous_standby_names, and it adds the replica’s flush time to every commit.",
          "hot_standby_feedback tells the primary about the replica’s snapshots so vacuum does not remove tuples the replica still needs. The cost is paid on the primary, as less aggressive cleanup.",
          "A replica can be promoted. The application needs a way to find the new primary. Connection strings that always point at one host will keep writing to the old one.",
        ],
      },
      {
        type: "callout",
        tone: "trap",
        title: "Two databases and one commit",
        text: "A row in PostgreSQL and a message in a queue do not commit together. Write the row and an outbox row in the same transaction. A separate worker publishes the outbox and marks it sent. Two-phase commit across the database and the broker exists, and operating it is harder than the outbox for almost every service.",
      },
      {
        type: "sql",
        caption: "Measure streaming replication lag in bytes (LSN distance) and time on the primary.",
        code: `SELECT client_addr,
       state,
       pg_wal_lsn_diff(pg_current_wal_lsn(), sent_lsn)   AS send_lag_bytes,
       pg_wal_lsn_diff(sent_lsn, flush_lsn)              AS flush_lag_bytes,
       pg_wal_lsn_diff(flush_lsn, replay_lsn)            AS replay_lag_bytes,
       replay_lag
FROM pg_stat_replication;`,
      },
    ],
  },
  {
    n: 29,
    slug: "partitioning-and-distributed",
    part: "load",
    title: "Partitioning, sharding, and distributed commits",
    kicker: "One table split into monthly files drops in milliseconds. Distributed nodes trade latency, quorums, and cross-shard coordination.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL table partitioning", href: `${pg}/ddl-partitioning.html` },
      { label: "Kleppmann, chapters 5, 6, 9", href: "https://dataintensive.net/" },
    ],
    blocks: [
      {
        type: "h",
        text: "Declarative partitioning inside one PostgreSQL",
      },
      {
        type: "p",
        text: "Before sharding across machines, **partition** huge append-only tables inside one instance. Each partition is its own heap file and its own small B+ tree indexes. Queries filtering on the partition key skip irrelevant partitions (**partition pruning**), and retiring last year's data is an instant `DROP TABLE` / `DETACH PARTITION` with zero `VACUUM` bloat.",
      },
      {
        type: "sql",
        caption: "Monthly range partitioning. Every UNIQUE or PRIMARY KEY on a partitioned table must include the partition key.",
        code: `CREATE TABLE audit_events (
  id bigint GENERATED ALWAYS AS IDENTITY,
  tenant_id bigint NOT NULL,
  created_at timestamptz NOT NULL,
  payload jsonb NOT NULL,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE audit_events_2026_12
  PARTITION OF audit_events
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');`,
      },
      {
        type: "h",
        text: "Distributed storage primitives you get asked at SDE-3",
      },
      {
        type: "table",
        caption: "How distributed engines coordinate state when one primary is no longer enough.",
        headers: ["Mechanism", "How it works", "Real-world trade-off"],
        rows: [
          ["Consensus (Patroni + etcd/Raft)", "Leader elected by quorum; prevents split-brain automated failover when PostgreSQL primary fails.", "Adds consensus dependency for HA failover; keep synchronous_commit tuned to RPO needs."],
          ["Streaming & Logical Replication", "Physical WAL stream keeps full read replicas in sync; logical replication streams row changes by publication.", "Async replicas lag (LSN gap); logical replication powers zero-downtime major upgrades & CDC."],
          ["Consistent Hashing", "Keys and nodes sit on a hash ring (with virtual nodes) to minimize key movement on resize.", "Range scans scatter across all shards; hot keys still overload one shard."],
          ["Two-Phase Commit (2PC)", "Coordinator runs Prepare (participants fsync & lock) then Commit.", "Coordinator crash leaves participants holding locks in-doubt; prefer Outbox/Saga across services."],
        ],
      },
    ],
  },
];
