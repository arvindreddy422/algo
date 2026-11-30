import type { CheatSection } from "@/lib/cheatsheets/types";

export const systemDesignSectionsPart1: CheatSection[] = [
  {
    id: "roadmap",
    title: "01 \u00b7 Roadmap overview",
    intro:
      "Three-month System Design Roadmap 2026. Month 1 is optional foundations. Month 2 is the core building blocks. Month 3 is design thinking, patterns, and practice systems.",
    groups: [
      {
        title: "Plan",
        snippets: [
          {
            title: "How to use this sheet",
            code: `Month 1. Fill gaps in DS, networking, OS, and databases if they are rusty.
Month 2. Own the levers: scale, cache, data, and queues.
Month 3. Run the design loop on real prompts, then revise weak spots.

In a round: clarify numbers, draw the request path, name the bottleneck, pick one scale lever, then walk failure.`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "Three months",
            columns: ["Month", "Focus", "Outcome"],
            rows: [
              ["1 Foundations (optional)", "DS, networking, OS, DB 101", "Shared vocabulary for every later topic"],
              ["2 Core system design", "LB, cache, databases, messaging", "Building blocks you can place on a board"],
              ["3 Practice & real systems", "Thinking, patterns, classic designs", "End-to-end designs under time"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "week-1-data-structures",
    title: "02 \u00b7 Week 1: Data Structures",
    intro: "Month 1 foundations. Know when each structure shows up in storage engines, indexes, and request paths.",
    groups: [
      {
        title: "Structures",
        snippets: [
          {
            title: "Where they show up",
            code: `HashMaps     — caches, sessions, rate-limit counters, inverted indexes
Stack/Queue  — request buffers, BFS/DFS, undo, task pipelines
Priority Q   — schedulers, Dijkstra, top-K, merge of sorted streams
B-Tree       — disk indexes (most SQL engines)
Tries        — autocomplete, routing tables, prefix search`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "Trade-offs (say this)",
            columns: ["Structure", "Win", "Cost"],
            rows: [
              ["Hash map", "O(1) average get/put", "No range order; worst case degrades"],
              ["Stack / queue", "Simple order semantics", "No random access"],
              ["Priority queue", "Always next-best", "Log n updates; not a full sort"],
              ["B-Tree", "Disk-friendly ranges + point lookup", "Write amplification vs hash"],
              ["Trie", "Prefix ops", "Memory; branching factor matters"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "week-2-networking",
    title: "03 \u00b7 Week 2: Networking Concepts",
    intro: "Every design starts with how a request reaches a machine and what the wire promises.",
    groups: [
      {
        title: "Wire & APIs",
        snippets: [
          {
            title: "Stack you must narrate",
            code: `DNS        — name → IP (often with geo / TTL tricks)
TCP        — reliable, ordered stream; 3-way handshake before data
UDP        — fire-and-forget; latency over reliability (DNS, media, QUIC building block)
HTTP/S     — request/response on TLS; status codes are the contract
REST       — resources + verbs; idempotent GETs; 2xx/4xx/5xx meaning`,
            lang: "plaintext",
          },
          {
            title: "TCP 3-way handshake",
            code: `Client → Server: SYN
Server → Client: SYN-ACK
Client → Server: ACK
Then application bytes. Timeouts and retransmits live here; they show up as tail latency.`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "Three numbers",
            columns: ["Metric", "Means", "Interview move"],
            rows: [
              ["Latency", "Time for one request", "p50 vs p99; where wait happens"],
              ["Throughput", "Requests or bytes per second", "Capacity before the bottleneck"],
              ["Bandwidth", "Pipe width", "Video / bulk transfer bound"],
            ],
          },
          {
            title: "HTTP status buckets",
            columns: ["Range", "Meaning"],
            rows: [
              ["2xx", "Success"],
              ["3xx", "Redirect / cache revalidation"],
              ["4xx", "Client fault (auth, validation, not found)"],
              ["5xx", "Server / dependency fault"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "week-3-os",
    title: "04 \u00b7 Week 3: OS Concepts",
    intro: "Concurrency and I/O explain why one box stalls under load and why async often beats more threads.",
    groups: [
      {
        title: "Runtime reality",
        snippets: [
          {
            title: "Cheat lines",
            code: `Thread vs process  — shared memory vs isolated address space; context switch cost
CPU scheduling     — who runs next; starvation vs fairness
Context switch     — save/restore registers; too many threads → thrash
Blocking I/O       — thread waits on disk/network
Async I/O          — event loop / epoll; more connections per core
Virtual memory     — pages, page faults, swap; RAM pressure kills p99
File systems       — durability, fsync, sequential vs random I/O`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "Design implications",
            columns: ["OS idea", "System design move"],
            rows: [
              ["Threads vs processes", "Worker pools, isolation for crashes"],
              ["Blocking I/O", "Cap concurrent blocking calls or go async"],
              ["Paging / swap", "Size working set; avoid memory-hungry caches on tiny boxes"],
              ["File system", "WAL, object storage vs local disk"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "week-4-databases-101",
    title: "05 \u00b7 Week 4: Databases 101",
    intro: "Pick the store for the access pattern. Month 2 goes deep on sharding and consistency; this week is the fork in the road.",
    groups: [
      {
        title: "First cut",
        snippets: [
          {
            title: "Relational vs NoSQL (one sentence each)",
            code: `Relational — fixed schema, joins, strong transactions; great for money and relationships.
NoSQL      — flexible models, horizontal scale stories; pick the subtype for the query.
Document / KV / column / graph — different shapes; do not say "NoSQL" without naming which.`,
            lang: "plaintext",
          },
          {
            title: "SQL basics you will sketch",
            code: `SELECT / WHERE / ORDER / LIMIT
JOIN (inner vs left) — when the graph of entities is relational
INDEX — speeds lookup, slows writes; name the column you filter on
PRIMARY KEY / UNIQUE — identity and idempotency keys`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "When to lean which way",
            columns: ["Need", "Lean"],
            rows: [
              ["Multi-row ACID, joins, reporting", "Relational"],
              ["Simple key lookup at huge QPS", "Key-value / cache-backed"],
              ["Flexible documents, secondary indexes", "Document store"],
              ["Wide sparse rows, time series", "Column-family"],
              ["Friend graphs, recommendations", "Graph (or specialized edges table)"],
            ],
          },
        ],
      },
    ],
  },
];
