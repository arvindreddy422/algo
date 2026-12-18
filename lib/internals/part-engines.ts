import type { BookPage } from "./types";

export const enginePages: BookPage[] = [
  {
    n: 28,
    slug: "btree-vs-lsm",
    part: "engines",
    title: "B+ tree versus LSM",
    kicker: "One optimizes reads and in-place updates. The other optimizes sequential writes and pays at compaction.",
    level: "advanced",
    sources: [
      { label: "Petrov, Database Internals, chapter 7", href: "https://www.databass.dev/" },
      { label: "Kleppmann, chapter 3", href: "https://dataintensive.net/" },
    ],
    blocks: [
      {
        type: "figure",
        id: "lsm",
        caption: "A B+ tree updates the leaf that holds the key. An LSM appends to a memtable, flushes an immutable sorted run, and later merges runs. Bloom filters skip runs that cannot hold the key.",
      },
      {
        type: "table",
        headers: ["", "B+ tree", "LSM-tree"],
        rows: [
          ["Write path", "Find the leaf and modify the page. Splits and random I/O follow.", "Append to memory, flush sequentially. Compaction rewrites data."],
          ["Read path", "One descent, one leaf, and for PostgreSQL a heap fetch.", "Check the memtable and each level until the newest version of the key appears."],
          ["Range scan", "Walk the linked leaves.", "Merge-iterate several runs."],
          ["Amplification", "Write amplification from page splits and full-page WAL images.", "Write amplification from compaction. Read amplification from many runs. Space amplification from old versions not yet compacted."],
          ["Where you meet it", "PostgreSQL nbtree, InnoDB, WiredTiger.", "RocksDB, Cassandra, CockroachDB’s Pebble, many log stores."],
        ],
      },
      {
        type: "p",
        text: "The RUM conjecture is the honest summary: read, update, and memory. An engine improves two by spending the third. An LSM spends memory and later compaction I/O to make ingest sequential. A B+ tree spends random writes to keep a read local.",
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-3 sentence",
        text: "I keep PostgreSQL for the transactional state I update in place and query with indexes. I reach for an LSM when the workload is a huge append-mostly key space and the read can tolerate checking a few sorted runs. I do not migrate because a benchmark said LSM is faster.",
      },
    ],
  },
  {
    n: 29,
    slug: "row-and-column",
    part: "engines",
    title: "Row store, column store",
    kicker: "OLTP reads and writes a whole row. Analytics reads a few columns of a huge number of rows.",
    level: "advanced",
    sources: [
      { label: "CMU 15-445 storage models lecture", href: "https://15445.courses.cs.cmu.edu/fall2024/schedule.html" },
      { label: "Petrov, Database Internals, chapter 1", href: "https://www.databass.dev/" },
    ],
    blocks: [
      {
        type: "p",
        text: "A row store lays out one tuple after another. Fetching an order by primary key reads one page and gets every column. A column store lays each column in its own file. A scan of total_cents across a billion events reads that column and skips the payload. The same scan in a row store reads the payload too.",
      },
      {
        type: "ul",
        items: [
          "PostgreSQL is a row store with a heap. It is the right engine for the order, the seat, and the balance. A sequential scan of one column of a very wide table is the workload it is bad at.",
          "Column stores compress well because one column is one type, and they execute scans in batches. ClickHouse, Snowflake, and the analytical side of other warehouses live here.",
          "The practical split is two systems: PostgreSQL for the transaction, a column store or a warehouse for the scan, fed by replication or an outbox. One database doing both will be tuned for neither.",
          "SELECT * is expensive in both, and for different reasons. In PostgreSQL it defeats index-only scans and pulls TOAST. In a column store it reassembles every column and throws the layout away.",
        ],
      },
      {
        type: "callout",
        tone: "rule",
        title: "What this book left in the long versions",
        text: "Bw-trees, FD-trees, learned indexes, and the proofs of Paxos are real research. They are not what an SDE-1, SDE-2, or SDE-3 loop grades. Consensus belongs in the answer as “the replica set uses a consensus protocol to choose a leader and an ordered log,” and then you return to lag, the pool, and the plan.",
      },
    ],
  },
];
