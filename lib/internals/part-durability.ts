import type { BookPage } from "./types";

const pg = "https://www.postgresql.org/docs/current";

export const durabilityPages: BookPage[] = [
  {
    n: 21,
    slug: "wal",
    part: "durability",
    title: "The write-ahead log",
    kicker: "COMMIT returns when the log record is durable. The heap page can still be dirty in memory.",
    level: "core",
    sources: [
      { label: "PostgreSQL reliability and the WAL", href: `${pg}/wal-reliability.html` },
      { label: "Petrov, Database Internals, chapter 5", href: "https://www.databass.dev/" },
    ],
    blocks: [
      {
        type: "figure",
        id: "wal",
        caption: "The client is told the commit succeeded after the WAL flush and the commit status are recorded. The heap page is written by a checkpoint, later. A crash in between is recovered by replaying the log.",
      },
      {
        type: "ul",
        items: [
          "PostgreSQL is no-force: commit does not flush the data pages. It is also steal: a dirty page of a transaction that has not committed can be written out early. Recovery does not need a separate undo log. The heap still contains the uncommitted tuple, its xmin is not marked committed in the commit log, and no snapshot accepts it. VACUUM removes it later.",
          "synchronous_commit = off returns before the flush. A crash can lose the last few hundred milliseconds of commits. It does not corrupt pages. Leave it on for money. It is a deliberate choice for a high-volume event table you can rebuild.",
          "fsync stays on. Turning it off is how a crash leaves torn, unrecoverable files.",
          "wal_level = replica is enough for physical replicas. logical is what logical decoding and many CDC tools need.",
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-2 sentence",
        text: "The commit record hits the WAL and is flushed. Data pages are written later. After a crash, redo replays the log from the last checkpoint. Uncommitted transactions are simply not marked committed.",
      },
      {
        type: "h",
        text: "Group Commit and LSNs (Log Sequence Numbers)",
      },
      {
        type: "p",
        text: "An **LSN** is a 64-bit byte offset into the WAL stream (printed like `0/1A4B200`). Every heap page header stores `pd_lsn`—the LSN of the last WAL record that modified that page—so recovery skips records already reflected on disk, and checkpoints know what must be flushed first (the WAL rule: the WAL record for a dirty page must reach disk *before* the dirty page itself!).",
      },
      {
        type: "figure",
        id: "wal_group_commit",
        caption: "Calling fsync() once per transaction caps throughput at disk sync latency (~0.2–2 ms). Group commit flushes the WAL buffer once for all concurrent transactions queued at that instant.",
      },
    ],
  },
  {
    n: 22,
    slug: "recovery",
    part: "durability",
    title: "Checkpoints and crash recovery",
    kicker: "A checkpoint moves the redo pointer forward by writing dirty pages. Recovery starts there.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL WAL configuration", href: `${pg}/runtime-config-wal.html` },
      { label: "CMU 15-445 recovery lectures", href: "https://15445.courses.cs.cmu.edu/fall2024/schedule.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "If the only durable copy of a change were the WAL forever, restart would replay the entire history of the cluster. A checkpoint writes dirty buffers out and records a redo location. Crash recovery replays the WAL from that location and then lets the database accept connections.",
      },
      {
        type: "ul",
        items: [
          "checkpoint_timeout and max_wal_size decide how often this happens. A rare checkpoint makes recovery long and lets WAL pile up. A constant checkpoint writes the same hot pages again and again.",
          "full_page_writes, on by default, puts a whole image of a page into the WAL the first time that page is changed after a checkpoint. That image repairs a page that was torn by a crash in the middle of an 8 kB write. Turning it off to save WAL assumes a storage stack that cannot tear a page.",
          "The checkpointer is a background process. A spike of write latency right after a checkpoint is often the first wave of full-page images, not a slow query.",
          "ARIES is the textbook algorithm: write-ahead log, redo, then undo, with steal and no-force. PostgreSQL’s recovery is the redo half. Undo is “the xid is not committed, so the tuple is invisible.”",
        ],
      },
      {
        type: "callout",
        tone: "trap",
        title: "A replica is not a backup of a dropped table",
        text: "Physical replication replays the same WAL, including a DROP. A point-in-time recovery archive of WAL, plus a base backup, is what lets you stop before the drop. A replica that has already applied it cannot.",
      },
    ],
  },
  {
    n: 23,
    slug: "vacuum-and-hot",
    part: "durability",
    title: "VACUUM, bloat, and HOT",
    kicker: "Dead tuples stay until vacuum. HOT keeps an update from touching the index when the key did not change.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL routine vacuuming", href: `${pg}/routine-vacuuming.html` },
      { label: "PostgreSQL HOT", href: `${pg}/storage-hot.html` },
    ],
    blocks: [
      {
        type: "p",
        text: "Every UPDATE leaves a dead tuple for somebody’s old snapshot. VACUUM removes tuples no snapshot can see, records the free space, and sets visibility-map bits. It takes SHARE UPDATE EXCLUSIVE, so readers and writers continue. VACUUM FULL rewrites the table and takes ACCESS EXCLUSIVE, which blocks everyone, including SELECT.",
      },
      {
        type: "figure",
        id: "hot",
        caption: "A HOT update fits on the same page and does not change indexed columns. The index still points at the original item pointer, which becomes a redirect. Intermediate versions can be pruned without waiting for a full vacuum pass.",
      },
      {
        type: "ul",
        items: [
          "Ordinary VACUUM does not return space to the operating system unless the empty pages are at the end of the file. The file stays large. That is bloat: the table’s file holds dead space that future inserts can reuse.",
          "A lower fillfactor on the heap leaves room on the page so the next update can be HOT. The default heap fillfactor is 100. Tables that update in place, such as a status column, are the ones worth lowering.",
          "pg_stat_all_tables shows n_tup_upd, n_tup_hot_upd, n_dead_tup, and when autovacuum last visited. Those counters are the first look when a table “keeps growing.”",
          "A transaction left idle keeps its snapshot. Vacuum cannot remove tuples that snapshot might still read. The open transaction is the leak, and the table growth is the symptom.",
        ],
      },
      {
        type: "sql",
        caption: "Production vacuum & HOT health check: inspect dead tuple backlog, HOT update ratio, and autovacuum cadence.",
        code: `SELECT relname,
       n_live_tup,
       n_dead_tup,
       round(100.0 * n_tup_hot_upd / NULLIF(n_tup_upd, 0), 1) AS hot_pct,
       last_autovacuum,
       last_autoanalyze
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;`,
      },
    ],
  },
  {
    n: 24,
    slug: "freeze-and-toast",
    part: "durability",
    title: "Freezing and TOAST",
    kicker: "Transaction ids wrap. Large values leave the page. Both are ordinary operations you should be able to name.",
    level: "advanced",
    sources: [
      { label: "PostgreSQL preventing transaction ID wraparound", href: `${pg}/routine-vacuuming.html` },
      { label: "PostgreSQL TOAST", href: `${pg}/storage-toast.html` },
    ],
    blocks: [
      {
        type: "h",
        text: "Wraparound",
      },
      {
        type: "p",
        text: "Transaction ids are 32 bits and comparison is circular: about two billion ids in the past, about two billion in the future. A tuple whose xmin is not frozen will, after two billion more transactions, look like it was created in the future, and disappear from snapshots. VACUUM freezes old tuples by marking them with a special xid that is always in the past. The visibility map’s all-frozen bit lets the next anti-wraparound vacuum skip that page.",
      },
      {
        type: "callout",
        tone: "trap",
        title: "The database will stop writes to protect itself",
        text: "If freezing falls too far behind, PostgreSQL refuses new commands rather than corrupt visibility. The cause is usually a table autovacuum cannot finish: an old prepared transaction, a replica with hot_standby_feedback holding a snapshot, or autovacuum losing the race on a huge unfrozen table.",
      },
      {
        type: "h",
        text: "TOAST",
      },
      {
        type: "p",
        text: "A heap tuple has to fit in a page. Values that would push the row past the threshold, about 2 kB, can be compressed and moved to a TOAST table, leaving a pointer behind. SELECT of the narrow columns does not have to read the toasted value. SELECT * does. An index on a toasted column indexes the value, and it is usually the wrong tool; index an expression or a smaller key.",
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-3 sentence",
        text: "Freeze is what keeps a 32-bit xid from wrapping into the future. TOAST is what keeps a large attribute off the main page so the rest of the row stays cheap to scan.",
      },
      {
        type: "sql",
        caption: "Check transaction-ID wraparound headroom per database and table (Postgres forces shutdown at 2B age; autovacuum_freeze_max_age defaults to 200M).",
        code: `SELECT relname,
       age(relfrozenxid) AS xid_age,
       pg_size_pretty(pg_total_relation_size(oid)) AS total_size
FROM pg_class
WHERE relkind IN ('r', 'm')
ORDER BY age(relfrozenxid) DESC
LIMIT 10;`,
      },
    ],
  },
];
