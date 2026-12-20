import type { BookPage } from "./types";

export const enginePages: BookPage[] = [
  {
    n: 30,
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
          ["In PostgreSQL", "Default B-tree (`nbtree`), plus GIN / GiST / BRIN.", "Append-only partitioned log tables + `BRIN` (no external LSM store needed for most workloads)."],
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
        text: "I keep PostgreSQL for all transactional workloads using B-trees for selective lookups, GIN for JSONB/FTS, and partitioned append-only tables with tiny BRIN indexes for high-ingest time-series logs—avoiding the operational overhead of running a separate database unless single-primary write IOPS is genuinely exhausted.",
      },
      {
        type: "h",
        text: "First principles: LSM-Tree + Bloom Filter + Compaction in code",
      },
      {
        type: "p",
        text: "Every write in an LSM engine appends to a WAL (for crash safety) and inserts into an in-memory sorted **MemTable**. Deletes do *not* erase old disk files—they write a **Tombstone** marker. When the MemTable hits a size threshold, it flushes sequentially as an immutable **SSTable** (Sorted String Table) with a sparse fence-pointer index and a **Bloom filter** so point reads skip SSTables that definitely lack the key.",
      },
      {
        type: "table",
        caption: "Compaction strategies trade write amplification against read and space amplification.",
        headers: ["Compaction", "How runs are organized", "Used by / trade-off"],
        rows: [
          ["Size-Tiered (STCS)", "Merges several similarly sized SSTables into one larger run.", "Low write amplification; high space amplification (needs ~50% free disk for big merges) and slower point reads."],
          ["Leveled (LCS)", "Levels L1, L2, ... grow 10x per level; within L1+ key ranges never overlap.", "Low space/read amplification (10% old data, <=1 file per level); ~10x higher write amplification from repeated merges."],
        ],
      },
      {
        type: "py",
        caption: "Working LSM-Tree micro-engine in Python: MemTable + Tombstones + Bloom filter + Sorted SSTable compaction.",
        code: `import hashlib

TOMBSTONE = object()

class BloomFilter:
    def __init__(self, bits: int = 256, k: int = 3) -> None:
        self.bits = bits
        self.k = k
        self.mask = 0

    def _hashes(self, key: str):
        for seed in range(self.k):
            digest = hashlib.blake2b(f"{seed}:{key}".encode(), digest_size=8).digest()
            yield int.from_bytes(digest, "big") % self.bits

    def add(self, key: str) -> None:
        for pos in self._hashes(key):
            self.mask |= 1 << pos

    def might_contain(self, key: str) -> bool:
        return all((self.mask >> pos) & 1 for pos in self._hashes(key))

class SSTable:
    def __init__(self, items: list[tuple[str, object]]) -> None:
        self.entries = items  # sorted by key
        self.index = {k: v for k, v in items}
        self.bloom = BloomFilter()
        for k, _ in items:
            self.bloom.add(k)

    def get(self, key: str):
        if not self.bloom.might_contain(key):
            return None  # guaranteed absent!
        return self.index.get(key)

class MiniLSM:
    def __init__(self, mem_limit: int = 4) -> None:
        self.memtable: dict[str, object] = {}
        self.sstables: list[SSTable] = []  # newest at the end
        self.mem_limit = mem_limit

    def put(self, key: str, value: str) -> None:
        self.memtable[key] = value
        if len(self.memtable) >= self.mem_limit:
            self._flush()

    def delete(self, key: str) -> None:
        self.put(key, TOMBSTONE)  # tombstone shadows older SSTables

    def get(self, key: str) -> str | None:
        if key in self.memtable:
            val = self.memtable[key]
            return None if val is TOMBSTONE else str(val)
        for sst in reversed(self.sstables):
            val = sst.get(key)
            if val is not None:
                return None if val is TOMBSTONE else str(val)
        return None

    def _flush(self) -> None:
        sorted_items = sorted(self.memtable.items(), key=lambda kv: kv[0])
        self.sstables.append(SSTable(sorted_items))
        self.memtable.clear()

    def compact(self) -> None:
        merged: dict[str, object] = {}
        for sst in self.sstables:  # oldest -> newest so newer wins
            for k, v in sst.entries:
                merged[k] = v
        live = [(k, v) for k, v in sorted(merged.items()) if v is not TOMBSTONE]
        self.sstables = [SSTable(live)] if live else []`,
      },
    ],
  },
  {
    n: 31,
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
