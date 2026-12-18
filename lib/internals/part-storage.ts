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
          "The heap is unordered. INSERT puts the tuple on a page that has room, often near the end. A primary key does not keep the heap sorted.",
          "InnoDB is different, and interviewers mix them up. InnoDB’s primary key is a clustered B+ tree: the row lives in the leaf. PostgreSQL keeps the row in the heap and stores the ctid in every index.",
          "CLUSTER rewrites the heap into the order of one index. Later updates and inserts do not preserve that order.",
          "A wide column can leave the page. TOAST stores oversized values in a side table and leaves a pointer in the heap tuple. That page is later.",
        ],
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
    ],
  },
];
