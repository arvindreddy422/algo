import type { Concept } from "../types";

export const storageConcepts: Concept[] = [
  {
    id: "bplus-trees",
    title: "B+ trees: point reads, ranges, and random writes",
    because: "Looking up one order and listing Tuesday’s orders want ordered pages on disk. Updating a random row dirties a random page.",
    expect: {
      sde1: "A selective lookup walks a tree of pages; a full scan reads the table. Say when the scan is the honest plan: you need a large fraction of the rows.",
      sde2: "Contrast in-place B+ tree updates with the cost of random keys: page splits and write amplification. Know that InnoDB’s table is the primary-key tree and a Postgres heap is not.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "One row by id, or a day’s orders, out of a table that no longer fits in memory",
        body: "Checkout reads one order. A support tool lists a day’s orders in time order. A sequential pass over a 200 GB heap misses the buffer pool and takes as long as the disk. The same table receives updates to old rows scattered across the key space, and each update writes a whole page for a few changed bytes.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "An ordered tree of pages for the selective path",
        body: "The index is a balanced tree. Internal pages hold separators; the leaf pages hold the keys and are linked left to right. A point lookup is a short descent. A range is a descent plus a walk along the leaves. A sequential scan reads every table page and is the right plan when the predicate matches a large share of the rows, because an index would send you back to those same pages in random order.",
      },
      {
        phase: "Still costly",
        title: "An in-place update dirties whatever leaf the key hashes into",
        body: "Changing a row writes the leaf page where that key lives. Random UUIDv4 primary keys, used as InnoDB’s clustered index, insert into random leaves, split pages when they fill, and leave the buffer pool holding a little of everything. That is write amplification: one logical insert writes a full page, and splits write more. Even a sequential key has a hot right edge under a very high insert rate.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Use the B+ tree when reads are points and short ranges",
        body: "Postgres indexes and InnoDB indexes are B+ trees. Postgres keeps the table as a heap and the index points at a tuple id, so primary-key order is not the order of the heap. InnoDB stores the table in the primary-key B+ tree, so the primary key is the table’s order and every secondary index carries that key. Choose a time-ordered or sequential primary key when you are clustered (InnoDB) and inserts are the hot path. Keep the B+ tree for workloads that read by key or by a short range and update rows in place.",
        tradeoff: "Random keys spread writes and fragment the tree. Sequential keys append and can pin the writes on the last leaf. A B+ tree is the wrong default for a write-mostly event log that is almost never updated in place; that workload is why the LSM exists. Page splits and random I/O are the bill you are paying for fast reads.",
      },
    ],
  },
  {
    id: "lsm-trees",
    title: "LSM-trees: absorb writes, pay on the read",
    because: "A log of events that is almost never updated should not pay a random page write per insert.",
    expect: {
      sde1: "Say the idea in one sentence: buffer writes in memory and flush them sequentially. You are not expected to operate a compaction strategy.",
      sde2: "Walk memtable, WAL, immutable SSTable, compaction, and bloom filter, and name the cost: read amplification and compaction amplification versus a B+ tree.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Two hundred thousand event inserts a second, and almost no updates",
        body: "Click events arrive, get written once, and are read later by key or by a job. A B+ tree dirties a leaf per insert. With random keys those leaves are spread across the disk. With a sequential key they hammer the right edge and still rewrite pages. The disk’s strength, a large sequential write, is the thing the engine is refusing to do.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Remember the writes and flush a batch in order",
        body: "Accept the insert into memory and append it to a sequential log so a crash does not forget it. When memory fills, write the batch out as a sorted file. Readers may have to look in more than one place. That is the whole idea, and it is enough to explain why Cassandra, Scylla, and RocksDB feel different from Postgres on an ingest workload.",
      },
      {
        phase: "Still costly",
        title: "A point read now has a pile of files to check",
        body: "Each flush creates another sorted file. A read of one key checks memory and then every file that might hold the key, newest first, because an older file can contain a value the newer file replaced. Deletes are writes too (a tombstone); a read has to honor the tombstone until something merges it away. Left alone, the file count grows and reads get slower while disk fills with obsolete values.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Memtable, WAL, SSTables, bloom filters, compaction",
        body: "The in-memory structure is the memtable. The same record is appended to a write-ahead log so the memtable can be rebuilt after a crash. A full memtable flushes to an immutable SSTable. A bloom filter per file answers “this key is definitely not here” with no false negatives, and sometimes “it might be here,” so the read skips most files. Compaction merges SSTables, drops overwritten values and expired tombstones, and bounds how many files a read touches. Leveled compaction rewrites more (higher write amplification, lower read amplification). Size-tiered compaction writes less and leaves more files for a read. Cassandra, Scylla, and RocksDB are this family.",
        tradeoff: "You traded random write I/O for compaction I/O and for reads that check several files. A compaction backlog makes reads slower and can fill the disk. Range scans are more expensive than a B+ leaf walk. Tombstones make deletes a write, and a read of a deleted key stays expensive until compaction. Use an LSM when the write rate is the problem and the read set is selective.",
      },
    ],
  },
  {
    id: "wal-recovery",
    title: "The log, the checkpoint, and the flush",
    because: "The data page is not the source of truth at the moment of commit. If you say success before the log is durable, a crash loses a receipt you already showed.",
    expect: {
      sde1: "A successful commit has been recorded durably. In practice the engine appends the change to a log and flushes that log before it returns.",
      sde2: "Explain write-ahead logging, checkpoints as a bound on replay, and the fsync tradeoff. Separate Postgres (redo, visibility hides losers) from InnoDB (redo plus undo).",
    },
    rungs: [
      {
        phase: "Problem",
        title: "A crash in the middle of an 8 KB page, or after you already said OK",
        body: "Writing a page is not atomic on a disk that tears a write. A crash can leave a page half new and half old. A different crash happens after the client was told the order committed and before those pages were written back from memory. Restart then loses a commit the user can see in their email, or it trusts a torn page.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Append the decision to a log and flush the log first",
        body: "The engine writes the change to a sequential log and flushes that log before commit returns. The table pages in memory can lag. After a crash the log is replayed. You should be able to say this without drawing a page layout: durability is a property of the log flush, not of the heap write.",
      },
      {
        phase: "Still costly",
        title: "Replaying from the dawn of the database, and a flush on every commit",
        body: "A log that must be replayed from the first record makes recovery take as long as the history of the system. An fsync on every single commit adds milliseconds and caps throughput at the disk’s sync rate. Skipping the flush makes commit fast and makes the durability promise false.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Write-ahead, checkpoint, redo. Undo only where the engine keeps it.",
        body: "The durable pattern people mean by ARIES is: the log record reaches stable storage before the data page is considered committed, recovery starts from a checkpoint rather than from an empty database, redo repeats logged work, and undo rolls back losers. InnoDB follows that shape. Its redo log replays pages forward, and its undo log rolls back transactions that had no commit, which is also how it builds old MVCC versions. Postgres follows the write-ahead and redo-from-checkpoint half. It does not run a separate undo pass to erase losers: it redoes the log, marks transactions without a commit record aborted, and MVCC visibility treats their row versions as dead for later vacuum. Torn pages are handled by a concrete mechanism, not by hope: Postgres writes a full-page image to the WAL the first time a page is touched after a checkpoint (full_page_writes), and InnoDB writes pages through the doublewrite buffer. Group commit shares one fsync across several commits.",
        tradeoff: "Stricter flushing, higher commit latency, fewer lost receipts. Checkpoints that are rare make recovery long. Checkpoints that are constant write a burst of dirty pages. synchronous_commit = off (Postgres) or a relaxed innodb_flush_log_at_trx_commit returns success before the disk has the record; a crash can drop those commits. Name the knob if you recommend it, and name the receipts you are willing to lose.",
      },
    ],
  },
  {
    id: "buffer-pool-layout",
    title: "The buffer pool, a clustered index, and a heap",
    because: "Every lookup that misses memory reads a disk page, and a secondary index either contains the row or a pointer that needs a second lookup.",
    expect: {
      sde1: "Hot pages stay in the engine’s cache (shared buffers or the InnoDB buffer pool). A point read of a hot key should not touch disk. This cache is not your Redis cache.",
      sde2: "Explain a Postgres heap plus indexes versus InnoDB’s clustered primary key, including the extra lookup from a secondary index and why a random primary key hurts InnoDB more.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The same order page comes off disk on every request",
        body: "The working set is a small fraction of the table and it still misses. Or the working set is the whole table because the primary key is random and checkout touches pages that will never be touched again. A secondary-index lookup in one engine returns the columns you need and in the other returns an address that costs another read.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Keep the hot pages in the engine’s own cache",
        body: "Postgres shared buffers and the InnoDB buffer pool hold pages, not query results. A hot order’s page stays resident and the next lookup copies it from memory. A large sequential scan can evict that working set if you let it; both engines try to limit the damage from bulk reads, and a report replica is the cleaner place to run the scan. An application cache (Redis) sits in front of this and has its own invalidation story. It does not replace the buffer pool.",
      },
      {
        phase: "Still costly",
        title: "The cache is finite, and the on-disk order is a schema decision",
        body: "If the keys you touch are random, the working set is every leaf you have ever inserted and it will not fit. Caching more RAM hides a bad key until the table outgrows the new RAM. Where the row lives also decides the cost of a secondary lookup, and no buffer-pool setting changes that shape.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Know which thing is clustered",
        body: "InnoDB’s table is a B+ tree on the primary key. A secondary index leaf stores the primary key, not a physical slot. A lookup by email finds the primary key and looks that up in the clustered index: two descents. A wide primary key is copied into every secondary index. A random primary key fragments the table itself. Postgres stores the table as a heap. Indexes store a tuple id (page and slot). An update that fits on the same page and does not change indexed columns can be a HOT update: a new heap tuple and no new index entry. CLUSTER rewrites the heap into index order once and does not keep it that way. There is no maintained clustered primary key.",
        tradeoff: "A clustered primary key makes primary-key ranges local and makes every secondary lookup a second search. A heap makes secondary indexes point straight at the row and makes primary-key order irrelevant on disk. Pick the primary key for the engine you run. Adding RAM is the right move when the working set is hot and simply larger than the pool, and it will not repair a random clustered key.",
      },
    ],
  },
  {
    id: "mvcc-bloat",
    title: "Old row versions have to go somewhere",
    because: "Under MVCC an update does not overwrite the bytes readers might still need. Something has to reclaim them, or the table grows and scans start reading dead rows.",
    expect: {
      sde1: "Updates and deletes do not immediately shrink the table. A transaction left open makes retention worse because the engine must keep versions that transaction might still see.",
      sde2: "Separate Postgres heap bloat and VACUUM (and freezing) from InnoDB undo and purge. Say what a long-running transaction and a stalled replica do to each.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The orders table grows while the row count stays flat",
        body: "Every status change leaves the previous version behind. Disk usage climbs. Sequential scans read dead tuples. Index-only scans stop being index-only because the engine is no longer sure the page is visible to everyone. A transaction that started yesterday and is still open, or a replica that has stopped applying, is often why cleanup has stalled.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Short transactions, and the knowledge that space is not freed by UPDATE",
        body: "Commit. Do not hold a transaction open across a user prompt or a slow HTTP call. An update that “only changes status” still creates a new version. You should be able to say that a weekly manual vacuum is a guess, and that a transaction left idle in a connection pool is a common reason the table never shrinks.",
      },
      {
        phase: "Still costly",
        title: "Cleanup is a background job with a horizon it cannot cross",
        body: "Vacuum and purge can only drop versions that no running transaction, and no replica you are holding for, might still need. One idle transaction pins the horizon for the whole table. Aggressive cleanup competes with the workload for I/O. Lazy cleanup lets the table bloat until a scan that used to fit in memory no longer does.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "VACUUM and the visibility map, or undo and purge",
        body: "In Postgres the old tuple stays in the heap until VACUUM. Ordinary VACUUM marks that space reusable and updates the visibility map; it does not always return the file to the operating system. VACUUM FULL rewrites the table and takes a lock that blocks use of it. Autovacuum should run. Index-only scans need the visibility map. Vacuum also freezes old transaction ids; if freezing cannot happen, Postgres will eventually shut down writes to avoid transaction-id wraparound, which is why “autovacuum is noisy” is not a reason to turn it off. A replica with hot_standby_feedback can pin the horizon on the primary the same way a local transaction does. In InnoDB the previous image lives in the undo log. Readers reconstruct an old version from undo. A purge thread deletes undo once no active transaction needs it. A long transaction or a stalled purge grows the undo tablespace, and reads of a recently updated row walk a longer undo chain.",
        tradeoff: "Non-blocking readers are paid for with vacuum or purge I/O. Tune them too lazily and you buy bloat and, on Postgres, wraparound risk. Tune them too aggressively and they steal I/O from checkout. The application lever is the same in both engines: keep transactions short, and do not run an unbounded report on the primary inside one snapshot.",
      },
    ],
  },
];
