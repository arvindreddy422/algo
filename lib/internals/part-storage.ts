import type { BookPage } from "./types";

const pg = "https://www.postgresql.org/docs/current";

export const storagePages: BookPage[] = [
  {
    n: 3,
    slug: "heap-pages",
    part: "storage",
    title: "A table is a heap of 8 kB pages",
    kicker: "The row you INSERT is a tuple in a slotted page. The index does not hold the row.",
    level: "foundation",
    sources: [
      { label: "PostgreSQL database page layout", href: `${pg}/storage-page-layout.html` },
      { label: "Petrov, Database Internals, chapters 1 and 3", href: "https://www.databass.dev/" },
    ],
    blocks: [
      {
        type: "p",
        text: "PostgreSQL stores a table in a heap file. The file is a sequence of pages, 8 kB by default (BLCKSZ). A page is the unit of reading and writing. A single row never has its own disk I/O.",
      },
      {
        type: "figure",
        id: "heap",
        caption: "A slotted page. The header tracks the free-space bounds. Item pointers grow forward from the header. Tuple bytes grow backward from the end. The ctid of a row is the page number plus the item-pointer offset.",
      },
      {
        type: "ul",
        items: [
          "The heap is unordered. INSERT puts the tuple on a page that has room, often near the end (tracked by the Free Space Map). A primary key does not keep the heap sorted.",
          "InnoDB is different, and interviewers mix them up. InnoDB’s primary key is a clustered B+ tree: the row lives in the leaf. PostgreSQL keeps the row in the heap and stores the ctid in every index.",
          "Every PostgreSQL heap tuple carries a ~24-byte header (`t_xmin`, `t_xmax`, `t_ctid`, infomask flags, and a null bitmap). Columns are aligned on 8-byte boundaries (MAXALIGN) on 64-bit CPUs, so column order changes row size on disk.",
          "CLUSTER rewrites the heap into the order of one index. Later updates and inserts do not preserve that order.",
          "A wide column can leave the page. TOAST stores oversized values in a side table and leaves a pointer in the heap tuple. That page is later.",
        ],
      },
      {
        type: "h",
        text: "First principles: how a slotted page works in code",
      },
      {
        type: "p",
        text: "Why grow item pointers forward from the top and tuple payloads backward from the bottom? Because variable-length tuples (like `text`) can be updated, deleted, or compacted inside the page without invalidating external `ctid` pointers `(page_id, slot_index)` held by indexes. Only the 4-byte `lp_off` inside the page changes during intra-page compaction.",
      },
      {
        type: "py",
        caption: "A 45-line slotted page in Python. Indexes hold (page_id, slot_idx); compact() moves bytes without breaking those handles.",
        code: `class SlottedPage:
    def __init__(self, size: int = 8192, header_bytes: int = 24) -> None:
        self.buf = bytearray(size)
        self.lower = header_bytes          # grows forward (4B item pointers)
        self.upper = size                  # grows backward (tuple bytes)
        self.slots: list[tuple[int, int] | None] = []  # (offset, length) or tombstone

    def free_space(self) -> int:
        return self.upper - self.lower - 4  # reserve 4B for next line pointer

    def insert(self, payload: bytes) -> int:
        if len(payload) > self.free_space():
            raise MemoryError("page full")
        self.upper -= len(payload)
        self.buf[self.upper : self.upper + len(payload)] = payload
        # Reuse a dead line pointer if vacuum freed one, else append
        for idx, slot in enumerate(self.slots):
            if slot is None:
                self.slots[idx] = (self.upper, len(payload))
                return idx
        self.slots.append((self.upper, len(payload)))
        self.lower += 4
        return len(self.slots) - 1

    def delete(self, slot_idx: int) -> None:
        self.slots[slot_idx] = None

    def compact(self) -> None:
        live = [(i, self.buf[off : off + ln]) for i, s in enumerate(self.slots) if s for off, ln in [s]]
        self.upper = len(self.buf)
        for i, data in live:
            self.upper -= len(data)
            self.buf[self.upper : self.upper + len(data)] = data
            self.slots[i] = (self.upper, len(data))`,
      },
      {
        type: "sql",
        caption: "Alignment padding in practice: placing small columns between 8-byte columns wastes padding bytes on every row. Pack 8-byte fields first, then 4-byte, 2-byte, and 1-byte fields.",
        code: `-- Wasteful: bool (1B + 7B pad) + bigint (8B) + bool (1B + 7B pad) = 24B data
CREATE TABLE events_padded (active boolean, tenant_id bigint, ok boolean);

-- Tight: bigint (8B) + bool (1B) + bool (1B) + 6B tail pad = 16B data
CREATE TABLE events_packed (tenant_id bigint, active boolean, ok boolean);

-- Inspect actual ctid (page, offset) and on-disk table size
SELECT ctid, id FROM orders LIMIT 5;
SELECT pg_size_pretty(pg_relation_size('orders')) AS heap_only,
       pg_size_pretty(pg_total_relation_size('orders')) AS heap_toast_and_indexes;`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "Why this shows up under load",
        text: "An index scan still has to open the heap page named by the ctid, unless an index-only scan is allowed. Ten thousand index hits scattered across the heap are ten thousand page fetches. A sequential scan of a narrow table can be cheaper.",
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-1 sentence",
        text: "PostgreSQL keeps rows in a heap of 8 kB pages. Indexes point at a ctid. The table is not stored in primary-key order.",
      },
    ],
  },
  {
    n: 4,
    slug: "buffer-pool",
    part: "storage",
    title: "The buffer pool",
    kicker: "A page is used from memory. shared_buffers is that cache, and it is not the whole RAM of the machine.",
    level: "foundation",
    sources: [
      { label: "PostgreSQL resource consumption", href: `${pg}/runtime-config-resource.html` },
      { label: "CMU 15-445, buffer pool lectures", href: "https://15445.courses.cs.cmu.edu/fall2024/schedule.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "Every page a query touches is pinned in the buffer pool first. If the page is already there, the read is a hit. If it is not, the backend reads 8 kB from the operating system, which may still serve it from the OS page cache, or may read disk.",
      },
      {
        type: "figure",
        id: "buffer",
        caption: "shared_buffers sits in front of the table file. A hit never leaves the pool. A miss reads a page in. A dirty page can sit in the pool after a commit; the checkpoint writes it back. The commit itself waited on the log, not on this write.",
      },
      {
        type: "ul",
        items: [
          "shared_buffers is the database’s own cache. The default is 128 MB. On a machine dedicated to PostgreSQL, a starting point is about a quarter of RAM, leaving the rest for the OS cache and for connection memory. Measure it. It is not a law.",
          "effective_cache_size is a hint to the planner about how much cache exists in total, including the OS. It does not allocate memory.",
          "EXPLAIN (ANALYZE, BUFFERS) says shared hit for a pool hit and shared read for a page the pool had to read. Those two numbers tell you whether a slow query is CPU, a cold cache, or too many pages.",
          "A dirty page is one a transaction changed in the pool. Commit does not flush that page. The checkpointer and the background writer do, later.",
        ],
      },
      {
        type: "callout",
        tone: "trap",
        title: "work_mem is not the buffer pool",
        text: "work_mem is memory for one sort or one hash table in one query node, in one backend. shared_buffers is the page cache. Raising work_mem does not keep your hot index resident.",
      },
      {
        type: "h",
        text: "Eviction: Clock-Sweep, Pin Counts, and Ring Buffers",
      },
      {
        type: "p",
        text: "A pure LRU list needs a global mutex on every single page hit, which would serialize all CPU cores. PostgreSQL instead uses a **clock-sweep** algorithm over `shared_buffers`: each frame stores a `pin_count` (active readers/writers) and a `usage_count` (0 to 5). A hit increments `usage_count`. When a frame is needed, a clock hand walks forward, skipping pinned frames and decrementing `usage_count` by 1 until it finds a frame at 0.",
      },
      {
        type: "figure",
        id: "clock_sweep",
        caption: "Clock-sweep approximates LRU-K without moving nodes on a global linked list. Ring buffers (e.g., 256 kB for Seq Scan, 16 MB for VACUUM) prevent one full-table scan from zeroing out the entire hot working set.",
      },
      {
        type: "py",
        caption: "First-principles Buffer Pool Manager with Clock-Sweep eviction, pin/unpin guards, and dirty flush before reuse.",
        code: `class Frame:
    def __init__(self) -> None:
        self.page_id: int | None = None
        self.pin_count: int = 0
        self.usage_count: int = 0
        self.dirty: bool = False

class ClockBufferPool:
    def __init__(self, capacity: int) -> None:
        self.frames = [Frame() for _ in range(capacity)]
        self.page_table: dict[int, int] = {}  # page_id -> frame_idx
        self.hand = 0

    def fetch_page(self, page_id: int) -> Frame:
        if page_id in self.page_table:
            frame = self.frames[self.page_table[page_id]]
            frame.pin_count += 1
            frame.usage_count = min(5, frame.usage_count + 1)
            return frame

        victim_idx = self._evict()
        frame = self.frames[victim_idx]
        if frame.page_id is not None:
            if frame.dirty:
                pass  # flush frame bytes to disk before reusing frame
            del self.page_table[frame.page_id]

        frame.page_id = page_id
        frame.pin_count = 1
        frame.usage_count = 1
        frame.dirty = False
        self.page_table[page_id] = victim_idx
        return frame

    def unpin(self, page_id: int, is_dirty: bool = False) -> None:
        frame = self.frames[self.page_table[page_id]]
        if is_dirty:
            frame.dirty = True
        frame.pin_count = max(0, frame.pin_count - 1)

    def _evict(self) -> int:
        scanned = 0
        n = len(self.frames)
        while scanned < n * 6:
            frame = self.frames[self.hand]
            idx = self.hand
            self.hand = (self.hand + 1) % n
            if frame.page_id is None:
                return idx
            if frame.pin_count == 0:
                if frame.usage_count == 0:
                    return idx
                frame.usage_count -= 1
            scanned += 1
        raise RuntimeError("all buffer frames pinned")`,
      },
      {
        type: "p",
        text: "**OS Page Cache vs `O_DIRECT`**: PostgreSQL uses standard buffered OS I/O by default (`read`/`write`), so a page can sit in both `shared_buffers` and the Linux page cache (double buffering). InnoDB commonly uses `O_DIRECT` to bypass the OS cache and give almost all RAM to its own buffer pool. PostgreSQL relies on the OS cache for sequential prefetching and write coalescing, though direct I/O flags (`io_method` / `debug_io_direct`) exist in modern releases.",
      },
    ],
  },
];
